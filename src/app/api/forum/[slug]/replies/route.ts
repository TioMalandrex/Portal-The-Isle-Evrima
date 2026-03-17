import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkPostRateLimit, getForumBanStatus } from '@/lib/moderation'
import { prisma } from '@/lib/prisma'

interface RouteContext {
  params: Promise<{ slug: string }>
}

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  const { slug } = await params
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'forum-replies',
      where: {
        and: [
          { postId: { equals: slug } },
          { deletedAt: { exists: false } },
        ],
      },
      sort: 'createdAt',
      limit: 200,
    })
    return NextResponse.json({ replies: result.docs, total: result.totalDocs })
  } catch {
    return NextResponse.json({ replies: [], total: 0 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: RouteContext,
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado. Faça login com Discord.' }, { status: 401 })
  }

  // Check if user is banned from the forum (permanent or temporary)
  const banStatus = await getForumBanStatus(session.user.id)
  if (banStatus) {
    const msg =
      banStatus.reason === 'temporary'
        ? `Você está suspenso do fórum até ${banStatus.until.toLocaleDateString('pt-BR')}.`
        : 'Você está impedido de responder tópicos no fórum.'
    return NextResponse.json({ error: msg }, { status: 403 })
  }

  // Rate limit: 1 reply per 60 seconds
  const rl = await checkPostRateLimit(session.user.id, 'reply')
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Aguarde ${rl.retryAfter}s antes de postar novamente.` },
      { status: 429 },
    )
  }

  const { slug } = await params
  const body = await request.json()
  const { content } = body

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Conteúdo obrigatório.' }, { status: 400 })
  }
  if (content.trim().length > 2000) {
    return NextResponse.json({ error: 'Resposta muito longa (máx. 2000 caracteres).' }, { status: 400 })
  }

  const payload = await getPayload({ config: configPromise })

  // Verify post exists, is not locked, and is not deleted
  const postResult = await payload.find({
    collection: 'forum-posts',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (postResult.totalDocs === 0) {
    return NextResponse.json({ error: 'Tópico não encontrado.' }, { status: 404 })
  }

  const post = postResult.docs[0] as {
    isLocked?: boolean
    deletedAt?: string | null
    id: string | number
    replyCount?: number
  }

  if (post.deletedAt) {
    return NextResponse.json({ error: 'Este tópico foi removido.' }, { status: 404 })
  }

  if (post.isLocked) {
    return NextResponse.json({ error: 'Este tópico está fechado para novas respostas.' }, { status: 403 })
  }

  const reply = await payload.create({
    collection: 'forum-replies',
    data: {
      postId: slug,
      content: content.trim(),
      authorId:   session.user.id,
      authorName: session.user.name ?? 'Anônimo',
      authorAvatar: session.user.image ?? '',
      // Snapshot reputation badge at time of posting
      authorReputationBadge: await prisma.user
        .findUnique({ where: { id: session.user.id }, select: { reputationBadge: true } })
        .then((u) => u?.reputationBadge ?? 'juvenile')
        .catch(() => 'juvenile'),
    },
  })

  // Increment reply count on the parent post
  await payload.update({
    collection: 'forum-posts',
    id: post.id,
    data: { replyCount: (post.replyCount ?? 0) + 1 },
    overrideAccess: true,
  })

  return NextResponse.json({ reply }, { status: 201 })
}
