/**
 * Fetches the latest news for The Isle from the Steam GetNewsForApp API
 * (free, public, no API key required) and seeds them into the Payload `news`
 * collection.
 *
 * The Isle on Steam → App ID 376210.
 * Override via the STEAM_APP_ID environment variable if needed.
 *
 * API reference: https://wiki.teamfortress.com/wiki/WebAPI/GetNewsForApp
 */

import type { Payload } from 'payload'

const STEAM_APP_ID = process.env.STEAM_APP_ID ?? '376210'
const STEAM_NEWS_URL =
  `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/` +
  `?appid=${STEAM_APP_ID}&count=10&maxlength=3000&format=json`

/** Maximum number of Lexical paragraph nodes generated from a Steam article. */
const MAX_PARAGRAPHS = 30

/**
 * Fallback paragraph text when the HTML content of an article produces no
 * usable text after stripping tags. Portuguese because the portal targets the
 * PT-BR / LATAM community.
 */
const EMPTY_CONTENT_FALLBACK = 'Leia o artigo completo no link oficial.'

// ─── Steam API response shape ────────────────────────────────────────────────

interface SteamNewsItem {
  gid: string
  title: string
  url: string
  author: string
  contents: string
  feedlabel: string
  date: number // Unix timestamp (seconds)
}

interface SteamNewsResponse {
  appnews?: {
    appid: number
    newsitems: SteamNewsItem[]
    count: number
  }
}

// ─── helpers ─────────────────────────────────────────────────────────────────

/**
 * Infer Payload news category from the Steam article title / feedlabel.
 */
function detectCategory(
  title: string,
): 'devblog' | 'patch-notes' | 'community' | 'portal-notice' {
  const lower = title.toLowerCase()
  if (lower.includes('devblog') || lower.includes('dev blog') || lower.includes('dev update')) {
    return 'devblog'
  }
  if (
    lower.includes('patch') ||
    lower.includes('hotfix') ||
    lower.includes('update') ||
    lower.includes('build') ||
    lower.includes('changelog')
  ) {
    return 'patch-notes'
  }
  return 'community'
}

/**
 * Strips HTML tags and converts basic formatting to plain-text paragraphs,
 * then wraps each paragraph as a Lexical `paragraph` node so the Payload
 * rich-text editor can render the content correctly.
 */
function htmlToLexical(html: string) {
  // Convert block-level tags to newlines before stripping
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    // Decode common HTML entities
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim()

  const paragraphs = text
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, MAX_PARAGRAPHS)

  if (paragraphs.length === 0) {
    paragraphs.push(EMPTY_CONTENT_FALLBACK)
  }

  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text, version: 1 }],
      })),
    },
  }
}

/**
 * Converts a Steam article title + GID into a URL-safe slug.
 * The last 6 characters of the GID are appended to ensure uniqueness.
 */
function slugify(title: string, gid: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // strip diacritics
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) +
    '-' +
    gid.slice(-6)
  )
}

/**
 * Truncates text to at most `maxLen` characters, appending "…" if truncated.
 */
function truncate(text: string, maxLen: number): string {
  const plain = text.replace(/<[^>]+>/g, '').trim()
  if (plain.length <= maxLen) return plain
  return plain.slice(0, maxLen - 1) + '…'
}

// ─── main export ─────────────────────────────────────────────────────────────

/**
 * Fetches news from the Steam API and inserts them into the `news` collection.
 * Already-inserted articles (duplicate slug) are silently skipped.
 */
export async function seedNewsFromSteam(payload: Payload): Promise<void> {
  payload.logger.info(
    `🔗  Fetching latest The Isle news from Steam (appid=${STEAM_APP_ID})…`,
  )

  let data: SteamNewsResponse
  try {
    const response = await fetch(STEAM_NEWS_URL, {
      signal: AbortSignal.timeout(15_000), // 15 s timeout
    })
    if (!response.ok) {
      throw new Error(`Steam API returned HTTP ${response.status}`)
    }
    data = (await response.json()) as SteamNewsResponse
  } catch (err) {
    payload.logger.warn(
      { err },
      '⚠️  Could not reach Steam news API — server will start without seeding latest news. ' +
        'Check network connectivity or set STEAM_APP_ID to the correct The Isle app ID.',
    )
    return
  }

  const items = data.appnews?.newsitems ?? []
  if (items.length === 0) {
    payload.logger.warn('⚠️  Steam news API returned 0 items.')
    return
  }

  let seeded = 0
  for (const item of items) {
    const category = detectCategory(item.title)
    const slug = slugify(item.title, item.gid)
    const summary = truncate(item.contents, 200)

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await payload.create({
        collection: 'news',
        data: {
          title: item.title,
          slug,
          category,
          summary,
          content: htmlToLexical(item.contents),
          authorName: item.author ? item.author : 'Equipe The Isle',
          approvalStatus: 'published',
          publishedAt: new Date(item.date * 1000).toISOString(),
          tags: [
            { tag: 'the-isle' },
            { tag: category },
          ],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as unknown as any,
      })
      seeded++
    } catch (itemErr: unknown) {
      const msg = itemErr instanceof Error ? itemErr.message : String(itemErr)
      // Silently skip duplicate-key errors (article already exists from a previous deploy)
      if (msg.includes('duplicate') || msg.includes('unique') || msg.includes('UniqueConstraint')) {
        continue
      }
      payload.logger.warn(
        { err: itemErr },
        `⚠️  Skipped Steam news item "${item.title}": ${msg}`,
      )
    }
  }

  payload.logger.info(`✅  Seeded ${seeded} news articles from Steam.`)
}
