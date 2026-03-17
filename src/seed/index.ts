import type { Payload } from 'payload'
import { NEWS_SEED } from './news-data'
import { seedNewsFromSteam } from './steam-news'
import { WIKI_SEED } from './wiki-data'

/**
 * Seeds the `news` collection on first startup.
 *
 * Seeding order:
 *  1. Portal welcome notice (static, always seeded first).
 *  2. Real The Isle news fetched from the Steam GetNewsForApp API
 *     (App ID 376210 by default; override via the STEAM_APP_ID env var).
 *
 * Safe to call on every startup — skips entirely if any news already exist,
 * UNLESS FORCE_RESEED_NEWS=true, in which case Steam articles are re-translated
 * and updated in-place (useful when a prior run produced untranslated content).
 *
 * In production, Payload applies `prodMigrations` during `db.connect()`, which
 * runs BEFORE `onInit` fires. Therefore, all tables should already exist by the
 * time this function is called.
 *
 * The retry logic below is a safety net for unexpected edge cases (e.g. a
 * transient DB error during the migration step). It gives up after MAX_ATTEMPTS
 * to prevent infinite log spam.
 */

const MAX_RETRIES = 3
const FORCE_RESEED = process.env.FORCE_RESEED_NEWS === 'true'

export async function seedNewsIfEmpty(payload: Payload, attempt = 0): Promise<void> {
  try {
    const { totalDocs } = await payload.count({ collection: 'news' })

    if (totalDocs > 0 && !FORCE_RESEED) return // already seeded — nothing to do

    if (totalDocs === 0) {
      payload.logger.info('🌱  Seeding news collection…')

      // 1. Static welcome notice (always first)
      for (const article of NEWS_SEED) {
        // The seed data is runtime-compatible but the strict generated types require
        // an exact direction literal — cast via unknown to satisfy the compiler.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await payload.create({ collection: 'news', data: article as unknown as any })
      }
    }

    // 2. Fetch real The Isle news from Steam (creates new or updates existing)
    await seedNewsFromSteam(payload)

    payload.logger.info('✅  News seed complete.')
  } catch (err) {
    if (isUndefinedTableError(err)) {
      if (attempt >= MAX_RETRIES) {
        payload.logger.warn(
          `⚠️  News seed skipped: Payload tables not ready after ${MAX_RETRIES} retries. ` +
          'Ensure DATABASE_URL is correct and that prodMigrations ran successfully.',
        )
        return
      }
      payload.logger.warn(
        `⏳  News seed deferred: database tables not ready. ` +
        `Scheduling retry ${attempt + 1} of ${MAX_RETRIES} in 5 s…`,
      )
      setTimeout(() => {
        seedNewsIfEmpty(payload, attempt + 1).catch((retryErr) => {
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

// ─────────────────────────────────────────────────────────────────────────────
// Wiki seed
// ─────────────────────────────────────────────────────────────────────────────

const FORCE_RESEED_WIKI = process.env.FORCE_RESEED_WIKI === 'true'

/**
 * Seeds the `wiki-articles` collection on first startup.
 *
 * Seeds verified articles about The Isle: Evrima — game-mechanics guides
 * and all confirmed playable-dinosaur entries (patch 0.19 roster).
 * All biological data is sourced from established paleontological literature;
 * all in-game data refers exclusively to The Isle: Evrima (not The Isle Legacy).
 *
 * Safe to call on every startup — skips if any wiki articles already exist,
 * UNLESS FORCE_RESEED_WIKI=true (deletes all existing wiki articles and
 * re-creates them from the seed). Uses the same retry strategy as the news
 * seed to handle "tables not ready" edge cases on first deploy.
 */
export async function seedWikiIfEmpty(payload: Payload, attempt = 0): Promise<void> {
  try {
    const { totalDocs } = await payload.count({ collection: 'wiki-articles' })

    if (totalDocs > 0 && !FORCE_RESEED_WIKI) return // already seeded — nothing to do

    if (totalDocs > 0 && FORCE_RESEED_WIKI) {
      payload.logger.info('🔄  FORCE_RESEED_WIKI=true — wiping existing wiki articles…')
      await payload.delete({ collection: 'wiki-articles', where: {} })
    }

    payload.logger.info('🌿  Seeding wiki-articles collection…')

    for (const article of WIKI_SEED) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await payload.create({ collection: 'wiki-articles', data: article as unknown as any })
    }

    payload.logger.info(`✅  Wiki seed complete — ${WIKI_SEED.length} articles created.`)
  } catch (err) {
    if (isUndefinedTableError(err)) {
      if (attempt >= MAX_RETRIES) {
        payload.logger.warn(
          `⚠️  Wiki seed skipped: Payload tables not ready after ${MAX_RETRIES} retries. `
          + 'Ensure DATABASE_URL is correct and that prodMigrations ran successfully.',
        )
        return
      }
      payload.logger.warn(
        `⏳  Wiki seed deferred: database tables not ready. `
        + `Scheduling retry ${attempt + 1} of ${MAX_RETRIES} in 5 s…`,
      )
      setTimeout(() => {
        seedWikiIfEmpty(payload, attempt + 1).catch((retryErr) => {
          payload.logger.warn(
            { err: retryErr },
            '⚠️  Wiki seed retry also failed — will attempt again on next startup.',
          )
        })
      }, 5000)
      return
    }

    payload.logger.warn({ err }, '⚠️  Wiki seed failed — the server will continue normally.')
  }
}
