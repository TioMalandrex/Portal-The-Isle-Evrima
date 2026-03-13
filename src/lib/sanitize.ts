/**
 * Lightweight server-side HTML sanitizer.
 *
 * Strips the most dangerous constructs (scripts, inline event handlers,
 * javascript: / data: URIs) so that admin-approved HTML content can be
 * rendered via dangerouslySetInnerHTML without introducing XSS vectors.
 *
 * This is intentionally conservative: it does NOT try to allowlist every
 * possible tag, because the news content is moderated before publication.
 */
export function sanitizeHtml(html: string): string {
  return html
    // Remove <script> blocks and their content
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    // Remove <style> blocks and their content
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    // Remove dangerous embedding elements entirely
    .replace(/<(iframe|object|embed|base|form|input|button|select|textarea|link|meta)\b[^>]*>/gi, '')
    .replace(/<\/(iframe|object|embed|base|form|input|button|select|textarea|link|meta)>/gi, '')
    // Strip all inline event handlers (onclick, onmouseover, onload, …)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '')
    // Strip javascript: URI in any attribute
    .replace(/(href|src|action|formaction)\s*=\s*["']?\s*javascript:[^"'\s>]*/gi, '$1="#"')
    // Strip data: URI in src (prevents data-URL injection)
    .replace(/src\s*=\s*["']?\s*data:[^"'\s>]*/gi, 'src=""')
    // Strip srcdoc attribute
    .replace(/\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
}
