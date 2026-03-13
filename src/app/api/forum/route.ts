import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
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
      { error: 'Você está impedido de criar tópicos no fórum.' },
      { status: 403 },
    )
  }

  const body = await request.json()
  const { title, category, content, slug } = body

  if (!title || !category || !content || !slug) {
    return NextResponse.json({ error: 'Campos obrigatórios: title, category, content, slug' }, { status: 400 })
  }

  const payload = await getPayload({ config: configPromise })

  // Check slug uniqueness
  const existing = await payload.find({
    collection: 'forum-posts',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (existing.totalDocs > 0) {
    return NextResponse.json({ error: 'Slug já em uso. Tente novamente.' }, { status: 409 })
  }

  const post = await payload.create({
    collection: 'forum-posts',
    data: {
      title,
      slug,
      category,
      content: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              version: 1,
              children: [{ type: 'text', text: content, version: 1 }],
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
      },
      authorId: session.user.id,
      authorName: session.user.name ?? 'Anônimo',
      authorAvatar: session.user.image ?? '',
      viewCount: 0,
    },
  })

  return NextResponse.json({ post }, { status: 201 })
}
