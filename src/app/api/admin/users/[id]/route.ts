import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const VALID_ROLES = ['USER', 'VERIFIED', 'MODERATOR', 'ADMIN'] as const
type ValidRole = typeof VALID_ROLES[number]

/** PATCH /api/admin/users/[id] — Update a user's role (ADMIN only) */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  if (session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Apenas administradores podem alterar cargos.' }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()
  const { role } = body as { role: ValidRole }

  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json(
      { error: `Cargo inválido. Use: ${VALID_ROLES.join(', ')}` },
      { status: 400 },
    )
  }

  // Prevent demoting yourself
  if (id === session.user.id && role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Você não pode alterar o seu próprio cargo.' },
      { status: 400 },
    )
  }

  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) {
    return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 404 })
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  })

  return NextResponse.json({ user: updated })
}
