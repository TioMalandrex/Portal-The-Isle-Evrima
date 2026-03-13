import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

const VALID_CATEGORIES = ['geral', 'guias', 'bugs', 'clans', 'apresentacao'] as const
type ValidCategory = (typeof VALID_CATEGORIES)[number]

interface RouteContext {
  params: Promise<{ slug: string }>
}

/** PATCH /api/forum/[slug] — lock/unlock/pin/unpin/move (MODERATOR/ADMIN only) */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Apenas moderadores podem editar tópicos.' }, { status: 403 })
  }

  const { slug } = await params
  const body = await request.json()
  const { action, category } = body as { action: string; category?: string }

  const payload = await getPayload({ config: configPromise })

  const postResult = await payload.find({
    collection: 'forum-posts',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (postResult.totalDocs === 0) {
    return NextResponse.json({ error: 'Tópico não encontrado.' }, { status: 404 })
  }

  const post = postResult.docs[0] as { id: string | number }

  let data: Record<string, unknown>

  switch (action) {
    case 'lock':
      data = { isLocked: true }
      break
    case 'unlock':
      data = { isLocked: false }
      break
    case 'pin':
      data = { isPinned: true }
      break
    case 'unpin':
      data = { isPinned: false }
      break
    case 'move':
      if (!category || !VALID_CATEGORIES.includes(category as ValidCategory)) {
        return NextResponse.json({ error: 'Categoria inválida.' }, { status: 400 })
      }
      data = { category }
      break
    default:
      return NextResponse.json({ error: 'Ação inválida.' }, { status: 400 })
  }

  const updated = await payload.update({
    collection: 'forum-posts',
    id: post.id,
    data,
    overrideAccess: true,
  })

  return NextResponse.json({ post: updated })
}

/** DELETE /api/forum/[slug] — delete topic + all replies (MODERATOR/ADMIN only) */
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Apenas moderadores podem apagar tópicos.' }, { status: 403 })
  }

  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const postResult = await payload.find({
    collection: 'forum-posts',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (postResult.totalDocs === 0) {
    return NextResponse.json({ error: 'Tópico não encontrado.' }, { status: 404 })
  }

  const post = postResult.docs[0] as { id: string | number }

  // Delete all replies for this post first
  const repliesResult = await payload.find({
    collection: 'forum-replies',
    where: { postId: { equals: slug } },
    limit: 1000,
  })

  await Promise.all(
    repliesResult.docs.map((reply) =>
      payload.delete({
        collection: 'forum-replies',
        id: (reply as { id: string | number }).id,
        overrideAccess: true,
      }),
    ),
  )

  // Delete the post
  await payload.delete({
    collection: 'forum-posts',
    id: post.id,
    overrideAccess: true,
  })

  return NextResponse.json({ ok: true })
}
