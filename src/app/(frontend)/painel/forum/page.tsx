export const dynamic = 'force-dynamic'

import React from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { Shield, Users, MessageSquare, Pin, Lock } from 'lucide-react'
import { ForumAdminActions } from '@/components/forum/ForumAdminActions'

type ForumPost = {
  id: string | number
  slug: string
  title: string
  category: string
  authorId?: string
  authorName?: string
  createdAt: string
  replyCount?: number
  viewCount?: number
  isPinned?: boolean
  isLocked?: boolean
}

const CATEGORY_LABELS: Record<string, string> = {
  geral:        '💬 Geral',
  guias:        '📖 Guias',
  bugs:         '🐛 Bugs',
  clans:        '🦕 Clãs',
  apresentacao: '👋 Apresentações',
}

interface PageProps {
  searchParams: Promise<{ pagina?: string }>
}

const PAGE_SIZE = 30

export default async function PainelForumPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) redirect('/entrar')

  const role = session.user.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <span className="text-3xl mb-4 block">🚫</span>
        <h1 className="font-serif text-xl text-stone-200 mb-2">Acesso negado</h1>
        <p className="text-sm text-stone-500">Apenas moderadores e admins podem acessar o painel.</p>
      </div>
    )
  }

  const { pagina } = await searchParams
  const page = Math.max(1, parseInt(pagina ?? '1', 10) || 1)

  let posts: ForumPost[] = []
  let totalDocs = 0

  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'forum-posts',
      sort: '-createdAt',
      limit: PAGE_SIZE,
      page,
    })
    posts = result.docs as unknown as ForumPost[]
    totalDocs = result.totalDocs
  } catch {
    posts = []
  }

  const totalPages = Math.max(1, Math.ceil(totalDocs / PAGE_SIZE))

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Shield size={22} className="text-amber-500" />
        <div className="flex-1">
          <h1 className="font-serif text-2xl text-stone-100">Moderar Fórum</h1>
          <p className="text-sm text-stone-500">Gerencie tópicos do fórum</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-jungle-900/40">
        <Link
          href="/painel"
          className="px-4 py-2 text-sm text-stone-400 hover:text-stone-200 transition-colors"
        >
          Notícias Pendentes
        </Link>
        {role === 'ADMIN' && (
          <Link
            href="/painel/usuarios"
            className="px-4 py-2 text-sm text-stone-400 hover:text-stone-200 transition-colors flex items-center gap-1.5"
          >
            <Users size={13} />
            Usuários
          </Link>
        )}
        <Link
          href="/painel/forum"
          className="px-4 py-2 text-sm text-amber-400 border-b-2 border-amber-500 font-medium flex items-center gap-1.5"
        >
          <MessageSquare size={13} />
          Fórum
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-4 text-xs text-stone-600">
        {totalDocs} {totalDocs === 1 ? 'tópico' : 'tópicos'} · Página {page} de {totalPages}
      </div>

      {/* Topic list */}
      {posts.length === 0 ? (
        <div className="card p-8 text-center text-sm text-stone-600">
          Nenhum tópico encontrado.
        </div>
      ) : (
        <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
          {posts.map((post, idx) => (
            <div
              key={String(post.id)}
              className={`flex items-center gap-4 px-5 py-4 ${
                idx !== posts.length - 1 ? 'border-b border-jungle-900/40' : ''
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  {post.isPinned && <Pin size={10} className="text-amber-500 shrink-0" />}
                  {post.isLocked && <Lock size={10} className="text-blood-500 shrink-0" />}
                  <Link
                    href={`/forum/${post.slug}`}
                    className="text-sm font-medium text-stone-300 hover:text-amber-300 transition-colors truncate"
                    target="_blank"
                  >
                    {post.title}
                  </Link>
                </div>
                <div className="text-[10px] text-stone-600">
                  {CATEGORY_LABELS[post.category] ?? post.category}
                  {' · '}
                  {post.authorName ?? 'Anônimo'}
                  {' · '}
                  {new Date(post.createdAt).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                    year: '2-digit',
                  })}
                  {' · '}
                  {post.replyCount ?? 0} respostas
                </div>
              </div>

              <ForumAdminActions
                slug={post.slug}
                isLocked={post.isLocked ?? false}
                isPinned={post.isPinned ?? false}
                category={post.category}
                authorId={post.authorId ?? ''}
              />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-xs text-stone-500">
          <span>Página {page} de {totalPages}</span>
          <div className="flex items-center gap-2">
            {page > 1 && (
              <Link
                href={`/painel/forum?pagina=${page - 1}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors"
              >
                Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/painel/forum?pagina=${page + 1}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors"
              >
                Próxima
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
