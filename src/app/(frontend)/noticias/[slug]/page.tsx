import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Calendar, Tag } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

const CATEGORY_LABELS: Record<string, string> = {
  devblog: 'DevBlog',
  'patch-notes': 'Patch Notes',
  'portal-notice': 'Aviso do Portal',
  event: 'Evento',
}

const CATEGORY_COLORS: Record<string, string> = {
  devblog: 'bg-purple-600/30 text-purple-300',
  'patch-notes': 'bg-blue-600/30 text-blue-300',
  'portal-notice': 'bg-jungle-600/30 text-jungle-400',
  event: 'bg-orange-600/30 text-orange-300',
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'news',
      where: { slug: { equals: slug }, status: { equals: 'published' } },
      limit: 1,
    })
    const article = docs[0]
    if (!article) return {}
    return {
      title: `${article.title} — Portal The Isle LATAM`,
      description: article.summary,
    }
  } catch {
    return {}
  }
}

export default async function NoticiaDetailPage({ params }: PageProps) {
  const { slug } = await params

  let article: {
    title: string
    summary: string
    category: string
    publishedAt: string
    coverImage?: unknown
    content?: unknown
  } | undefined

  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'news',
      where: { slug: { equals: slug }, status: { equals: 'published' } },
      limit: 1,
    })
    article = docs[0] as unknown as typeof article
  } catch {
    notFound()
  }

  if (!article) notFound()

  const coverImageUrl =
    article.coverImage && typeof article.coverImage === 'object' && 'url' in article.coverImage
      ? (article.coverImage as { url?: string }).url
      : undefined

  const date = new Date(article.publishedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link
        href="/noticias"
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-jungle-400 transition-colors mb-6"
      >
        <ArrowLeft size={13} />
        Voltar para Notícias
      </Link>

      {/* Cover image */}
      {coverImageUrl && (
        <div className="relative w-full h-64 sm:h-80 rounded-xl overflow-hidden mb-6 bg-charcoal-700">
          <Image src={coverImageUrl} alt={article.title} fill className="object-cover" />
        </div>
      )}

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${CATEGORY_COLORS[article.category] ?? 'bg-charcoal-600 text-gray-400'}`}>
          <Tag size={10} />
          {CATEGORY_LABELS[article.category] ?? article.category}
        </span>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar size={11} />
          {date}
        </div>
      </div>

      {/* Title */}
      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">{article.title}</h1>

      {/* Summary */}
      <p className="text-base text-gray-400 mb-8 leading-relaxed border-l-2 border-jungle-500 pl-4">
        {article.summary}
      </p>

      {/* Rich text content - rendered as placeholder (full Lexical rendering would need custom serializer) */}
      <div className="prose prose-sm prose-invert max-w-none
        prose-headings:text-white prose-headings:font-bold
        prose-p:text-gray-300 prose-p:leading-relaxed
        prose-strong:text-white
        prose-a:text-jungle-400 prose-a:no-underline hover:prose-a:text-jungle-300
        prose-code:bg-charcoal-700 prose-code:text-jungle-300 prose-code:px-1 prose-code:rounded
        prose-pre:bg-charcoal-800 prose-pre:border prose-pre:border-charcoal-700
        prose-blockquote:border-l-jungle-500 prose-blockquote:text-gray-400
        prose-ul:text-gray-300 prose-ol:text-gray-300
        prose-li:marker:text-jungle-400
        prose-hr:border-charcoal-700
      ">
        {article.content ? (
          <LexicalContent content={article.content} />
        ) : (
          <p className="text-gray-500 italic">Conteúdo não disponível.</p>
        )}
      </div>
    </article>
  )
}

/** Minimal Lexical rich text serializer */
function LexicalContent({ content }: { content: unknown }) {
  if (!content || typeof content !== 'object') return null

  const root = (content as { root?: { children?: unknown[] } }).root
  if (!root?.children) return null

  return (
    <div>
      {root.children.map((node: unknown, i: number) => (
        <LexicalNode key={i} node={node} />
      ))}
    </div>
  )
}

function LexicalNode({ node }: { node: unknown }) {
  if (!node || typeof node !== 'object') return null
  const n = node as {
    type?: string
    tag?: string
    text?: string
    format?: number
    children?: unknown[]
    url?: string
  }

  if (n.type === 'paragraph') {
    if (!n.children?.length) return <br />
    return (
      <p>
        {n.children.map((child, i) => <LexicalNode key={i} node={child} />)}
      </p>
    )
  }

  if (n.type === 'heading') {
    const Tag = (n.tag ?? 'h2') as keyof React.JSX.IntrinsicElements
    return (
      <Tag>
        {n.children?.map((child, i) => <LexicalNode key={i} node={child} />)}
      </Tag>
    )
  }

  if (n.type === 'text') {
    let el: React.ReactNode = n.text ?? ''
    if (n.format && n.format & 1) el = <strong>{el}</strong>
    if (n.format && n.format & 2) el = <em>{el}</em>
    if (n.format && n.format & 8) el = <code>{el}</code>
    return <>{el}</>
  }

  if (n.type === 'link') {
    return (
      <a href={n.url ?? '#'} target="_blank" rel="noopener noreferrer">
        {n.children?.map((child, i) => <LexicalNode key={i} node={child} />)}
      </a>
    )
  }

  if (n.type === 'list') {
    const ListTag = n.tag === 'ol' ? 'ol' : 'ul'
    return (
      <ListTag>
        {n.children?.map((child, i) => <LexicalNode key={i} node={child} />)}
      </ListTag>
    )
  }

  if (n.type === 'listitem') {
    return (
      <li>{n.children?.map((child, i) => <LexicalNode key={i} node={child} />)}</li>
    )
  }

  if (n.type === 'quote') {
    return (
      <blockquote>
        {n.children?.map((child, i) => <LexicalNode key={i} node={child} />)}
      </blockquote>
    )
  }

  if (n.type === 'horizontalrule') {
    return <hr />
  }

  // Unknown nodes: try to render children
  if (n.children?.length) {
    return <>{n.children.map((child, i) => <LexicalNode key={i} node={child} />)}</>
  }

  return null
}
