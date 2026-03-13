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
 *
 * Set FORCE_RESEED_NEWS=true to re-translate and update articles that were
 * previously seeded (e.g. when they ended up in English due to a failed
 * translation on a prior startup).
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

/** Maximum number of Lexical content nodes generated from a Steam article. */
const MAX_NODES = 40

/**
 * When FORCE_RESEED_NEWS=true, existing Steam-sourced articles are updated
 * (re-translated and reformatted) instead of skipped.
 */
const FORCE_RESEED = process.env.FORCE_RESEED_NEWS === 'true'

/**
 * Fallback paragraph text when the HTML/BBCode content of an article produces
 * no usable text after stripping markup. Portuguese because the portal targets
 * the PT-BR / LATAM community.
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
 * Translates an array of intermediate nodes to PT-BR.
 * A small sequential delay is inserted between requests to avoid hitting
 * MyMemory's concurrent-request limits.
 */
async function translateNodes(nodes: RawNode[]): Promise<RawNode[]> {
  const result: RawNode[] = []
  for (const node of nodes) {
    const translatedText = await translateText(node.text)
    result.push({ ...node, text: translatedText })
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

// ─── internal intermediate node types ────────────────────────────────────────

type RawNode =
  | { type: 'p';  text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'li'; text: string }

/**
 * Parses Steam article content (which can be a mix of HTML *and* BBCode) into
 * an ordered list of intermediate nodes.
 *
 * Steam DevBlogs for The Isle use BBCode markers like:
 *   [h1]Name - Role[/h1]Paragraph text[h1]Next Person[/h1]...
 * with no newlines separating sections.  This function normalises both HTML and
 * BBCode so the content is rendered with proper headings and paragraph breaks.
 */
function parseSteamContent(raw: string): RawNode[] {
  const nodes: RawNode[] = []

  // ── 1. Pre-process: turn block-level BBCode into newline-delimited markers ──

  let text = raw
    // BBCode headings: [h1]...[/h1]  →  \n@@H2@@text\n
    .replace(/\[h1\]([\s\S]*?)\[\/h1\]/gi, (_, t: string) => `\n@@H2@@${t.trim()}\n`)
    .replace(/\[h2\]([\s\S]*?)\[\/h2\]/gi, (_, t: string) => `\n@@H2@@${t.trim()}\n`)
    .replace(/\[h3\]([\s\S]*?)\[\/h3\]/gi, (_, t: string) => `\n@@H3@@${t.trim()}\n`)
    // BBCode list items: [*]  →  newline + @@LI@@ marker
    .replace(/\[list\]/gi, '\n')
    .replace(/\[\/list\]/gi, '\n')
    .replace(/\[\*\]/g, '\n@@LI@@')
    // BBCode bold / italic / strike: strip marker, keep text
    .replace(/\[b\]([\s\S]*?)\[\/b\]/gi, '$1')
    .replace(/\[i\]([\s\S]*?)\[\/i\]/gi, '$1')
    .replace(/\[s\]([\s\S]*?)\[\/s\]/gi, '$1')
    .replace(/\[u\]([\s\S]*?)\[\/u\]/gi, '$1')
    // BBCode URLs: keep display text or URL itself
    .replace(/\[url=([^\]]*)\]([\s\S]*?)\[\/url\]/gi, '$2')
    .replace(/\[url\]([\s\S]*?)\[\/url\]/gi, '$1')
    // BBCode images / embeds: strip completely
    .replace(/\[img\][^\[]*\[\/img\]/gi, '')
    .replace(/\[previewyoutube[^\]]*\][^\[]*\[\/previewyoutube\]/gi, '')
    .replace(/\[video\][^\[]*\[\/video\]/gi, '')
    // Strip any remaining BBCode tags
    .replace(/\[[a-z/][^\]]*\]/gi, '')

  // ── 2. Pre-process: turn HTML block elements into newlines ────────────────

  text = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n@@LI@@')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<h[123][^>]*>/gi, '\n@@H2@@')
    .replace(/<h[456][^>]*>/gi, '\n@@H3@@')
    .replace(/<[^>]+>/g, '')  // strip all remaining HTML tags
    // decode HTML entities
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim()

  // ── 3. Collapse excess whitespace within non-newline runs ─────────────────

  text = text
    .replace(/[ \t]+/g, ' ')          // multiple spaces → one
    .replace(/\n{3,}/g, '\n\n')       // 3+ newlines → 2

  // ── 4. Split into lines and classify ─────────────────────────────────────

  for (const line of text.split('\n')) {
    const s = line.trim()
    if (!s) continue

    if (s.startsWith('@@H2@@')) {
      nodes.push({ type: 'h2', text: s.slice(6).trim() })
    } else if (s.startsWith('@@H3@@')) {
      nodes.push({ type: 'h3', text: s.slice(6).trim() })
    } else if (s.startsWith('@@LI@@')) {
      nodes.push({ type: 'li', text: s.slice(6).trim() })
    } else {
      nodes.push({ type: 'p', text: s })
    }
  }

  // ── 5. Truncate to MAX_NODES ──────────────────────────────────────────────

  return nodes.slice(0, MAX_NODES).length > 0
    ? nodes.slice(0, MAX_NODES)
    : [{ type: 'p', text: EMPTY_CONTENT_FALLBACK }]
}

/**
 * Converts the parsed intermediate nodes into a Payload Lexical document,
 * collecting consecutive list-items into a single `list` node.
 */
function nodesToLexical(nodes: RawNode[]) {
  type LexChild = Record<string, unknown>

  const children: LexChild[] = []
  let pendingListItems: string[] = []

  function flushList() {
    if (pendingListItems.length === 0) return
    children.push({
      type: 'list',
      listType: 'bullet',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      start: 1,
      tag: 'ul',
      children: pendingListItems.map((text, i) => ({
        type: 'listitem',
        version: 1,
        value: i + 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text, version: 1 }],
      })),
    })
    pendingListItems = []
  }

  for (const node of nodes) {
    if (node.type === 'li') {
      pendingListItems.push(node.text)
      continue
    }
    flushList()

    if (node.type === 'h2') {
      children.push({
        type: 'heading',
        tag: 'h2',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text: node.text, version: 1 }],
      })
    } else if (node.type === 'h3') {
      children.push({
        type: 'heading',
        tag: 'h3',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text: node.text, version: 1 }],
      })
    } else {
      children.push({
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text: node.text, version: 1 }],
      })
    }
  }

  flushList()

  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children,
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
 *
 * - Already-inserted articles are silently skipped unless FORCE_RESEED_NEWS=true,
 *   in which case they are updated in-place (re-translated and reformatted).
 */
