import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

/** POST /api/noticias — Submit a news article for review */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'Não autorizado. Faça login com Discord.' },
      { status: 401 },
    )
  }

  const body = await request.json()
  const { title, category, summary, content, contentHtml, contentType, slug } = body

  // At least one content field must be present
  const hasContent = content || contentHtml
  if (!title || !category || !summary || !hasContent || !slug) {
    return NextResponse.json(
      { error: 'Campos obrigatórios: title, category, summary, content (ou contentHtml), slug' },
      { status: 400 },
    )
  }

  const payload = await getPayload({ config: configPromise })

  const existing = await payload.find({
    collection: 'news',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (existing.totalDocs > 0) {
    return NextResponse.json({ error: 'Slug já em uso.' }, { status: 409 })
  }

  const role = session.user.role ?? 'USER'
  const canPublishDirectly = ['VERIFIED', 'MODERATOR', 'ADMIN'].includes(role)
  const approvalStatus = canPublishDirectly ? 'published' : 'pending'

  // Determine the stored content type: if contentHtml is provided it takes priority
  const resolvedContentType: 'html' | 'text' = contentType === 'html' && contentHtml ? 'html' : 'text'

  // Build data for the correct content type
  const contentData =
    resolvedContentType === 'html'
      ? {
          contentType: 'html' as const,
          contentHtml: String(contentHtml),
        }
      : {
          contentType: 'text' as const,
          // Accept either a pre-formatted Lexical JSON object (from programmatic
          // callers) or a plain text string (from the submission form textarea).
          content:
            content !== null && typeof content === 'object'
              ? content
              : {
                  root: {
                    type: 'root',
                    children: [
                      {
                        type: 'paragraph',
                        version: 1,
                        children: [{ type: 'text', text: String(content ?? ''), version: 1 }],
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
        }

  const article = await payload.create({
    collection: 'news',
    data: {
      title,
      slug,
      category,
      summary,
      approvalStatus,
      publishedAt: canPublishDirectly ? new Date().toISOString() : undefined,
      authorId: session.user.id,
      authorName: session.user.name ?? 'Anônimo',
      authorAvatar: session.user.image ?? '',
      ...contentData,
    },
  })

  return NextResponse.json(
    { article, slug: article.slug, status: approvalStatus },
    { status: 201 },
  )
}
