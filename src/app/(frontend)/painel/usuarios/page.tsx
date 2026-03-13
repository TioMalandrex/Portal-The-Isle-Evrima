export const dynamic = 'force-dynamic'

import React, { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { Users, ChevronLeft, ChevronRight, Shield } from 'lucide-react'
import { UserTable, type UserRow } from '@/components/admin/UserTable'
import { UserSearch } from '@/components/admin/UserSearch'

const prisma = new PrismaClient()
const PAGE_SIZE = 30

interface PageProps {
  searchParams: Promise<{ q?: string; pagina?: string }>
}

export default async function UsuariosPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) redirect('/entrar')
  if (session.user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <span className="text-3xl mb-4 block">🚫</span>
        <h1 className="font-serif text-xl text-stone-200 mb-2">Acesso negado</h1>
        <p className="text-sm text-stone-500">Apenas administradores podem gerenciar cargos de usuários.</p>
      </div>
    )
  }

  const { q, pagina } = await searchParams
  const page = Math.max(1, parseInt(pagina ?? '1', 10) || 1)
  const skip = (page - 1) * PAGE_SIZE

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: 'insensitive' as const } },
          { email: { contains: q, mode: 'insensitive' as const } },
          { username: { contains: q, mode: 'insensitive' as const } },
        ],
      }
    : {}

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        username: true,
        role: true,
        forumBanned: true,
        bannedUntil: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const buildUrl = (p: number) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (p > 1) params.set('pagina', String(p))
    const qs = params.toString()
    return `/painel/usuarios${qs ? `?${qs}` : ''}`
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Shield size={22} className="text-amber-500" />
        <div className="flex-1">
          <h1 className="font-serif text-2xl text-stone-100">Gerenciar Usuários</h1>
          <p className="text-sm text-stone-500">
            Defina cargos e permissões dos membros da comunidade
          </p>
        </div>
        <Link
          href="/painel"
          className="text-xs text-stone-500 hover:text-stone-300 transition-colors"
        >
          ← Painel
        </Link>
      </div>

      {/* Tabs (inline navigation back to main panel) */}
      <div className="flex items-center gap-1 mb-6 border-b border-jungle-900/40">
        <Link
          href="/painel"
          className="px-4 py-2 text-sm text-stone-400 hover:text-stone-200 transition-colors"
        >
          Notícias Pendentes
        </Link>
        <Link
          href="/painel/usuarios"
          className="px-4 py-2 text-sm text-amber-400 border-b-2 border-amber-500 font-medium"
        >
          Usuários
        </Link>
      </div>

      {/* Search + stats */}
      <div className="flex items-center gap-3 mb-4">
        <Suspense>
          <UserSearch />
        </Suspense>
        <span className="text-xs text-stone-600 shrink-0">
          {total} {total === 1 ? 'usuário' : 'usuários'}
        </span>
      </div>

      {/* Table */}
      <UserTable
        users={users.map((u) => ({ ...u, bannedUntil: u.bannedUntil?.toISOString() ?? null, forumBanned: u.forumBanned, createdAt: u.createdAt.toISOString() }))}
        currentUserId={session.user.id}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-xs text-stone-500">
          <span>
            Página {page} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            {page > 1 && (
              <Link
                href={buildUrl(page - 1)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors"
              >
                <ChevronLeft size={12} /> Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={buildUrl(page + 1)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors"
              >
                Próxima <ChevronRight size={12} />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Role legend */}
      <div className="mt-8 p-4 card">
        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <Users size={12} />
          Legenda de Cargos
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { role: 'USER', label: 'Usuário', desc: 'Membro padrão. Pode criar tópicos e enviar notícias para aprovação.' },
            { role: 'VERIFIED', label: 'Verificado', desc: 'Membro de confiança. Notícias publicadas diretamente.' },
            { role: 'EDITOR', label: 'Editor', desc: 'Publica e edita notícias diretamente. Sem poder no fórum.' },
            { role: 'MODERATOR', label: 'Moderador', desc: 'Aprova notícias, modera fórum, suspende usuários.' },
            { role: 'ADMIN', label: 'Administrador', desc: 'Acesso completo, incluindo o CMS e gestão de usuários.' },
          ].map(({ role, label, desc }) => (
            <div key={role} className="p-3 rounded-lg bg-void-900 border border-jungle-900/30">
              <div className={`text-xs font-semibold mb-1 ${
                role === 'USER' ? 'text-stone-400' :
                role === 'VERIFIED' ? 'text-amber-400' :
                role === 'EDITOR' ? 'text-sky-400' :
                role === 'MODERATOR' ? 'text-blue-400' : 'text-blood-400'
              }`}>
                {label}
              </div>
              <div className="text-[10px] text-stone-600 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
