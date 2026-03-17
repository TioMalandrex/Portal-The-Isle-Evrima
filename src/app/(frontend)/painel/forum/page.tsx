export const dynamic = 'force-dynamic'

import React from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { PrismaClient } from '@prisma/client'
import { Shield, Users, MessageSquare, Pin, Lock, Flag, ExternalLink, BookOpen } from 'lucide-react'
import { ForumAdminActions } from '@/components/forum/ForumAdminActions'
import { ReportActionButtons } from '@/components/forum/ReportActionButtons'
import { WikiCandidateActions } from '@/components/forum/WikiCandidateActions'

const prisma = new PrismaClient()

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
  isWikiCandidate?: boolean
  wikiArticleSlug?: string | null
}

const CATEGORY_LABELS: Record<string, string> = {
  geral:        '💬 Geral',
  guias:        '📖 Guias',
  bugs:         '🐛 Bugs',
  clans:        '🦕 Clãs',
  apresentacao: '👋 Apresentações',
}

const STATUS_LABELS: Record<string, string> = {
  PENDING:   'Pendente',
  REVIEWED:  'Analisada',
  DISMISSED: 'Dispensada',
}

const STATUS_COLORS: Record<string, string> = {
  PENDING:   'text-amber-400',
  REVIEWED:  'text-jungle-400',
  DISMISSED: 'text-stone-600',
}

interface PageProps {
  searchParams: Promise<{ pagina?: string; aba?: string; status?: string }>
}

const PAGE_SIZE = 30

