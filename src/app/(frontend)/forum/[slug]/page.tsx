import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Eye, Lock, Pin } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ForumPostPage({ params }: PageProps) {
  const { slug } = await params

  let post: {
    title: string
    category: string
    authorName?: string
    authorAvatar?: string
    createdAt: string
    viewCount?: number
    isPinned?: boolean
    isLocked?: boolean
    content?: unknown
  } | undefined

  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'forum-posts',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    post = docs[0] as unknown as typeof post
  } catch {
    notFound()
  }

  if (!post) notFound()

  const date = new Date(post.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/forum"
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-jungle-400 transition-colors mb-6"
      >
        <ArrowLeft size={13} />
        Voltar ao Fórum
      </Link>

      <article>
        {/* Header */}
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            {post.isPinned && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-jungle-600/20 text-jungle-400">
                <Pin size={10} />
                Fixado
              </span>
            )}
            {post.isLocked && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-red-600/20 text-red-400">
                <Lock size={10} />
                Bloqueado
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-white mb-3">{post.title}</h1>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-charcoal-600 flex items-center justify-center text-xs uppercase text-gray-400">
                {(post.authorName ?? '?').charAt(0)}
              </div>
              <div>
                <div className="text-xs font-medium text-gray-300">{post.authorName ?? 'Anônimo'}</div>
                <div className="text-[10px] text-gray-600">{date}</div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-gray-600">
              <Eye size={10} />
              {post.viewCount ?? 0} visualizações
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-6">
          {post.content ? (
            <div className="prose prose-sm prose-invert max-w-none
              prose-headings:text-white prose-p:text-gray-300 prose-p:leading-relaxed
              prose-strong:text-white prose-a:text-jungle-400
              prose-code:bg-charcoal-700 prose-code:text-jungle-300 prose-code:px-1 prose-code:rounded
              prose-blockquote:border-l-jungle-500 prose-blockquote:text-gray-400
              prose-ul:text-gray-300 prose-ol:text-gray-300 prose-li:marker:text-jungle-400
              prose-hr:border-charcoal-700
            ">
              <RawContent content={post.content} />
            </div>
          ) : (
            <p className="text-xs text-gray-500 italic">Sem conteúdo.</p>
          )}
        </div>
      </article>
    </div>
  )
}

function RawContent({ content }: { content: unknown }) {
  // Simple text extraction for rich content
  if (typeof content === 'string') return <p>{content}</p>
  const root = (content as { root?: { children?: unknown[] } })?.root
  if (!root?.children) return null
  return (
    <div>
      {root.children.map((node: unknown, i: number) => (
        <NodeRenderer key={i} node={node} />
      ))}
    </div>
  )
}

function NodeRenderer({ node }: { node: unknown }) {
  if (!node || typeof node !== 'object') return null
  const n = node as { type?: string; text?: string; format?: number; tag?: string; children?: unknown[]; url?: string }

  switch (n.type) {
    case 'paragraph':
      return <p>{n.children?.map((c, i) => <NodeRenderer key={i} node={c} />)}</p>
    case 'heading': {
      const Tag = (n.tag ?? 'h2') as keyof React.JSX.IntrinsicElements
      return <Tag>{n.children?.map((c, i) => <NodeRenderer key={i} node={c} />)}</Tag>
    }
    case 'text': {
      let el: React.ReactNode = n.text ?? ''
      if (n.format && n.format & 1) el = <strong>{el}</strong>
      if (n.format && n.format & 2) el = <em>{el}</em>
      return <>{el}</>
    }
    case 'link':
      return <a href={n.url}>{n.children?.map((c, i) => <NodeRenderer key={i} node={c} />)}</a>
    case 'list':
      return n.tag === 'ol'
        ? <ol>{n.children?.map((c, i) => <NodeRenderer key={i} node={c} />)}</ol>
        : <ul>{n.children?.map((c, i) => <NodeRenderer key={i} node={c} />)}</ul>
    case 'listitem':
      return <li>{n.children?.map((c, i) => <NodeRenderer key={i} node={c} />)}</li>
    default:
      return n.children ? <>{n.children.map((c, i) => <NodeRenderer key={i} node={c} />)}</> : null
  }
}
