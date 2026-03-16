import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { logModAction } from '@/lib/moderation'

const VALID_CATEGORIES = ['geral', 'guias', 'bugs', 'clans', 'apresentacao'] as const
type ValidCategory = (typeof VALID_CATEGORIES)[number]

interface RouteContext {
  params: Promise<{ slug: string }>
}

/** PATCH /api/forum/[slug] — lock/unlock/pin/unpin/move (MODERATOR/ADMIN) or edit content (author within 30min) */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  const isMod = ['MODERATOR', 'ADMIN'].includes(role)

  const { slug } = await params
  const body = await request.json()
  const { action, category, reason, title, content, isWikiCandidate, wikiArticleSlug } = body as {
    action: string
    category?: string
    reason?: string
    title?: string
    content?: string
    isWikiCandidate?: boolean
    wikiArticleSlug?: string | null
  }

  const payload = await getPayload({ config: configPromise })

  const postResult = await payload.find({
    collection: 'forum-posts',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (postResult.totalDocs === 0) {
    return NextResponse.json({ error: 'Tópico não encontrado.' }, { status: 404 })
  }

  const post = postResult.docs[0] as {
    id: string | number
    authorId?: string
    createdAt: string
    deletedAt?: string | null
  }

  if (post.deletedAt) {
    return NextResponse.json({ error: 'Tópico foi removido.' }, { status: 404 })
  }

  // Author self-edit (title + content) within 30 minutes
  if (action === 'edit') {
    const isAuthor = post.authorId === session.user.id
    if (!isMod && !isAuthor) {
      return NextResponse.json({ error: 'Você não tem permissão para editar este tópico.' }, { status: 403 })
    }
    if (!isMod) {
      const minutesElapsed = (Date.now() - new Date(post.createdAt).getTime()) / 1000 / 60
      if (minutesElapsed > 30) {
        return NextResponse.json(
          { error: 'O prazo de edição (30 minutos) expirou.' },
          { status: 403 },
        )
      }
    }
    if (!title?.trim() && !content?.trim()) {
      return NextResponse.json({ error: 'Informe title ou content para editar.' }, { status: 400 })
    }
    const updateData: Record<string, unknown> = {}
    if (title?.trim()) updateData.title = title.trim()
    // Note: richText content editing via API would require lexical format
    // For now, we support plain-text content updates similarly to create
    if (content?.trim()) {
      updateData.content = {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              version: 1,
              children: [{ type: 'text', text: content.trim(), version: 1 }],
              direction: 'ltr',
              format: '',
              indent: 0,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      }
    }
    const updated = await payload.update({
      collection: 'forum-posts',
      id: post.id,
      data: updateData,
      overrideAccess: true,
    })
    return NextResponse.json({ post: updated })
  }

  // Moderation actions — require MODERATOR/ADMIN
  if (!isMod) {
    return NextResponse.json({ error: 'Apenas moderadores podem executar esta ação.' }, { status: 403 })
  }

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
    case 'suggest-wiki':
    // Also allow sending isWikiCandidate directly (from SuggestWikiButton)
    default:
      // Handle direct wiki candidate update (no action key needed)
      if (isWikiCandidate !== undefined) {
        data = {
          isWikiCandidate,
          ...(wikiArticleSlug !== undefined ? { wikiArticleSlug } : {}),
        }
        break
      }
      return NextResponse.json({ error: 'Ação inválida.' }, { status: 400 })
  }

  const updated = await payload.update({
    collection: 'forum-posts',
    id: post.id,
    data,
    overrideAccess: true,
  })

  // Audit log
  await logModAction({
    adminId: session.user.id,
    action,
    targetType: 'forum-post',
    targetId: String(post.id),
    targetSlug: slug,
    reason,
  })

  return NextResponse.json({ post: updated })
}

/** DELETE /api/forum/[slug] — soft-delete topic (MODERATOR/ADMIN only) */
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Apenas moderadores podem apagar tópicos.' }, { status: 403 })
  }

  const { slug } = await params
  const body = await request.json().catch(() => ({})) as { reason?: string }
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
  const now = new Date().toISOString()

  // Soft-delete all replies
  const repliesResult = await payload.find({
    collection: 'forum-replies',
    where: {
      and: [
        { postId: { equals: slug } },
        { deletedAt: { exists: false } },
      ],
    },
    limit: 1000,
  })

  await Promise.all(
    repliesResult.docs.map((reply) =>
      payload.update({
        collection: 'forum-replies',
        id: (reply as { id: string | number }).id,
        data: { deletedAt: now },
        overrideAccess: true,
      }),
    ),
  )

  // Soft-delete the post itself
  await payload.update({
    collection: 'forum-posts',
    id: post.id,
    data: { deletedAt: now },
    overrideAccess: true,
  })

  // Audit log
  await logModAction({
    adminId: session.user.id,
    action: 'delete_topic',
    targetType: 'forum-post',
    targetId: String(post.id),
    targetSlug: slug,
    reason: body.reason,
  })

  return NextResponse.json({ ok: true })
}
