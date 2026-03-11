export const dynamic = 'force-dynamic'

import React from 'react'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

type ArticleDoc = {
  title: string
  summary: string
  category: string
  publishedAt?: string
  authorName?: string
  coverImage?: unknown
  content?: unknown
}

const CATEGORY_LABELS: Record<string, string> = {
  'devblog':       'DevBlog',
  'patch-notes':   'Patch Notes',
  'community':     'Comunidade',
  'portal-notice': 'Portal',
  'guide':         'Guia',
}

interface PageProps {
  params: Promise<{ slug: string }>
}

// Flatten Lexical rich-text to paragraphs
function renderNodes(nodes: unknown[]): React.ReactNode[] {
  return nodes.map((node, i) => {
    const n = node as Record<string, unknown>
    if (n.type === 'text') {
      let text: React.ReactNode = String(n.text ?? '')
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

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      {/* Back */}
      <Link href="/noticias" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-6">
        <ArrowLeft size={14} /> Notícias
      </Link>

      <article>
        {/* Cover image */}
        {coverImageUrl && (
          <div className="relative h-64 sm:h-80 rounded-xl overflow-hidden mb-8">
            <Image
              src={coverImageUrl}
              alt={article.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-void-950/60 to-transparent" />
          </div>
        )}

        {/* Category */}
        <div className="mb-4">
          <span className="badge badge-jungle">{catLabel}</span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4xl text-stone-100 mb-4 leading-tight">
          {article.title}
        </h1>

        {/* Summary */}
        <p className="text-stone-400 text-base leading-relaxed mb-6 border-l-2 border-jungle-700/60 pl-4">
          {article.summary}
        </p>

        {/* Meta */}
        <div className="flex items-center flex-wrap gap-4 pb-6 mb-8 border-b border-jungle-900/40 text-sm text-stone-500">
          {article.authorName && (
            <div className="flex items-center gap-1.5">
              <User size={13} className="text-jungle-500" />
              {article.authorName}
            </div>
          )}
          {dateStr && (
            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="text-jungle-500" />
              {dateStr}
            </div>
          )}
        </div>

        {/* Body */}
        <RichText content={article.content} />
      </article>
    </div>
  )
}