const VALID_REPORT_STATUSES = ['PENDING', 'REVIEWED', 'DISMISSED'] as const
type ReportStatus = (typeof VALID_REPORT_STATUSES)[number]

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

  const { pagina, aba, status } = await searchParams
  const tab = aba === 'denuncias' ? 'denuncias' : aba === 'wiki' ? 'wiki' : 'topicos'
  const page = Math.max(1, parseInt(pagina ?? '1', 10) || 1)
  const reportStatus: ReportStatus = VALID_REPORT_STATUSES.includes(status as ReportStatus)
    ? (status as ReportStatus)
    : 'PENDING'

  let posts: ForumPost[] = []
  let totalDocs = 0
  let pendingReportsCount = 0
  let wikiCandidatesCount = 0

  // Always fetch pending reports + wiki candidates counts for badges
  try {
    pendingReportsCount = await prisma.forumReport.count({ where: { status: 'PENDING' } })
  } catch { pendingReportsCount = 0 }

  let reports: {
    id: string
    postSlug: string
    replyId: string | null
    reason: string
    status: string
    createdAt: Date
    reporter: { id: string; name: string | null; image: string | null } | null
  }[] = []
  let reportTotal = 0
  let reportPages = 1

  let wikiCandidates: ForumPost[] = []
  let wikiTotal = 0
  let wikiPages = 1

  const payload = await getPayload({ config: configPromise })

  // Fetch wiki candidates count
  try {
    const wikiCountResult = await payload.find({
      collection: 'forum-posts',
      where: {
        and: [
          { isWikiCandidate: { equals: true } },
          { deletedAt: { exists: false } },
        ],
      },
      limit: 1,
    })
    wikiCandidatesCount = wikiCountResult.totalDocs
  } catch { wikiCandidatesCount = 0 }

  if (tab === 'topicos') {
    try {
      const result = await payload.find({
        collection: 'forum-posts',
        where: { deletedAt: { exists: false } },
        sort: '-createdAt',
        limit: PAGE_SIZE,
        page,
      })
      posts = result.docs as unknown as ForumPost[]
      totalDocs = result.totalDocs
    } catch {
      posts = []
    }
  } else if (tab === 'wiki') {
    try {
      const result = await payload.find({
        collection: 'forum-posts',
        where: {
          and: [
            { isWikiCandidate: { equals: true } },
            { deletedAt: { exists: false } },
          ],
        },
        sort: '-createdAt',
        limit: PAGE_SIZE,
        page,
      })
      wikiCandidates = result.docs as unknown as ForumPost[]
      wikiTotal = result.totalDocs
      wikiPages = Math.max(1, Math.ceil(wikiTotal / PAGE_SIZE))
    } catch {
      wikiCandidates = []
    }
  } else {
    // Reports tab
    try {
      const skip = (page - 1) * PAGE_SIZE
      const [rows, count] = await Promise.all([
        prisma.forumReport.findMany({
          where: { status: reportStatus },
          orderBy: { createdAt: 'desc' },
          skip,
          take: PAGE_SIZE,
          include: { reporter: { select: { id: true, name: true, image: true } } },
        }),
        prisma.forumReport.count({ where: { status: reportStatus } }),
      ])
      reports = rows
      reportTotal = count
      reportPages = Math.max(1, Math.ceil(count / PAGE_SIZE))
    } catch {
      reports = []
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalDocs / PAGE_SIZE))

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Shield size={22} className="text-amber-500" />
        <div className="flex-1">
          <h1 className="font-serif text-2xl text-stone-100">Moderar Fórum</h1>
          <p className="text-sm text-stone-500">Gerencie tópicos, denúncias e candidatos à Wiki</p>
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
          className={`px-4 py-2 text-sm font-medium flex items-center gap-1.5 transition-colors ${
            tab === 'topicos'
              ? 'text-amber-400 border-b-2 border-amber-500'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <MessageSquare size={13} />
          Tópicos
        </Link>
        <Link
          href="/painel/forum?aba=denuncias"
          className={`px-4 py-2 text-sm font-medium flex items-center gap-1.5 transition-colors ${
            tab === 'denuncias'
              ? 'text-amber-400 border-b-2 border-amber-500'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Flag size={13} />
          Denúncias
          {pendingReportsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-blood-900/40 border border-blood-700/30 text-blood-400 text-[10px] font-normal">
              {pendingReportsCount}
            </span>
          )}
        </Link>
        <Link
          href="/painel/forum?aba=wiki"
          className={`px-4 py-2 text-sm font-medium flex items-center gap-1.5 transition-colors ${
            tab === 'wiki'
              ? 'text-amber-400 border-b-2 border-amber-500'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <BookOpen size={13} />
          Wiki
          {wikiCandidatesCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-jungle-900/40 border border-jungle-700/30 text-jungle-400 text-[10px] font-normal">
              {wikiCandidatesCount}
            </span>
          )}
        </Link>
      </div>

      {tab === 'topicos' ? (
        <>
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
                      {post.isWikiCandidate && (
                        <span title="Candidato à Wiki" className="text-jungle-400 shrink-0">
                          <BookOpen size={10} />
                        </span>
                      )}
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
                    isWikiCandidate={post.isWikiCandidate ?? false}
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
                  <Link href={`/painel/forum?pagina=${page - 1}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors">
                    Anterior
                  </Link>
                )}
                {page < totalPages && (
                  <Link href={`/painel/forum?pagina=${page + 1}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors">
                    Próxima
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      ) : tab === 'wiki' ? (
        /* Wiki Candidates tab */
        <>
          <div className="mb-4 flex items-center gap-3">
            <p className="text-xs text-stone-500">
              Tópicos marcados como candidatos à Evrimapedia. Revise e aceite para criar um rascunho de artigo Wiki no CMS.
            </p>
          </div>
          <div className="mb-4 text-xs text-stone-600">
            {wikiTotal} {wikiTotal === 1 ? 'candidato' : 'candidatos'} · Página {page} de {wikiPages}
          </div>

          {wikiCandidates.length === 0 ? (
            <div className="card p-8 text-center text-sm text-stone-600">
              Nenhum candidato à Wiki no momento. ✅
            </div>
          ) : (
            <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
              {wikiCandidates.map((post, idx) => (
                <div
                  key={String(post.id)}
                  className={`flex items-start gap-4 px-5 py-4 ${
                    idx !== wikiCandidates.length - 1 ? 'border-b border-jungle-900/40' : ''
                  }`}
                >
                  <BookOpen size={14} className="text-jungle-400 shrink-0 mt-1" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link
                        href={`/forum/${post.slug}`}
                        className="text-sm font-medium text-stone-300 hover:text-amber-300 transition-colors flex items-center gap-1"
                        target="_blank"
                      >
                        {post.title}
                        <ExternalLink size={10} />
                      </Link>
                    </div>
                    <div className="text-[10px] text-stone-600 mb-2">
                      {CATEGORY_LABELS[post.category] ?? post.category}
                      {' · '}
                      {post.authorName ?? 'Anônimo'}
                      {' · '}
                      {new Date(post.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit', month: 'short', year: '2-digit',
                      })}
                      {post.wikiArticleSlug && (
                        <> · <span className="text-jungle-500">→ /wiki/{post.wikiArticleSlug}</span></>
                      )}
                    </div>
                    <WikiCandidateActions
                      postSlug={post.slug}
                      wikiArticleSlug={post.wikiArticleSlug ?? null}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {wikiPages > 1 && (
            <div className="flex items-center justify-between mt-4 text-xs text-stone-500">
              <span>Página {page} de {wikiPages}</span>
              <div className="flex items-center gap-2">
                {page > 1 && (
                  <Link href={`/painel/forum?aba=wiki&pagina=${page - 1}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors">
                    Anterior
                  </Link>
                )}
                {page < wikiPages && (
                  <Link href={`/painel/forum?aba=wiki&pagina=${page + 1}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors">
                    Próxima
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Reports tab */
        <>
          {/* Status filter */}
          <div className="flex items-center gap-1.5 mb-4">
            {VALID_REPORT_STATUSES.map((s) => (
              <Link
                key={s}
                href={`/painel/forum?aba=denuncias&status=${s}`}
                className={`px-3 py-1.5 rounded-lg border text-[10px] transition-colors ${
                  reportStatus === s
                    ? 'border-amber-700/50 bg-amber-900/30 text-amber-300 font-medium'
                    : 'border-stone-800/50 bg-stone-900/20 text-stone-500 hover:text-stone-300 hover:border-stone-700/60'
                }`}
              >
                {STATUS_LABELS[s]}
              </Link>
            ))}
          </div>

          <div className="mb-4 text-xs text-stone-600">
            {reportTotal} denúncia{reportTotal !== 1 ? 's' : ''} {STATUS_LABELS[reportStatus].toLowerCase()}
            {reportTotal !== 1 ? 's' : ''}
          </div>

          {reports.length === 0 ? (
            <div className="card p-8 text-center text-sm text-stone-600">
              {reportStatus === 'PENDING'
                ? 'Nenhuma denúncia pendente. ✅'
                : `Nenhuma denúncia ${STATUS_LABELS[reportStatus].toLowerCase()}.`}
            </div>
          ) : (
            <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
              {reports.map((report, idx) => (
                <div
                  key={report.id}
                  className={`px-5 py-4 ${idx !== reports.length - 1 ? 'border-b border-jungle-900/40' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <Flag size={13} className="text-blood-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Link
                          href={`/forum/${report.postSlug}`}
                          target="_blank"
                          className="text-sm font-medium text-stone-300 hover:text-amber-300 transition-colors flex items-center gap-1"
                        >
                          {report.replyId ? `Comentário em /${report.postSlug}` : `Tópico /${report.postSlug}`}
                          <ExternalLink size={10} />
                        </Link>
                        <span className={`text-[10px] font-medium ${STATUS_COLORS[report.status]}`}>
                          {STATUS_LABELS[report.status] ?? report.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 mb-1.5">{report.reason}</p>
                      <div className="text-[10px] text-stone-600">
                        Reportado por {report.reporter?.name ?? 'Anônimo'}
                        {' · '}
                        {new Date(report.createdAt).toLocaleDateString('pt-BR', {
                          day: '2-digit', month: 'short', year: '2-digit',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <ReportActionButtons reportId={report.id} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {reportPages > 1 && (
            <div className="flex items-center justify-between mt-4 text-xs text-stone-500">
              <span>Página {page} de {reportPages}</span>
              <div className="flex items-center gap-2">
                {page > 1 && (
                  <Link href={`/painel/forum?aba=denuncias&status=${reportStatus}&pagina=${page - 1}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors">
                    Anterior
                  </Link>
                )}
                {page < reportPages && (
                  <Link href={`/painel/forum?aba=denuncias&status=${reportStatus}&pagina=${page + 1}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-800/50 hover:border-jungle-700/60 hover:text-stone-300 transition-colors">
                    Próxima
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
