export const dynamic = 'force-dynamic'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import {
  User,
  CalendarDays,
  MessageSquare,
  Newspaper,
  Server as ServerIcon,
  Shield,
  ArrowLeft,
} from 'lucide-react'

const prisma = new PrismaClient()

const ROLE_LABEL: Record<string, string> = {
  USER: 'Usuário',
  VERIFIED: 'Verificado',
  MODERATOR: 'Moderador',
  ADMIN: 'Administrador',
}

const ROLE_COLOR: Record<string, string> = {
  USER: 'badge-jungle',
  VERIFIED: 'badge-amber',
  MODERATOR: 'bg-blue-900/30 border border-blue-700/30 text-blue-400',
  ADMIN: 'badge-blood',
}

type ForumPost = {
  id: string | number
  slug: string
  title: string
  createdAt: string
  category?: string
  viewCount?: number
}

type NewsItem = {
  id: string | number
  slug: string
  title: string
  createdAt: string
  approvalStatus: string
  category?: string
}

type GameServer = {
  id: string | number
  name: string
  createdAt: string
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function PerfilPage({ params }: PageProps) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const isOwnProfile = session?.user?.id === id

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      username: true,
      role: true,
      createdAt: true,
    },
  })

  if (!user) notFound()

  // Don't expose email to non-owners
  const displayEmail = isOwnProfile ? user.email : null

  let forumPosts: ForumPost[] = []
  let newsItems: NewsItem[] = []
  let servers: GameServer[] = []

  try {
    const payload = await getPayload({ config: configPromise })

    const [forumResult, newsResult, serversResult] = await Promise.all([
      payload.find({
        collection: 'forum-posts',
        where: { authorId: { equals: id } },
        sort: '-createdAt',
        limit: 5,
      }),
      payload.find({
        collection: 'news',
        where: { authorId: { equals: id } },
        sort: '-createdAt',
        limit: 5,
      }),
      payload.find({
        collection: 'servers',
        where: { ownerId: { equals: id } },
        sort: '-createdAt',
        limit: 5,
      }),
    ])

    forumPosts = forumResult.docs as unknown as ForumPost[]
    // Show pending/rejected news only to owner and moderators/admins
    const canSeePending =
      isOwnProfile ||
      session?.user?.role === 'MODERATOR' ||
      session?.user?.role === 'ADMIN'
    newsItems = (newsResult.docs as unknown as NewsItem[]).filter(
      (n) => canSeePending || n.approvalStatus === 'published',
    )
    servers = serversResult.docs as unknown as GameServer[]
  } catch {
    // Keep empty arrays
  }

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '—'

  const roleKey = user.role ?? 'USER'

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Back */}
      <Link
        href={isOwnProfile ? '/' : '/forum'}
        className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-300 transition-colors mb-6"
      >
        <ArrowLeft size={12} />
        Voltar
      </Link>

      {/* Profile card */}
      <div className="card p-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Avatar */}
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? 'Avatar'}
            width={80}
            height={80}
            className="rounded-full border-2 border-jungle-700/60 shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-jungle-900 border-2 border-jungle-700/60 flex items-center justify-center shrink-0">
            <User size={32} className="text-jungle-400" />
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="font-serif text-2xl text-stone-100 leading-tight">
              {user.name ?? user.username ?? 'Usuário'}
            </h1>
            <span className={`badge ${ROLE_COLOR[roleKey] ?? ROLE_COLOR.USER}`}>
              {ROLE_LABEL[roleKey] ?? roleKey}
            </span>
          </div>

          {user.username && (
            <p className="text-sm text-stone-500 mb-2">@{user.username}</p>
          )}
          {displayEmail && (
            <p className="text-xs text-stone-600 mb-2">{displayEmail}</p>
          )}

          <div className="flex flex-wrap gap-4 text-xs text-stone-500">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={12} className="text-jungle-500" />
              Membro desde {memberSince}
            </span>
            <span className="flex items-center gap-1.5">
              <MessageSquare size={12} className="text-jungle-500" />
              {forumPosts.length}+ tópicos no fórum
            </span>
            <span className="flex items-center gap-1.5">
              <Newspaper size={12} className="text-jungle-500" />
              {newsItems.length}+ notícias
            </span>
          </div>
        </div>

        {/* Admin badge */}
        {(roleKey === 'MODERATOR' || roleKey === 'ADMIN') && (
          <div className="shrink-0">
            <Shield size={28} className={roleKey === 'ADMIN' ? 'text-blood-400' : 'text-blue-400'} />
          </div>
        )}
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Forum posts */}
        <section>
          <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <MessageSquare size={13} className="text-amber-500" />
            Últimos Tópicos
          </h2>
          {forumPosts.length === 0 ? (
            <div className="card px-4 py-6 text-center text-sm text-stone-600">
              Nenhum tópico ainda.
            </div>
          ) : (
            <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
              {forumPosts.map((post, idx) => (
                <Link
                  key={String(post.id)}
                  href={`/forum/${post.slug}`}
                  className={`block px-4 py-3 hover:bg-jungle-900/20 transition-colors ${
                    idx !== forumPosts.length - 1 ? 'border-b border-jungle-900/40' : ''
                  }`}
                >
                  <div className="text-sm text-stone-300 font-medium truncate">{post.title}</div>
                  <div className="text-[10px] text-stone-600 mt-0.5">
                    {post.createdAt
                      ? new Date(post.createdAt).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                          year: '2-digit',
                        })
                      : ''}
                    {post.viewCount != null && ` · ${post.viewCount} visualizações`}
                  </div>
                </Link>
              ))}
            </div>
          )}
          {forumPosts.length > 0 && (
            <Link href={`/forum?autor=${id}`} className="text-xs text-jungle-400 hover:text-jungle-300 mt-2 inline-block">
              Ver todos →
            </Link>
          )}
        </section>

        {/* News */}
        <section>
          <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Newspaper size={13} className="text-amber-500" />
            Notícias Enviadas
          </h2>
          {newsItems.length === 0 ? (
            <div className="card px-4 py-6 text-center text-sm text-stone-600">
              Nenhuma notícia ainda.
            </div>
          ) : (
            <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
              {newsItems.map((item, idx) => (
                <Link
                  key={String(item.id)}
                  href={item.approvalStatus === 'published' ? `/noticias/${item.slug}` : '#'}
                  className={`block px-4 py-3 hover:bg-jungle-900/20 transition-colors ${
                    idx !== newsItems.length - 1 ? 'border-b border-jungle-900/40' : ''
                  } ${item.approvalStatus !== 'published' ? 'pointer-events-none' : ''}`}
                >
                  <div className="text-sm text-stone-300 font-medium truncate">{item.title}</div>
                  <div className="text-[10px] text-stone-600 mt-0.5 flex items-center gap-1.5">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                          year: '2-digit',
                        })
                      : ''}
                    {item.approvalStatus !== 'published' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-900/30 border border-amber-700/30 text-amber-500 text-[9px]">
                        {item.approvalStatus === 'pending' ? 'Pendente' : 'Rejeitado'}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Servers */}
        {servers.length > 0 && (
          <section className="md:col-span-2">
            <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <ServerIcon size={13} className="text-amber-500" />
              Servidores Cadastrados
            </h2>
            <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
              {servers.map((srv, idx) => (
                <div
                  key={String(srv.id)}
                  className={`flex items-center gap-3 px-4 py-3 ${
                    idx !== servers.length - 1 ? 'border-b border-jungle-900/40' : ''
                  }`}
                >
                  <ServerIcon size={14} className="text-jungle-500 shrink-0" />
                  <span className="text-sm text-stone-300 font-medium">{srv.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
