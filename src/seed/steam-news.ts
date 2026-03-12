/**
 * Fetches the latest news for The Isle from the Steam GetNewsForApp API
 * (free, public, no API key required), translates content to PT-BR using
 * the MyMemory translation API (free, no API key required), then seeds the
 * translated articles into the Payload `news` collection.
 *
 * The Isle on Steam → App ID 376210.
 * Override via the STEAM_APP_ID environment variable if needed.
 *
 * API references:
 *  - Steam news:    https://wiki.teamfortress.com/wiki/WebAPI/GetNewsForApp
 *  - MyMemory:      https://mymemory.translated.net/doc/spec.php
 */

import type { Payload } from 'payload'

// ─── configuration ────────────────────────────────────────────────────────────

const STEAM_APP_ID = process.env.STEAM_APP_ID ?? '376210'
const STEAM_NEWS_URL =
  `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/` +
  `?appid=${STEAM_APP_ID}&count=10&maxlength=3000&format=json`

/**
 * Optional e-mail for MyMemory. Without it the free tier allows 5 000 chars/day
 * per IP; with it the limit increases to 10 000 chars/day.
 * Set via the MYMEMORY_EMAIL environment variable.
 */
const MYMEMORY_EMAIL = process.env.MYMEMORY_EMAIL ?? ''

/** MyMemory translates at most 500 characters per request. */
const MYMEMORY_MAX_CHARS = 499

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

// ─── translation (MyMemory) ───────────────────────────────────────────────────

interface MyMemoryResponse {
  responseStatus: number
  responseData: { translatedText: string }
}

/**
 * Splits a string into chunks that are each at most `maxLen` characters,
 * trying to break at sentence or word boundaries where possible.
 */
function splitIntoChunks(text: string, maxLen: number): string[] {
  const chunks: string[] = []
  let start = 0
  while (start < text.length) {
    let end = start + maxLen
    if (end < text.length) {
      // Prefer breaking at a sentence boundary (period + space)
      const sentenceEnd = text.lastIndexOf('. ', end)
      const wordEnd = text.lastIndexOf(' ', end)
      if (sentenceEnd > start && sentenceEnd >= end - 80) {
        end = sentenceEnd + 1
      } else if (wordEnd > start) {
        end = wordEnd
      }
    }
    const chunk = text.slice(start, end).trim()
    if (chunk) chunks.push(chunk)
    start = end
  }
  return chunks
}

/**
 * Translates a single text chunk (≤ MYMEMORY_MAX_CHARS) from English to PT-BR
 * using the MyMemory API.  Returns the original text on any error or rate-limit.
 */
async function translateChunk(text: string): Promise<string> {
  try {
    const params = new URLSearchParams({ q: text, langpair: 'en|pt-BR' })
    if (MYMEMORY_EMAIL) params.set('de', MYMEMORY_EMAIL)

    const response = await fetch(
      `https://api.mymemory.translated.net/get?${params.toString()}`,
      { signal: AbortSignal.timeout(10_000) },
    )
    if (!response.ok) return text

    const data = (await response.json()) as MyMemoryResponse
    // responseStatus 200 = OK; 429 = quota exceeded → fall back to English
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      return data.responseData.translatedText
    }
    return text
  } catch {
    return text
  }
}

/**
 * Translates `text` from English to PT-BR, splitting into chunks as needed to
 * stay within MyMemory's 500-character-per-request limit.
 * Returns the original text unchanged if translation is unavailable.
 */
async function translateText(text: string): Promise<string> {
  if (!text.trim()) return text
  if (text.length <= MYMEMORY_MAX_CHARS) return translateChunk(text)

  const chunks = splitIntoChunks(text, MYMEMORY_MAX_CHARS)
  const translated = await Promise.all(chunks.map((c) => translateChunk(c)))
  return translated.join(' ')
}

/**
 * Translates an array of paragraph strings to PT-BR.
 * A small sequential delay is inserted between requests to avoid hitting
 * MyMemory's concurrent-request limits.
 */
async function translateParagraphs(paragraphs: string[]): Promise<string[]> {
  const result: string[] = []
  for (const para of paragraphs) {
    result.push(await translateText(para))
    // Brief pause between requests to be a polite API consumer
    await new Promise((resolve) => setTimeout(resolve, 120))
  }
  return result
}

// ─── content parsing helpers ──────────────────────────────────────────────────

/**
 * Infer Payload news category from the Steam article title / feedlabel.
 * Detection is done on the original English title before translation.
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
 * Strips HTML tags and decodes HTML entities, producing an array of
 * non-empty paragraph strings.
 */
function htmlToParagraphs(html: string): string[] {
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '')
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

  return paragraphs.length > 0 ? paragraphs : [EMPTY_CONTENT_FALLBACK]
}

/**
 * Wraps an array of paragraph strings into a Payload Lexical document.
 */
function paragraphsToLexical(paragraphs: string[]) {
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
 * The slug is based on the **original English title** for stable URLs.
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
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen - 1) + '…'
}

// ─── main export ─────────────────────────────────────────────────────────────

/**
 * Fetches news from the Steam API, translates each article to PT-BR, and
 * inserts them into the `news` collection.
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

  payload.logger.info(`🌐  Translating ${items.length} articles to PT-BR…`)

  let seeded = 0
  for (const item of items) {
    const category = detectCategory(item.title)
    // Slug is always derived from the original English title for stable URLs
    const slug = slugify(item.title, item.gid)

    // ── translate ──────────────────────────────────────────────────────────
    const [translatedTitle, rawParagraphs] = await Promise.all([
      translateText(item.title),
      Promise.resolve(htmlToParagraphs(item.contents)),
    ])
    const translatedParagraphs = await translateParagraphs(rawParagraphs)
    const summary = truncate(translatedParagraphs[0] ?? EMPTY_CONTENT_FALLBACK, 200)
    const authorName = item.author
      ? `${item.author} (trad. Portal LATAM)`
      : 'Equipe The Isle (trad. Portal LATAM)'

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await payload.create({
        collection: 'news',
        data: {
          title: translatedTitle,
          slug,
          category,
          summary,
          content: paragraphsToLexical(translatedParagraphs),
          authorName,
          approvalStatus: 'published',
          publishedAt: new Date(item.date * 1000).toISOString(),
          tags: [{ tag: 'the-isle' }, { tag: category }],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as unknown as any,
      })
      seeded++
      payload.logger.info(`  ✓ "${translatedTitle}"`)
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

  payload.logger.info(`✅  Seeded ${seeded} translated news articles from Steam.`)
}
