export const dynamic = 'force-dynamic'

import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Eye, Lock, Pin, MessageSquare } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

type ForumPost = {
  title: string
  category: string
  authorName?: string
  authorAvatar?: string
  createdAt: string
  viewCount?: number
  isPinned?: boolean
  isLocked?: boolean
  content?: unknown
}

const CATEGORY_LABELS: Record<string, string> = {
  geral:  '💬 Discussão Geral',
  guias:  '📖 Dicas & Guias',
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ForumPostPage({ params }: PageProps) {
  const { slug } = await params
  let post: ForumPost | null = null

  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'forum-posts',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    post = docs[0] as unknown as ForumPost | null
  } catch {
    notFound()
  }

  if (!post) notFound()

  const catLabel = CATEGORY_LABELS[post.category] ?? post.category
  const date = new Date(post.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  // Simple rich-text content flattener
  function renderContent(content: unknown): string {
    if (!content || typeof content !== 'object') return ''
    const node = content as Record<string, unknown>
    if (node.text) return String(node.text)
    const children = node.children
    if (Array.isArray(children)) return children.map(renderContent).join('\n')
    if (node.root) return renderContent(node.root)
    return ''
  }

  const textContent = renderContent(post.content)

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      {/* Back */}
      <Link href="/forum" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-6">
        <ArrowLeft size={14} /> Fórum
      </Link>

      <article className="card p-6 sm:p-8">
        {/* Category + flags */}
        <div className="flex items-center flex-wrap gap-2 mb-4">
          <span className="badge badge-jungle">{catLabel}</span>
          {post.isPinned && (
            <span className="badge badge-amber"><Pin size={8} /> Fixado</span>
          )}
          {post.isLocked && (
            <span className="badge badge-blood"><Lock size={8} /> Fechado</span>
          )}
        </div>

        {/* Title */}
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-5 leading-snug">
          {post.title}
        </h1>

        {/* Author bar */}
        <div className="flex items-center gap-3 pb-5 border-b border-jungle-900/40 mb-6">
          {post.authorAvatar ? (
            <Image
              src={post.authorAvatar}
              alt={post.authorName ?? '?'}
              width={36}
              height={36}
              className="rounded-full border border-jungle-800/50"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-jungle-900 border border-jungle-800/50 flex items-center justify-center text-xs text-jungle-300 font-bold uppercase">
              {(post.authorName ?? '?').charAt(0)}
            </div>
          )}
          <div>
            <div className="text-sm font-medium text-stone-300">{post.authorName ?? 'Anônimo'}</div>
            <div className="text-[10px] text-stone-600">{date}</div>
          </div>
          <div className="ml-auto flex items-center gap-1 text-[10px] text-stone-600">
            <Eye size={10} /> {post.viewCount ?? 0} visualizações
          </div>
        </div>

        {/* Content */}
        <div className="isle-prose whitespace-pre-wrap">
          {textContent}
        </div>
      </article>

      {/* Locked notice */}
      {post.isLocked && (
        <div className="mt-4 px-5 py-4 rounded-xl border border-blood-800/40 bg-blood-900/20 flex items-center gap-3">
          <Lock size={14} className="text-blood-500 shrink-0" />
          <p className="text-sm text-stone-500">Este tópico está fechado para novas respostas.</p>
        </div>
      )}

      {/* Reply placeholder (Phase 2) */}
      {!post.isLocked && (
        <div className="mt-6 card p-5">
          <h3 className="text-sm font-semibold text-stone-400 flex items-center gap-2 mb-3">
            <MessageSquare size={14} className="text-jungle-400" /> Respostas
          </h3>
          <p className="text-xs text-stone-600">Sistema de respostas em breve. Participe do Discord enquanto isso!</p>
        </div>
      )}
    </div>
  )
}
