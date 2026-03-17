export const dynamic = 'force-dynamic'

import React from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { Shield, CheckCircle, Clock, Users } from 'lucide-react'
import { PainelActions } from '@/components/painel/PainelActions'

type NewsDoc = {
  id: string | number
  slug: string
  title: string
  category: string
  approvalStatus: string
  authorName?: string
  createdAt?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  'devblog': 'DevBlog', 'patch-notes': 'Patch Notes',
  'community': 'Comunidade', 'portal-notice': 'Portal', 'guide': 'Guia',
}

export default async function PainelPage() {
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

  let pendingNews: NewsDoc[] = []
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'news',
      where: { approvalStatus: { equals: 'pending' } },
      sort: '-createdAt',
      limit: 50,
    })
    pendingNews = docs as unknown as NewsDoc[]
  } catch {
    pendingNews = []
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Shield size={22} className="text-amber-500" />
        <div>
          <h1 className="font-serif text-2xl text-stone-100">Painel de Moderação</h1>
          <p className="text-sm text-stone-500">Gerencie notícias pendentes e conteúdo do portal</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex items-center gap-1 mb-8 border-b border-jungle-900/40">
        <Link
          href="/painel"
          className="px-4 py-2 text-sm text-amber-400 border-b-2 border-amber-500 font-medium"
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
          className="px-4 py-2 text-sm text-stone-400 hover:text-stone-200 transition-colors flex items-center gap-1.5"
        >
          <span className="text-sm">💬</span>
          Fórum
        </Link>
      </div>

      {/* Pending news */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Clock size={14} className="text-amber-500" />
          Notícias Pendentes
          {pendingNews.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-900/30 border border-amber-700/30 text-amber-400 text-[10px]">
              {pendingNews.length}
            </span>
          )}
        </h2>

        {pendingNews.length === 0 ? (
          <div className="card flex items-center gap-3 p-5">
            <CheckCircle size={18} className="text-jungle-400 shrink-0" />
            <p className="text-sm text-stone-400">Nenhuma notícia aguardando aprovação.</p>
          </div>
        ) : (
          <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
            {pendingNews.map((item, idx) => {
              const date = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: '2-digit' })
                : ''
              return (
                <div
                  key={String(item.id)}
                  className={`flex items-center gap-4 px-5 py-4 ${idx !== pendingNews.length - 1 ? 'border-b border-jungle-900/40' : ''}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-stone-300 truncate">{item.title}</div>
                    <div className="text-[10px] text-stone-600 mt-0.5">
                      {CATEGORY_LABELS[item.category] ?? item.category} · {item.authorName ?? 'Anônimo'} · {date}
                    </div>
                  </div>
                  <PainelActions id={String(item.id)} />
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Quick links */}
      <section>
        <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-widest mb-4">Acesso Rápido</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { href: '/admin/collections/news', label: 'Gerenciar Notícias', icon: '📰' },
            { href: '/admin/collections/wiki-articles', label: 'Gerenciar Wiki', icon: '📚' },
            { href: '/painel/forum?aba=wiki', label: 'Candidatos Wiki', icon: '🌿' },
            { href: '/admin/collections/forum-posts', label: 'Moderar Fórum', icon: '💬' },
            { href: '/admin', label: 'Painel Admin (CMS)', icon: '⚙️' },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="card p-4 flex items-center gap-3 hover:no-underline">
              <span className="text-xl">{link.icon}</span>
              <span className="text-sm font-medium text-stone-300">{link.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
