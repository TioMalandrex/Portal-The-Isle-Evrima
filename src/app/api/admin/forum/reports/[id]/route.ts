import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface RouteContext {
  params: Promise<{ id: string }>
}

/** PATCH /api/admin/forum/reports/[id] — update report status (MODERATOR/ADMIN) */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()
  const { status, reviewNote } = body as { status: 'REVIEWED' | 'DISMISSED'; reviewNote?: string }

  if (!['REVIEWED', 'DISMISSED'].includes(status)) {
    return NextResponse.json({ error: 'Status inválido. Use REVIEWED ou DISMISSED.' }, { status: 400 })
  }

  const report = await prisma.forumReport.findUnique({ where: { id } })
  if (!report) {
    return NextResponse.json({ error: 'Denúncia não encontrada.' }, { status: 404 })
  }

  const updated = await prisma.forumReport.update({
    where: { id },
    data: {
      status,
      reviewedBy: session.user.id,
      reviewNote: reviewNote?.trim() ?? null,
    },
  })

  return NextResponse.json({ report: updated })
}
