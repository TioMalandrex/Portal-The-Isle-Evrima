export const dynamic = 'force-dynamic'

import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@payload-config'
import { MessageSquare, Pin, Lock, Plus, Eye, ArrowRight } from 'lucide-react'

const CATEGORIES = [
  { value: 'all',   label: 'Todos os Tópicos',  icon: '📋' },
  { value: 'geral', label: 'Discussão Geral',   icon: '💬' },
  { value: 'guias', label: 'Dicas & Guias',     icon: '📖' },
]

type ForumPost = {
  id: string | number
  slug: string
  title: string
  category: string
  authorName?: string
  authorAvatar?: string
  createdAt: string
  viewCount?: number
  replyCount?: number
  isPinned?: boolean
  isLocked?: boolean
}

interface PageProps {
  searchParams: Promise<{ categoria?: string }>
}

export default async function ForumPage({ searchParams }: PageProps) {
  const { categoria } = await searchParams

  let posts: ForumPost[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const where: Where = {}
    if (categoria && categoria !== 'all') {
      where['category'] = { equals: categoria }
    }
    const result = await payload.find({
      collection: 'forum-posts',
      where,
      sort: '-isPinned,-createdAt',
      limit: 40,
    })
    posts = result.docs as unknown as ForumPost[]
  } catch {
    posts = []
  }

  const activeCat = CATEGORIES.find((c) => c.value === (categoria ?? 'all')) ?? CATEGORIES[0]

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-1 flex items-center gap-3">
            <MessageSquare size={22} className="text-jungle-400" />
            Fórum
          </h1>
          <p className="text-sm text-stone-500">{activeCat.label}</p>
        </div>
        <Link href="/forum/novo" className="btn-primary text-xs">
          <Plus size={13} /> Novo Tópico
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-52 shrink-0">
          <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
            {CATEGORIES.map((cat) => {
              const isActive = (!categoria && cat.value === 'all') || categoria === cat.value
              return (
                <a
                  key={cat.value}
                  href={cat.value === 'all' ? '/forum' : `/forum?categoria=${cat.value}`}
                  className={`flex items-center gap-2.5 px-4 py-3 text-sm border-b border-jungle-900/40 last:border-0 transition-colors ${
                    isActive
                      ? 'bg-jungle-900/40 text-jungle-300 font-medium'
                      : 'text-stone-500 hover:bg-jungle-900/20 hover:text-stone-300'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  {cat.label}
                </a>
              )
            })}
          </div>

          <div className="mt-4 rounded-xl border border-jungle-800/40 bg-void-900 p-4">
            <p className="text-[11px] text-stone-600 leading-relaxed">
              Para participar do fórum, entre com sua conta Discord.
            </p>
            <Link href="/entrar" className="mt-3 btn-amber text-xs w-full justify-center">
              Entrar com Discord
            </Link>
          </div>
        </aside>

        {/* Post list */}
        <div className="flex-1 min-w-0">
          {posts.length === 0 ? (
            <div className="card flex flex-col items-center justify-center py-16 text-center">
              <span className="text-3xl mb-3">💬</span>
              <p className="text-sm font-semibold text-stone-400 mb-1">Nenhum tópico ainda</p>
              <p className="text-xs text-stone-600 mb-4">Seja o primeiro a iniciar uma discussão!</p>
              <Link href="/forum/novo" className="btn-primary text-xs">Criar Tópico</Link>
            </div>
          ) : (
            <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
              {posts.map((post, idx) => {
                const cat = CATEGORIES.find((c) => c.value === post.category)
                const date = new Date(post.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: '2-digit' })
                return (
                  <Link
                    key={String(post.id)}
                    href={`/forum/${post.slug}`}
                    className={`flex items-center gap-4 px-5 py-4 hover:bg-jungle-900/15 transition-colors group ${idx !== posts.length - 1 ? 'border-b border-jungle-900/40' : ''}`}
                  >
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-jungle-900 border border-jungle-800/50 flex items-center justify-center text-xs text-jungle-300 font-bold shrink-0 uppercase">
                      {(post.authorName ?? '?').charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        {post.isPinned && <Pin size={10} className="text-amber-500 shrink-0" />}
                        {post.isLocked && <Lock size={10} className="text-blood-500 shrink-0" />}
                        <h3 className="text-sm font-semibold text-stone-300 group-hover:text-amber-300 transition-colors truncate">
                          {post.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-stone-600">
                        {cat && <span>{cat.icon} {cat.label}</span>}
                        <span>·</span>
                        <span>{post.authorName ?? 'Anônimo'}</span>
                        <span>·</span>
                        <span>{date}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <div className="flex items-center gap-1 text-[10px] text-stone-600">
                        <Eye size={9} /> {post.viewCount ?? 0}
                      </div>
                      <ArrowRight size={11} className="text-stone-700 group-hover:text-jungle-400 transition-colors" />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
