import { PrismaClient } from '@prisma/client'
import { getRedisClient } from './redis'

const prisma = new PrismaClient()

/**
 * Log a moderation action to the audit trail.
 */
export async function logModAction({
  adminId,
  action,
  targetType,
  targetId,
  targetSlug,
  reason,
}: {
  adminId: string
  action: string
  targetType: string
  targetId: string
  targetSlug?: string
  reason?: string
}) {
  try {
    await prisma.moderationLog.create({
      data: { adminId, action, targetType, targetId, targetSlug, reason },
    })
  } catch {
    // Non-fatal – log but don't crash the request
    console.error('[moderation] failed to write audit log', { adminId, action, targetId })
  }
}

/**
 * Rate-limit a user for posting in the forum.
 * Returns { allowed: false, retryAfter } when blocked.
 */
const RATE_LIMIT_KEY = (userId: string, type: 'topic' | 'reply') =>
  `forum:ratelimit:${type}:${userId}`
const RATE_LIMIT_TTL = 60 // seconds

export async function checkPostRateLimit(
  userId: string,
  type: 'topic' | 'reply',
): Promise<{ allowed: true } | { allowed: false; retryAfter: number }> {
  try {
    const redis = getRedisClient()
    const key = RATE_LIMIT_KEY(userId, type)
    const existing = await redis.get(key)
    if (existing) {
      const ttl = await redis.ttl(key)
      return { allowed: false, retryAfter: ttl > 0 ? ttl : RATE_LIMIT_TTL }
    }
    await redis.setex(key, RATE_LIMIT_TTL, '1')
    return { allowed: true }
  } catch {
    // If Redis is unavailable, allow the request (fail-open)
    return { allowed: true }
  }
}

/**
 * Check if a user is currently forum-banned (permanent OR temporary).
 * Returns null if not banned, or a reason string if banned.
 */
export async function getForumBanStatus(
  userId: string,
): Promise<null | { reason: 'permanent' } | { reason: 'temporary'; until: Date }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { forumBanned: true, bannedUntil: true },
  })
  if (!user) return null

  if (user.bannedUntil && user.bannedUntil > new Date()) {
    return { reason: 'temporary', until: user.bannedUntil }
  }

  if (user.forumBanned) {
    return { reason: 'permanent' }
  }

  return null
}
