import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

/**
 * GET /api/wiki/mention?q=<name>
 *
 * Returns lightweight metadata for a wiki article matching the given name.
 * Used by the WikiMentionPreview hover card in the forum.
 *
 * Lookup order:
 *   1. Exact slug match (after slugifying the query)
 *   2. Case-insensitive title match
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim()
  if (!q) {
    return NextResponse.json({ error: 'Missing q param' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config: configPromise })

    // Slugify: "Carnotaurus" → "carnotaurus", "Trex Rex" → "trex-rex"
    const slugified = q
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')

    // Try exact slug first
    const bySlug = await payload.find({
      collection: 'wiki-articles',
      where: {
        and: [
          { slug: { equals: slugified } },
          { status: { equals: 'published' } },
        ],
      },
      limit: 1,
      depth: 0,
    })

    let doc = bySlug.docs[0] ?? null

    // Fallback: case-insensitive title search
    if (!doc) {
      const byTitle = await payload.find({
        collection: 'wiki-articles',
        where: {
          and: [
            { title: { like: q } },
            { status: { equals: 'published' } },
          ],
        },
        limit: 1,
        depth: 0,
      })
      doc = byTitle.docs[0] ?? null
    }

    if (!doc) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const article = doc as Record<string, unknown>
    return NextResponse.json(
      {
        title:    article.title,
        slug:     article.slug,
        category: article.category,
        summary:  article.summary ?? null,
        dietType: article.dietType ?? null,
        weight:   article.weight ?? null,
        patchVersion: article.patchVersion ?? null,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      },
    )
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
