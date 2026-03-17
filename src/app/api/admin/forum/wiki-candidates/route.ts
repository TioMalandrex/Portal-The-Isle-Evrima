import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

/**
 * GET /api/admin/forum/wiki-candidates
 *
 * Lists forum posts that are marked as wiki candidates (isWikiCandidate = true)
 * and have not been soft-deleted.
 *
 * Query params:
 *   - page (default: 1)
 *   - limit (default: 30, max: 100)
 *
 * Requires MODERATOR or ADMIN role.
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '30', 10)))

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'forum-posts',
    where: {
      and: [
        { isWikiCandidate: { equals: true } },
        { deletedAt: { exists: false } },
      ],
    },
    sort: '-createdAt',
    limit,
    page,
    overrideAccess: true,
  })

  return NextResponse.json({
    posts: result.docs,
    total: result.totalDocs,
    page: result.page,
    pages: result.totalPages,
  })
}
