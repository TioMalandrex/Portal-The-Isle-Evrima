import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * POST /api/forum/[slug]/vote
 *
 * Records an upvote (+1) or downvote (-1) on a forum post (or reply when
 * replyId is supplied).  Each user can only vote once per target — a second
 * identical vote removes it (toggle behaviour).
 *
 * After recording the vote the author's reputationPoints are updated and the
 * computed reputationBadge tier is recalculated automatically.
 *
 * Body: { value: 1 | -1, replyId?: string }
 * Response: { voteValue: 1 | -1 | 0, authorReputation: { points, badge } }
 */

interface RouteContext {
  params: Promise<{ slug: string }>
}

const TIERS = [
  { key: 'apex-elder', min: 1000 },
  { key: 'veteran',    min: 500  },
  { key: 'adult',      min: 200  },
  { key: 'sub-adult',  min: 50   },
  { key: 'juvenile',   min: 0    },
] as const

function computeBadge(points: number): string {
  for (const tier of TIERS) {
    if (points >= tier.min) return tier.key
  }
  return 'juvenile'
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { slug } = await params
  const body = await request.json().catch(() => ({})) as { value?: number; replyId?: string }
  const rawValue = body?.value
  const replyId  = body?.replyId ?? null

  if (rawValue !== 1 && rawValue !== -1) {
    return NextResponse.json({ error: 'value must be 1 or -1' }, { status: 400 })
  }

  const voterId = session.user.id
  const postSlug = replyId ? null : slug

  try {
    // Check for existing vote
    const existing = await prisma.forumVote.findFirst({
      where: {
        voterId,
        ...(replyId   ? { replyId }   : { postSlug: slug }),
      },
    })

    let voteValue: number

    if (existing) {
      if (existing.value === rawValue) {
        // Toggle off: remove the vote
        await prisma.forumVote.delete({ where: { id: existing.id } })
        voteValue = 0
      } else {
        // Change direction
        await prisma.forumVote.update({
          where: { id: existing.id },
          data: { value: rawValue },
        })
        voteValue = rawValue
      }
    } else {
      await prisma.forumVote.create({
        data: {
          voterId,
          postSlug,
          replyId,
          value: rawValue,
        },
      })
      voteValue = rawValue
    }

    // ── Resolve content author via Payload ──────────────────────────────────
    // We look up the authorId from the forum-posts (or forum-replies) Payload
    // collection so we can award reputation to the *content author*, not the voter.
    let contentAuthorId: string | null = null
    try {
      const payload = await (await import('payload')).getPayload({
        config: (await import('@payload-config')).default,
      })
      if (replyId) {
        const replyResult = await payload.findByID({
          collection: 'forum-replies',
          id: replyId,
          depth: 0,
        })
        contentAuthorId = (replyResult as Record<string, unknown>).authorId as string ?? null
      } else {
        const postResult = await payload.find({
          collection: 'forum-posts',
          where: { slug: { equals: slug } },
          limit: 1,
          depth: 0,
        })
        contentAuthorId = (postResult.docs[0] as Record<string, unknown>)?.authorId as string ?? null
      }
    } catch { /* non-critical */ }

    // Sum all votes for this post/reply (net score shown in UI)
    const postVotes = await prisma.forumVote.aggregate({
      where: replyId ? { replyId } : { postSlug: slug },
      _sum: { value: true },
    })
    const netScore = postVotes._sum.value ?? 0

    // Award reputation to the *content author* (+1 per upvote received, -1 per downvote)
    // Skip if the voter is the author (no self-voting bonus).
    let authorReputation = { points: 0, badge: 'juvenile' }
    const targetUserId = contentAuthorId && contentAuthorId !== voterId ? contentAuthorId : null

    if (targetUserId && voteValue !== 0) {
      const delta = voteValue === 1 ? 1 : -1
      const updated = await prisma.user.update({
        where: { id: targetUserId },
        data: {
          reputationPoints: { increment: delta },
        },
        select: { reputationPoints: true, reputationBadge: true },
      })
      const newPoints = Math.max(0, updated.reputationPoints)
      const newBadge  = computeBadge(newPoints)
      if (newBadge !== updated.reputationBadge) {
        await prisma.user.update({
          where: { id: targetUserId },
          data: { reputationBadge: newBadge },
        })
      }
      authorReputation = { points: newPoints, badge: newBadge }
    } else if (contentAuthorId) {
      // Vote was toggled off or self-vote — return current author reputation without changing it
      const authorUser = await prisma.user.findUnique({
        where: { id: contentAuthorId },
        select: { reputationPoints: true, reputationBadge: true },
      })
      if (authorUser) {
        authorReputation = { points: authorUser.reputationPoints, badge: authorUser.reputationBadge }
      }
    }

    return NextResponse.json({ voteValue, netScore, authorReputation })
  } catch (err) {
    console.error('[vote]', err)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
