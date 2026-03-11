import type { Payload } from 'payload'
import { NEWS_SEED } from './news-data'

/**
 * Seeds the `news` collection with pre-written articles about The Isle Evrima.
 * Safe to call on every startup — skips entirely if any news already exist.
 *
 * On the very first deployment Payload's `onInit` hook fires before the CMS
 * has finished creating its own tables (the migration runs concurrently).
 * If we hit a "relation does not exist" error we schedule a single retry
 * 5 seconds later — by then the DB sync will have completed.
 */
export async function seedNewsIfEmpty(payload: Payload): Promise<void> {
  try {
    const { totalDocs } = await payload.count({ collection: 'news' })
    if (totalDocs > 0) return // already seeded — nothing to do

    payload.logger.info('🌱  Seeding news collection with The Isle Evrima articles…')

    for (const article of NEWS_SEED) {
      await payload.create({
        collection: 'news',
        data: article,
      })
    }

    payload.logger.info(`✅  Seeded ${NEWS_SEED.length} news articles successfully.`)
  } catch (err) {
    if (isUndefinedTableError(err)) {
      // Tables haven't been created yet — Payload is still running migrations.
      // Schedule a single retry; by that time the DB sync will be complete.
      payload.logger.warn(
        '⏳  News seed deferred: database tables not ready yet. Retrying in 5 s…',
      )
      setTimeout(() => {
        seedNewsIfEmpty(payload).catch((retryErr) => {
          payload.logger.warn(
            { err: retryErr },
            '⚠️  News seed retry also failed — will attempt again on next startup.',
          )
        })
      }, 5000)
      return
    }

    // Any other error — log and continue normally
    payload.logger.warn({ err }, '⚠️  News seed failed — the server will continue normally.')
  }
}

/**
 * Returns true when the error is a Postgres "undefined table" (code 42P01).
 * Checks the Postgres error code first (reliable) and falls back to message
 * string matching in case the code is not propagated through the error chain.
 */
function isUndefinedTableError(err: unknown): boolean {
  if (err == null || typeof err !== 'object') return false
  // Traverse the error / cause chain looking for the Postgres error code 42P01
  const pgCode = extractPgCode(err)
  if (pgCode !== undefined) return pgCode === '42P01'
  // Fallback: inspect the message string
  const message = (err as { message?: string }).message ?? String(err)
  return message.includes('relation') && message.includes('does not exist')
}

/** Recursively walks the `cause` chain to find a Postgres error code. */
function extractPgCode(err: unknown): string | undefined {
  if (err == null || typeof err !== 'object') return undefined
  const e = err as Record<string, unknown>
  // pg/Prisma exposes the Postgres error code as a 5-character alphanumeric string
  if (typeof e.code === 'string' && /^[0-9A-Z]{5}$/.test(e.code)) return e.code
  if (e.cause !== undefined) return extractPgCode(e.cause)
  return undefined
}
