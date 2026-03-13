import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/** GET /api/admin/forum/reports — list forum reports (MODERATOR/ADMIN) */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') ?? 'PENDING'
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = 30

  const [reports, total] = await Promise.all([
    prisma.forumReport.findMany({
      where: { status: status as 'PENDING' | 'REVIEWED' | 'DISMISSED' },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        reporter: { select: { id: true, name: true, image: true } },
      },
    }),
    prisma.forumReport.count({
      where: { status: status as 'PENDING' | 'REVIEWED' | 'DISMISSED' },
    }),
  ])

  return NextResponse.json({ reports, total, page, pages: Math.ceil(total / limit) })
}
