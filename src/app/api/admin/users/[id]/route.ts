import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { logModAction } from '@/lib/moderation'

const prisma = new PrismaClient()

const VALID_ROLES = ['USER', 'VERIFIED', 'EDITOR', 'MODERATOR', 'ADMIN'] as const
type ValidRole = (typeof VALID_ROLES)[number]

/**
 * PATCH /api/admin/users/[id]
 * - Change role: { role: 'ADMIN' | ... }  (ADMIN only)
 * - Toggle forum ban: { forumBanned: true | false }  (MODERATOR or ADMIN)
 * - Temporary forum ban: { bannedUntil: ISO string | null }  (MODERATOR or ADMIN)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const actorRole = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(actorRole)) {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()

  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) {
    return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 404 })
  }

  // --- Handle role change (ADMIN only) ---
  if ('role' in body) {
    if (actorRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Apenas administradores podem alterar cargos.' }, { status: 403 })
    }
    const { role } = body as { role: ValidRole }
    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { error: `Cargo inválido. Use: ${VALID_ROLES.join(', ')}` },
        { status: 400 },
      )
    }
    if (id === session.user.id && role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Você não pode alterar o seu próprio cargo.' },
        { status: 400 },
      )
    }
    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true, forumBanned: true, bannedUntil: true },
    })
    return NextResponse.json({ user: updated })
  }

  // --- Handle permanent forum ban toggle (MODERATOR or ADMIN) ---
  if ('forumBanned' in body) {
    const { forumBanned } = body as { forumBanned: boolean }
    if (typeof forumBanned !== 'boolean') {
      return NextResponse.json({ error: 'forumBanned deve ser true ou false.' }, { status: 400 })
    }
    if (id === session.user.id) {
      return NextResponse.json({ error: 'Você não pode alterar seu próprio status.' }, { status: 400 })
    }
    const updated = await prisma.user.update({
      where: { id },
      data: { forumBanned, bannedUntil: forumBanned ? null : null },
      select: { id: true, name: true, email: true, role: true, forumBanned: true, bannedUntil: true },
    })
    await logModAction({
      adminId: session.user.id,
      action: forumBanned ? 'forum_ban_permanent' : 'forum_unban',
      targetType: 'user',
      targetId: id,
    })
    return NextResponse.json({ user: updated })
  }

  // --- Handle temporary forum ban (MODERATOR or ADMIN) ---
  if ('bannedUntil' in body) {
    if (id === session.user.id) {
      return NextResponse.json({ error: 'Você não pode alterar seu próprio status.' }, { status: 400 })
    }
    const { bannedUntil, reason } = body as { bannedUntil: string | null; reason?: string }
    const bannedUntilDate = bannedUntil ? new Date(bannedUntil) : null
    if (bannedUntilDate && isNaN(bannedUntilDate.getTime())) {
      return NextResponse.json({ error: 'Data inválida para bannedUntil.' }, { status: 400 })
    }
    const updated = await prisma.user.update({
      where: { id },
      // If setting a future date, also ensure forumBanned is false (temporary takes precedence)
      data: {
        bannedUntil: bannedUntilDate,
        forumBanned: false,
      },
      select: { id: true, name: true, email: true, role: true, forumBanned: true, bannedUntil: true },
    })
    await logModAction({
      adminId: session.user.id,
      action: bannedUntilDate ? 'forum_ban_temporary' : 'forum_unban',
      targetType: 'user',
      targetId: id,
      reason,
    })
    return NextResponse.json({ user: updated })
  }

  return NextResponse.json({ error: 'Nenhum campo válido fornecido.' }, { status: 400 })
}
