import type { Payload } from 'payload'
import { NEWS_SEED } from './news-data'

/**
 * Seeds the `news` collection with pre-written articles about The Isle Evrima.
 * Safe to call on every startup — skips entirely if any news already exist.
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
    // Never crash the server startup over a failed seed
    payload.logger.warn({ err }, '⚠️  News seed failed — the server will continue normally.')
  }
}