export async function seedNewsFromSteam(payload: Payload): Promise<void> {
  payload.logger.info(
    `🔗  Fetching latest The Isle news from Steam (appid=${STEAM_APP_ID})…`,
  )

  if (FORCE_RESEED) {
    payload.logger.info('⚡  FORCE_RESEED_NEWS=true — existing Steam articles will be updated.')
  }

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
  let updated = 0
  for (const item of items) {
    const category = detectCategory(item.title)
    // Slug is always derived from the original English title for stable URLs
    const slug = slugify(item.title, item.gid)

    // ── parse + translate ──────────────────────────────────────────────────
    const rawNodes = parseSteamContent(item.contents)
    const [translatedTitle, translatedNodes] = await Promise.all([
      translateText(item.title),
      translateNodes(rawNodes),
    ])
    const summary = truncate(
      translatedNodes.find((n) => n.type === 'p')?.text ?? EMPTY_CONTENT_FALLBACK,
      200,
    )
    const authorName = item.author
      ? `${item.author} (trad. Portal LATAM)`
      : 'Equipe The Isle (trad. Portal LATAM)'

    // Content fields shared between create and update.
    // approvalStatus is intentionally NOT included here so that FORCE_RESEED
    // updates preserve any moderation decision already made by an admin.
    const contentData = {
      title: translatedTitle,
      slug,
      category,
      summary,
      content: nodesToLexical(translatedNodes),
      authorName,
      publishedAt: new Date(item.date * 1000).toISOString(),
      tags: [{ tag: 'the-isle' }, { tag: category }],
    }

    try {
      // Check if the article already exists
      const existing = await payload.find({
        collection: 'news',
        where: { slug: { equals: slug } },
        limit: 1,
      })

      if (existing.totalDocs > 0) {
        if (FORCE_RESEED) {
          // Re-translate and reformat the existing article in-place.
          // approvalStatus is preserved so we don't undo a moderator's decision.
          await payload.update({
            collection: 'news',
            id: existing.docs[0].id,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data: contentData as unknown as any,
          })
          updated++
          payload.logger.info(`  ↻ "${translatedTitle}" (updated, status preserved)`)
        }
        // else: silently skip duplicate
        continue
      }

      // New articles are imported as 'pending' so a moderator can review and
      // edit the translation before the article goes live.
      await payload.create({
        collection: 'news',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data: { ...contentData, approvalStatus: 'pending' } as unknown as any,
      })
      seeded++
      payload.logger.info(`  ✓ "${translatedTitle}" (pending review)`)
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

  const summary = FORCE_RESEED
    ? `✅  Steam news: ${seeded} inserted (pending), ${updated} updated (status preserved).`
    : `✅  Imported ${seeded} Steam news articles as pending (awaiting moderation).`
  payload.logger.info(summary)
}
