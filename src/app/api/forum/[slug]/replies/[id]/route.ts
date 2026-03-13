import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { logModAction } from '@/lib/moderation'

interface RouteContext {
  params: Promise<{ slug: string; id: string }>
}

/** PATCH /api/forum/[slug]/replies/[id] — author edits own reply within 30 min */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  const { slug, id } = await params
  const body = await request.json()
  const { content } = body as { content: string }

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Conteúdo obrigatório.' }, { status: 400 })
  }
  if (content.trim().length > 2000) {
    return NextResponse.json({ error: 'Resposta muito longa (máx. 2000 caracteres).' }, { status: 400 })
  }

  const payload = await getPayload({ config: configPromise })

  const replyResult = await payload.find({
    collection: 'forum-replies',
    where: {
      and: [{ id: { equals: id } }, { postId: { equals: slug } }],
    },
    limit: 1,
  })

  if (replyResult.totalDocs === 0) {
    return NextResponse.json({ error: 'Comentário não encontrado.' }, { status: 404 })
  }

  const reply = replyResult.docs[0] as {
    id: string | number
    authorId: string
    createdAt: string
    deletedAt?: string | null
  }

  if (reply.deletedAt) {
    return NextResponse.json({ error: 'Comentário foi removido.' }, { status: 404 })
  }

  const role = session.user.role ?? 'USER'
  const isMod = ['MODERATOR', 'ADMIN'].includes(role)

  // Only the author (within 30 minutes) or a moderator can edit
  if (!isMod) {
    if (reply.authorId !== session.user.id) {
      return NextResponse.json({ error: 'Você só pode editar seus próprios comentários.' }, { status: 403 })
    }
    const createdAt = new Date(reply.createdAt)
    const minutesElapsed = (Date.now() - createdAt.getTime()) / 1000 / 60
    if (minutesElapsed > 30) {
      return NextResponse.json(
        { error: 'O prazo de edição (30 minutos) foi expirado.' },
        { status: 403 },
      )
    }
  }

  const updated = await payload.update({
    collection: 'forum-replies',
    id: reply.id,
    data: { content: content.trim(), editedAt: new Date().toISOString() },
    overrideAccess: true,
  })

  return NextResponse.json({ reply: updated })
}

/** DELETE /api/forum/[slug]/replies/[id] — soft-delete a reply (MODERATOR/ADMIN only) */
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Apenas moderadores podem apagar comentários.' }, { status: 403 })
  }

  const { slug, id } = await params
  const body = await request.json().catch(() => ({})) as { reason?: string }
  const payload = await getPayload({ config: configPromise })

  // Find the reply and verify it belongs to the given post
  const replyResult = await payload.find({
    collection: 'forum-replies',
    where: {
      and: [{ id: { equals: id } }, { postId: { equals: slug } }],
    },
    limit: 1,
  })

  if (replyResult.totalDocs === 0) {
    return NextResponse.json({ error: 'Comentário não encontrado.' }, { status: 404 })
  }

  const reply = replyResult.docs[0] as { id: string | number; deletedAt?: string | null }

  if (reply.deletedAt) {
    return NextResponse.json({ error: 'Comentário já foi removido.' }, { status: 409 })
  }

  // Decrement replyCount on the parent post
  const postResult = await payload.find({
    collection: 'forum-posts',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (postResult.totalDocs > 0) {
    const post = postResult.docs[0] as { id: string | number; replyCount?: number }
    await payload.update({
      collection: 'forum-posts',
      id: post.id,
      data: { replyCount: Math.max(0, (post.replyCount ?? 0) - 1) },
      overrideAccess: true,
    })
  }

  // Soft-delete
  await payload.update({
    collection: 'forum-replies',
    id: reply.id,
    data: { deletedAt: new Date().toISOString() },
    overrideAccess: true,
  })

  // Audit log
  await logModAction({
    adminId: session.user.id,
    action: 'delete_reply',
    targetType: 'forum-reply',
    targetId: String(reply.id),
    targetSlug: slug,
    reason: body.reason,
  })

  return NextResponse.json({ ok: true })
}
