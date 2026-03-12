export const dynamic = 'force-dynamic'

import React from 'react'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Calendar, User, Clock } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import { sanitizeHtml } from '@/lib/sanitize'

type ArticleDoc = {
  title: string
  summary: string
  category: string
  publishedAt?: string
  authorName?: string
  coverImage?: unknown
  content?: unknown
  contentType?: string
  contentHtml?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  'devblog':       'DevBlog',
  'patch-notes':   'Patch Notes',
  'community':     'Comunidade',
  'portal-notice': 'Portal',
  'guide':         'Guia',
}

const CATEGORY_BADGE: Record<string, string> = {
  'devblog':       'badge-amber',
  'patch-notes':   'badge-blood',
  'community':     'badge-jungle',
  'portal-notice': 'badge-neutral',
  'guide':         'badge-neutral',
}

interface PageProps {
  params: Promise<{ slug: string }>
}

/**
 * Strips BBCode markers from text that was stored before the parser was
 * improved.  Makes legacy articles display cleanly even though the DB content
 * still contains raw BBCode markup.
 */
function stripBBCode(text: string): string {
  return text
    .replace(/\[h[1-6]\]([\s\S]*?)\[\/h[1-6]\]/gi, '$1')
    .replace(/\[b\]([\s\S]*?)\[\/b\]/gi, '$1')
    .replace(/\[i\]([\s\S]*?)\[\/i\]/gi, '$1')
    .replace(/\[s\]([\s\S]*?)\[\/s\]/gi, '$1')
    .replace(/\[u\]([\s\S]*?)\[\/u\]/gi, '$1')
    .replace(/\[url=([^\]]*)\]([\s\S]*?)\[\/url\]/gi, '$2')
    .replace(/\[url\]([\s\S]*?)\[\/url\]/gi, '$1')
    .replace(/\[img\][^\[]*\[\/img\]/gi, '')
    .replace(/\[previewyoutube[^\]]*\][^\[]*\[\/previewyoutube\]/gi, '')
    .replace(/\[[a-z/][^\]]*\]/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

// ─── Lexical rich-text renderer ───────────────────────────────────────────────

function renderNodes(nodes: unknown[]): React.ReactNode[] {
  return nodes.map((node, i) => {
    const n = node as Record<string, unknown>

    if (n.type === 'text') {
      const raw = stripBBCode(String(n.text ?? ''))
      let text: React.ReactNode = raw
      if ((n.format as number) & 1) text = <strong key={i}>{text}</strong>
      if ((n.format as number) & 2) text = <em key={i}>{text}</em>
      return <React.Fragment key={i}>{text}</React.Fragment>
    }

    if (n.type === 'paragraph') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <p key={i}>{children}</p>
    }

    if (n.type === 'heading') {
      const tag = (n.tag as string) ?? 'h2'
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      if (tag === 'h1') return <h1 key={i}>{children}</h1>
      if (tag === 'h2') return <h2 key={i}>{children}</h2>
      return <h3 key={i}>{children}</h3>
    }

    if (n.type === 'quote') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <blockquote key={i}>{children}</blockquote>
    }

    if (n.type === 'list') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      if ((n.tag as string) === 'ol' || (n.listType as string) === 'number') {
        return <ol key={i}>{children}</ol>
      }
      return <ul key={i}>{children}</ul>
    }

    if (n.type === 'listitem') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <li key={i}>{children}</li>
    }

    if (Array.isArray(n.children) && n.children.length) {
      return <React.Fragment key={i}>{renderNodes(n.children as unknown[])}</React.Fragment>
    }

    return null
  })
}

function RichText({ content }: { content: unknown }) {
  if (!content || typeof content !== 'object') return null
  const root = (content as Record<string, unknown>).root as Record<string, unknown> | undefined
  if (!root || !Array.isArray(root.children)) return null
  return <div className="isle-prose">{renderNodes(root.children as unknown[])}</div>
}

/** Rough reading-time estimate: ~200 words per minute. */
function readingTimeMin(article: ArticleDoc): number {
  if (article.contentType === 'html' && article.contentHtml) {
    // Strip tags and count words in HTML
    const text = article.contentHtml.replace(/<[^>]+>/g, ' ')
    const words = text.split(/\s+/).filter(Boolean).length
    return Math.max(1, Math.round(words / 200))
  }
  const content = article.content
  if (!content || typeof content !== 'object') return 1
  const root = (content as Record<string, unknown>).root as Record<string, unknown> | undefined
  if (!root || !Array.isArray(root.children)) return 1
  const text = JSON.stringify(root.children)
  const words = text.split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params
  let article: ArticleDoc | null = null

  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'news',
      where: { slug: { equals: slug }, approvalStatus: { equals: 'published' } },
      limit: 1,
    })
    article = docs[0] as unknown as ArticleDoc | null
  } catch {
    notFound()
  }

  if (!article) notFound()

  const coverImageUrl =
    article.coverImage && typeof article.coverImage === 'object' && 'url' in article.coverImage
      ? (article.coverImage as { url?: string }).url
      : undefined

  const dateStr = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : null

  const catLabel = CATEGORY_LABELS[article.category] ?? article.category
  const catBadge = CATEGORY_BADGE[article.category] ?? 'badge-jungle'
  const readTime = readingTimeMin(article)

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      {/* Back */}
      <Link
        href="/noticias"
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-8"
      >
        <ArrowLeft size={14} /> Notícias
      </Link>

      <article>
        {/* Cover image */}
        {coverImageUrl ? (
          <div className="relative h-64 sm:h-80 rounded-xl overflow-hidden mb-8">
            <Image
              src={coverImageUrl}
              alt={article.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-void-950/70 to-transparent" />
            {/* category badge over image */}
            <div className="absolute bottom-4 left-4">
              <span className={`badge ${catBadge}`}>{catLabel}</span>
            </div>
          </div>
        ) : (
          /* Gradient placeholder when there is no cover image */
          <div className="relative h-40 sm:h-52 rounded-xl overflow-hidden mb-8 flex items-center justify-center bg-gradient-to-br from-jungle-900/50 via-void-900 to-void-950">
            <span className="text-jungle-700/30 text-8xl select-none">🦕</span>
            <div className="absolute bottom-4 left-4">
              <span className={`badge ${catBadge}`}>{catLabel}</span>
            </div>
          </div>
        )}

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4xl text-stone-100 mb-4 leading-tight">
          {article.title}
        </h1>

        {/* Summary — pull-quote style */}
        <p className="text-stone-400 text-base leading-relaxed mb-6 border-l-2 border-jungle-700/60 pl-4 italic">
          {article.summary}
        </p>

        {/* Meta row */}
        <div className="flex items-center flex-wrap gap-x-5 gap-y-2 pb-6 mb-8 border-b border-jungle-900/40 text-sm text-stone-500">
          {article.authorName && (
            <div className="flex items-center gap-1.5">
              <User size={13} className="text-jungle-500 shrink-0" />
              <span>{article.authorName}</span>
            </div>
          )}
          {dateStr && (
            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="text-jungle-500 shrink-0" />
              <span>{dateStr}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 ml-auto">
            <Clock size={13} className="text-jungle-500 shrink-0" />
            <span>{readTime} min de leitura</span>
          </div>
        </div>

        {/* Body */}
        {article.contentType === 'html' && article.contentHtml ? (
          <div
            className="isle-prose"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.contentHtml) }}
          />
        ) : (
          <RichText content={article.content} />
        )}
      </article>
    </div>
  )
}
