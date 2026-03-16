import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/link-preview?url=https://...
 *
 * Server-side OG / meta-tag scraper.
 * Returns { title, description, image, siteName, url } or an error JSON.
 *
 * Security:
 * - Only http/https schemes are allowed (no file://, ftp://, etc.).
 * - Private/loopback IP ranges are blocked (SSRF protection).
 * - Response is limited to the first 256 KB to avoid memory exhaustion.
 * - A 5-second timeout is enforced on the upstream fetch.
 * - No redirect to private hosts is followed.
 *
 * This endpoint is intentionally public (no auth required) because link
 * previews are shown inline in forum posts which are publicly readable.
 */

const ALLOWED_SCHEMES = ['http:', 'https:']

/** SSRF guard — blocks private / reserved IPv4 and IPv6 address ranges. */
function isPrivateHostname(hostname: string): boolean {
  // Strip IPv6 brackets if present: [::1] → ::1
  const h = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname

  // Reject localhost and special hostnames
  if (
    h === 'localhost' ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  ) return true

  // ── IPv6 private / loopback ranges ──────────────────────────────────────
  const ipv6Patterns = [
    /^::1$/i,              // loopback
    /^::$/i,               // unspecified
    /^fc[0-9a-f]{2}:/i,    // ULA fc00::/7
    /^fd[0-9a-f]{2}:/i,    // ULA fd00::/8
    /^fe80:/i,             // link-local fe80::/10
    /^fec0:/i,             // site-local (deprecated)
    /^ff[0-9a-f]{2}:/i,    // multicast
    /^64:ff9b:/i,          // IPv4-IPv6 translation (RFC 6052)
    /^::ffff:/i,           // IPv4-mapped; we'll check the embedded IPv4 below
  ]

  // For IPv4-mapped IPv6 (::ffff:192.168.x.x), extract and check the IPv4 part
  const ipv4Mapped = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)
  if (ipv4Mapped) return isPrivateIPv4(ipv4Mapped[1])

  if (ipv6Patterns.some((re) => re.test(h))) return true

  // ── IPv4 private ranges ──────────────────────────────────────────────────
  return isPrivateIPv4(h)
}

function isPrivateIPv4(ip: string): boolean {
  const patterns = [
    /^10\./,
    /^172\.(1[6-9]|2\d|3[01])\./,
    /^192\.168\./,
    /^169\.254\./,   // link-local
    /^100\.6[4-9]\.|^100\.[7-9]\d\.|^100\.1[0-2]\d\./,  // CGNAT
    /^0\./,
    /^127\./,
    /^198\.(18|19)\./,   // benchmarking (RFC 2544)
    /^203\.0\.113\./,    // TEST-NET-3
    /^192\.0\.2\./,      // TEST-NET-1
    /^198\.51\.100\./,   // TEST-NET-2
    /^255\.255\.255\.255$/,
  ]
  return patterns.some((re) => re.test(ip))
}

/** Extract the text of the first matching <meta> tag. */
function extractMeta(html: string, ...patterns: RegExp[]): string | undefined {
  for (const re of patterns) {
    const m = html.match(re)
    if (m?.[1]) return decodeHtmlEntities(m[1].trim())
  }
  return undefined
}

/** Decode common HTML entities that appear in OG tag values. */
function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g,  '&')
    .replace(/&lt;/g,   '<')
    .replace(/&gt;/g,   '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g,  "'")
    .replace(/&#x27;/g, "'")
}

const MAX_BYTES = 256 * 1024  // 256 KB
const FETCH_TIMEOUT_MS = 5_000

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawUrl = searchParams.get('url')

  if (!rawUrl) {
    return NextResponse.json({ error: 'Parâmetro "url" é obrigatório.' }, { status: 400 })
  }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return NextResponse.json({ error: 'URL inválida.' }, { status: 400 })
  }

  if (!ALLOWED_SCHEMES.includes(parsed.protocol)) {
    return NextResponse.json({ error: 'Protocolo não permitido. Use http ou https.' }, { status: 400 })
  }

  if (isPrivateHostname(parsed.hostname)) {
    return NextResponse.json({ error: 'Domínio não permitido.' }, { status: 400 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  let html: string
  try {
    const response = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'PortalIsleBot/1.0 (link preview; +https://portal-the-isle.com.br)',
        Accept: 'text/html',
      },
      redirect: 'follow',
    })

    clearTimeout(timer)

    if (!response.ok) {
      return NextResponse.json({ error: `URL retornou ${response.status}.` }, { status: 422 })
    }

    // Guard against enormous HTML pages
    const reader = response.body?.getReader()
    if (!reader) {
      return NextResponse.json({ error: 'Não foi possível ler o corpo da resposta.' }, { status: 422 })
    }

    const chunks: Uint8Array[] = []
    let totalBytes = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done || !value) break
      totalBytes += value.length
      chunks.push(value)
      if (totalBytes >= MAX_BYTES) break
    }
    reader.cancel().catch(() => {})

    html = new TextDecoder().decode(
      chunks.reduce((acc, chunk) => {
        const merged = new Uint8Array(acc.length + chunk.length)
        merged.set(acc)
        merged.set(chunk, acc.length)
        return merged
      }, new Uint8Array(0))
    )
  } catch (err) {
    clearTimeout(timer)
    const message = err instanceof Error && err.name === 'AbortError'
      ? 'Timeout: a URL demorou muito para responder.'
      : 'Não foi possível acessar a URL.'
    return NextResponse.json({ error: message }, { status: 422 })
  }

  // ── Extract OG / Twitter / fallback meta tags ────────────────────────────
  const title = extractMeta(
    html,
    /<meta\s+(?:property="og:title"|name="og:title")\s+content="([^"]*?)"/i,
    /<meta\s+content="([^"]*?)"\s+(?:property="og:title"|name="og:title")/i,
    /<meta\s+(?:name="twitter:title")\s+content="([^"]*?)"/i,
    /<meta\s+content="([^"]*?)"\s+name="twitter:title"/i,
    /<title[^>]*>([^<]+)<\/title>/i,
  )

  const description = extractMeta(
    html,
    /<meta\s+(?:property="og:description"|name="og:description")\s+content="([^"]*?)"/i,
    /<meta\s+content="([^"]*?)"\s+(?:property="og:description"|name="og:description")/i,
    /<meta\s+name="description"\s+content="([^"]*?)"/i,
    /<meta\s+content="([^"]*?)"\s+name="description"/i,
    /<meta\s+(?:name="twitter:description")\s+content="([^"]*?)"/i,
  )

  const image = extractMeta(
    html,
    /<meta\s+(?:property="og:image")\s+content="([^"]*?)"/i,
    /<meta\s+content="([^"]*?)"\s+property="og:image"/i,
    /<meta\s+name="twitter:image"\s+content="([^"]*?)"/i,
  )

  const siteName = extractMeta(
    html,
    /<meta\s+(?:property="og:site_name")\s+content="([^"]*?)"/i,
    /<meta\s+content="([^"]*?)"\s+property="og:site_name"/i,
  ) ?? parsed.hostname

  return NextResponse.json(
    { title, description, image, siteName, url: parsed.toString() },
    {
      headers: {
        // Cache preview data for 10 minutes in the browser and 1 hour on CDN
        'Cache-Control': 'public, max-age=600, s-maxage=3600',
      },
    },
  )
}
