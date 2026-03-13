import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

interface RouteContext {
  params: Promise<{ slug: string; id: string }>
}

/** DELETE /api/forum/[slug]/replies/[id] — delete a reply (MODERATOR/ADMIN only) */
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Apenas moderadores podem apagar comentários.' }, { status: 403 })
  }

  const { slug, id } = await params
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

  const reply = replyResult.docs[0] as { id: string | number }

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

  await payload.delete({
    collection: 'forum-replies',
    id: reply.id,
    overrideAccess: true,
  })

  return NextResponse.json({ ok: true })
}
