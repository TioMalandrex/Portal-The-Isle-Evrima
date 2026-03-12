import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  try {
    const payload = await getPayload({ config: configPromise })
    const postResult = await payload.find({
      collection: 'forum-posts',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    if (postResult.totalDocs > 0) {
      const post = postResult.docs[0] as { id: string | number; viewCount?: number }
      await payload.update({
        collection: 'forum-posts',
        id: post.id,
        data: { viewCount: (post.viewCount ?? 0) + 1 },
        overrideAccess: true,
      })
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
