import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

interface RouteContext {
  params: Promise<{ slug: string }>
}

/**
 * POST /api/admin/forum/wiki/[slug]
 *
 * Accepts a forum post as a wiki article candidate.
 * Creates a draft wiki-articles document pre-filled with forum post data
 * and sets `wikiArticleSlug` on the forum post.
 *
 * Returns { wikiId } so the moderator can be redirected to the Payload
 * admin edit page to fill in the remaining details.
 *
 * Requires MODERATOR or ADMIN role.
 */
export async function POST(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })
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

  const post = postResult.docs[0] as {
    id: string | number
    title: string
    slug: string
    authorId?: string
    authorName?: string
    wikiArticleSlug?: string | null
    deletedAt?: string | null
  }

  if (post.deletedAt) {
    return NextResponse.json({ error: 'Tópico foi removido.' }, { status: 404 })
  }

  // Build a wiki slug from the forum post title
  const body = await request.json().catch(() => ({})) as { wikiSlug?: string }
  const wikiSlug =
    (body.wikiSlug ?? post.wikiArticleSlug ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      || post.slug.replace(/^wiki-/, '')

  // Check if a wiki article with this slug already exists
  const existing = await payload.find({
    collection: 'wiki-articles',
    where: { slug: { equals: wikiSlug } },
    limit: 1,
  })

  if (existing.totalDocs > 0) {
    const existingDoc = existing.docs[0] as { id: string | number }
    // Link the forum post to the existing wiki article without overwriting it
    await payload.update({
      collection: 'forum-posts',
      id: post.id,
      data: { isWikiCandidate: true, wikiArticleSlug: wikiSlug },
      overrideAccess: true,
    })
    return NextResponse.json({ wikiId: existingDoc.id, wikiSlug, created: false })
  }

  // Create a draft wiki article pre-filled with forum post metadata
  const wikiDoc = await payload.create({
    collection: 'wiki-articles',
    data: {
      title: post.title,
      slug: wikiSlug,
      category: 'guide',
      status: 'draft',
      authorId: post.authorId ?? session.user.id,
      authorName: post.authorName ?? session.user.name ?? 'Moderador',
      relatedForumTopicId: post.slug,
    },
    overrideAccess: true,
  })

  // Link the forum post to the new wiki article
  await payload.update({
    collection: 'forum-posts',
    id: post.id,
    data: { isWikiCandidate: true, wikiArticleSlug: wikiSlug },
    overrideAccess: true,
  })

  return NextResponse.json({ wikiId: wikiDoc.id, wikiSlug, created: true })
}

/**
 * DELETE /api/admin/forum/wiki/[slug]
 *
 * Dismisses a wiki candidate — clears `isWikiCandidate` and `wikiArticleSlug`
 * on the forum post without deleting the post itself.
 *
 * Requires MODERATOR or ADMIN role.
 */
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })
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

  await payload.update({
    collection: 'forum-posts',
    id: post.id,
    data: { isWikiCandidate: false, wikiArticleSlug: null },
    overrideAccess: true,
  })

  return NextResponse.json({ ok: true })
}
