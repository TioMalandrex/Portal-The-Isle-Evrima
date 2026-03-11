import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@payload-config'
import { MessageSquare, Pin, Lock, Plus, Eye } from 'lucide-react'

export const dynamic = 'force-dynamic'

const CATEGORIES = [
  { value: 'all', label: 'Todas as Categorias', icon: '📋' },
  { value: 'general', label: 'Geral', icon: '💬' },
  { value: 'support', label: 'Ajuda / Suporte', icon: '🆘' },
  { value: 'suggestions', label: 'Sugestões', icon: '💡' },
  { value: 'reports', label: 'Denúncias', icon: '⚠️' },
  { value: 'off-topic', label: 'Off-Topic', icon: '🎭' },
]

type ForumPost = {
  id: string | number
  slug: string
  title: string
  category: string
  authorName?: string
  createdAt: string
  viewCount?: number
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
      limit: 30,
    })
    posts = result.docs as unknown as ForumPost[]
  } catch {
    posts = []
  }

  const catLabel = CATEGORIES.find((c) => c.value === (categoria ?? 'all'))?.label ?? 'Todas as Categorias'

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
            <MessageSquare size={20} className="text-jungle-400" />
            Fórum
          </h1>
          <p className="text-xs text-gray-500">{catLabel}</p>
        </div>
        <Link
          href="/forum/novo"
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
        >
          <Plus size={13} />
          Novo Tópico
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Category sidebar */}
        <aside className="lg:w-48 shrink-0">
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 overflow-hidden">
            {CATEGORIES.map((cat) => {
              const isActive = (!categoria && cat.value === 'all') || categoria === cat.value
              return (
                <a
                  key={cat.value}
                  href={cat.value === 'all' ? '/forum' : `/forum?categoria=${cat.value}`}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs transition-colors border-b border-charcoal-700 last:border-0 ${
                    isActive
                      ? 'bg-jungle-600/20 text-jungle-400 font-medium'
                      : 'text-gray-400 hover:bg-charcoal-700 hover:text-white'
                  }`}
                >
                  <span>{cat.icon}</span>
                  {cat.label}
                </a>
              )
            })}
          </div>
        </aside>

        {/* Posts list */}
        <div className="flex-1">
          {posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-charcoal-700 bg-charcoal-800">
              <span className="text-3xl mb-3">💬</span>
              <p className="text-sm font-medium text-gray-400 mb-1">Nenhum tópico ainda</p>
              <p className="text-xs text-gray-600 mb-4">Seja o primeiro a iniciar uma discussão!</p>
              <Link
                href="/forum/novo"
                className="px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
              >
                Criar Tópico
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-charcoal-700 overflow-hidden">
              {posts.map((post, idx) => {
                const cat = CATEGORIES.find((c) => c.value === post.category)
                const date = new Date(post.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                })
                return (
                  <Link
                    key={String(post.id)}
                    href={`/forum/${post.slug}`}
                    className={`flex items-center gap-4 px-4 py-3 bg-charcoal-800 hover:bg-charcoal-700 transition-colors group ${
                      idx !== posts.length - 1 ? 'border-b border-charcoal-700' : ''
                    }`}
                  >
                    {/* Avatar placeholder */}
                    <div className="w-8 h-8 rounded-full bg-charcoal-600 flex items-center justify-center text-xs text-gray-500 shrink-0 uppercase">
                      {(post.authorName ?? '?').charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        {post.isPinned && <Pin size={10} className="text-jungle-400 shrink-0" />}
                        {post.isLocked && <Lock size={10} className="text-red-400 shrink-0" />}
                        <h3 className="text-sm font-medium text-gray-200 truncate group-hover:text-jungle-400 transition-colors">
                          {post.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-gray-600">
                        {cat && <span>{cat.icon} {cat.label}</span>}
                        <span>·</span>
                        <span>{post.authorName ?? 'Anônimo'}</span>
                        <span>·</span>
                        <span>{date}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-gray-600 shrink-0">
                      <Eye size={10} />
                      {post.viewCount ?? 0}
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
