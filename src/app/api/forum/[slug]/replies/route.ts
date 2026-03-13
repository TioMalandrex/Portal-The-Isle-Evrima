import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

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
      where: { postId: { equals: slug } },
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

  // Check if user is banned from the forum
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { forumBanned: true },
  })
  if (dbUser?.forumBanned) {
    return NextResponse.json(
      { error: 'Você está impedido de responder tópicos no fórum.' },
      { status: 403 },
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

  // Verify post exists and is not locked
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
    id: string | number
    replyCount?: number
  }

  if (post.isLocked) {
    return NextResponse.json({ error: 'Este tópico está fechado para novas respostas.' }, { status: 403 })
  }

  const reply = await payload.create({
    collection: 'forum-replies',
    data: {
      postId: slug,
      content: content.trim(),
      authorId: session.user.id,
      authorName: session.user.name ?? 'Anônimo',
      authorAvatar: session.user.image ?? '',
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
