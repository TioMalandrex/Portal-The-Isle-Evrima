'use client'

import React, { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Lock, Unlock, Pin, PinOff, FolderInput, Trash2, Loader2, AlertTriangle, X, ShieldAlert, BookOpen } from 'lucide-react'

const CATEGORIES = [
  { value: 'geral',        label: '💬 Discussão Geral' },
  { value: 'guias',        label: '📖 Dicas & Guias' },
  { value: 'bugs',         label: '🐛 Bugs & Problemas' },
  { value: 'clans',        label: '🦕 Clãs & Grupos' },
  { value: 'apresentacao', label: '👋 Apresentações' },
]

const BAN_DURATIONS = [
  { label: '3 dias',  days: 3 },
  { label: '7 dias',  days: 7 },
  { label: '30 dias', days: 30 },
  { label: '60 dias', days: 60 },
  { label: '90 dias', days: 90 },
  { label: 'Permanente', days: 0 },
]

interface ForumAdminBarProps {
  slug: string
  isLocked: boolean
  isPinned: boolean
  category: string
  authorId: string
  isWikiCandidate?: boolean
}

export default function ForumAdminBar({
  slug,
  isLocked,
  isPinned,
  category,
  authorId,
  isWikiCandidate: initialWikiCandidate = false,
}: ForumAdminBarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [locked, setLocked] = useState(isLocked)
  const [pinned, setPinned] = useState(isPinned)
  const [currentCategory, setCurrentCategory] = useState(category)
  const [wikiCandidate, setWikiCandidate] = useState(initialWikiCandidate)
  const [showMoveDropdown, setShowMoveDropdown] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showBanModal, setShowBanModal] = useState(false)
  const [banDays, setBanDays] = useState(7)
  const [banReason, setBanReason] = useState('')
  const [deleteReason, setDeleteReason] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const role = session?.user?.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) return null

  const isAnyLoading = actionLoading !== null

  async function callTopicAction(action: string, extra?: Record<string, unknown>) {
    setActionLoading(action)
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`/api/forum/${slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao executar ação')
      }
      startTransition(() => router.refresh())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setActionLoading(null)
    }
  }

  async function handleLock() {
    const action = locked ? 'unlock' : 'lock'
    await callTopicAction(action)
    setLocked((v) => !v)
  }

  async function handlePin() {
    const action = pinned ? 'unpin' : 'pin'
    await callTopicAction(action)
    setPinned((v) => !v)
  }

  async function handleMove(newCategory: string) {
    setShowMoveDropdown(false)
    await callTopicAction('move', { category: newCategory })
    setCurrentCategory(newCategory)
  }

  async function handleDeleteTopic() {
    setShowDeleteConfirm(false)
    setActionLoading('delete')
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`/api/forum/${slug}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: deleteReason.trim() || undefined }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao apagar tópico')
      }
      router.push('/forum')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setActionLoading(null)
    }
  }

  async function handleBanAuthor() {
    setShowBanModal(false)
    setActionLoading('ban')
    setError('')
    setSuccess('')
    try {
      if (banDays === 0) {
        // Permanent ban
        const res = await fetch(`/api/admin/users/${authorId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ forumBanned: true }),
        })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error ?? 'Erro ao banir usuário do fórum')
        }
        setSuccess('Usuário banido permanentemente do fórum.')
      } else {
        // Temporary ban
        const until = new Date(Date.now() + banDays * 24 * 60 * 60 * 1000).toISOString()
        const res = await fetch(`/api/admin/users/${authorId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bannedUntil: until, reason: banReason.trim() || undefined }),
        })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error ?? 'Erro ao suspender usuário do fórum')
        }
        setSuccess(`Usuário suspenso por ${banDays} dias.`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setActionLoading(null)
      setBanReason('')
    }
  }

  async function handleWikiToggle() {
    const newValue = !wikiCandidate
    await callTopicAction('suggest-wiki', { isWikiCandidate: newValue })
    setWikiCandidate(newValue)
    if (newValue) setSuccess('Tópico marcado como candidato à Wiki.')
    else setSuccess('Candidatura Wiki removida.')
  }

  const currentCat = CATEGORIES.find((c) => c.value === currentCategory)

  return (
    <div className="mt-4 mb-6 rounded-xl border border-amber-800/30 bg-amber-900/10 px-4 py-3">
      <div className="flex items-center flex-wrap gap-2">
        <span className="text-[10px] text-amber-500 font-semibold uppercase tracking-widest mr-1">
          Moderação
        </span>

        {/* Lock / Unlock */}
        <button
          onClick={handleLock}
          disabled={isAnyLoading}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-50 ${
            locked
              ? 'border-jungle-700/40 bg-jungle-900/30 text-jungle-300 hover:bg-jungle-800/40'
              : 'border-blood-700/40 bg-blood-900/20 text-blood-300 hover:bg-blood-800/30'
          }`}
        >
          {actionLoading === 'lock' || actionLoading === 'unlock' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : locked ? (
            <Unlock size={11} />
          ) : (
            <Lock size={11} />
          )}
          {locked ? 'Abrir Tópico' : 'Fechar Tópico'}
        </button>

        {/* Pin / Unpin */}
        <button
          onClick={handlePin}
          disabled={isAnyLoading}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-50 ${
            pinned
              ? 'border-jungle-700/40 bg-jungle-900/30 text-jungle-300 hover:bg-jungle-800/40'
              : 'border-amber-700/40 bg-amber-900/20 text-amber-300 hover:bg-amber-800/30'
          }`}
        >
          {actionLoading === 'pin' || actionLoading === 'unpin' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : pinned ? (
            <PinOff size={11} />
          ) : (
            <Pin size={11} />
          )}
          {pinned ? 'Desafixar' : 'Fixar Tópico'}
        </button>

        {/* Move Category */}
        <div className="relative">
          <button
            onClick={() => setShowMoveDropdown((o) => !o)}
            disabled={isAnyLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-700/40 bg-stone-900/20 text-stone-300 text-xs font-medium hover:bg-stone-800/30 transition-colors disabled:opacity-50"
          >
            {actionLoading === 'move' ? (
              <Loader2 size={11} className="animate-spin" />
            ) : (
              <FolderInput size={11} />
            )}
            Mover — {currentCat?.label ?? currentCategory}
          </button>

          {showMoveDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMoveDropdown(false)} />
              <div className="absolute left-0 top-full mt-1 w-52 rounded-xl border border-jungle-800/60 bg-void-900 shadow-soft-lg z-20 overflow-hidden">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => handleMove(cat.value)}
                    className={`w-full text-left px-3 py-2.5 text-xs hover:bg-jungle-900/30 transition-colors ${
                      cat.value === currentCategory
                        ? 'text-jungle-300 font-semibold'
                        : 'text-stone-400'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Suspend/Ban author from forum */}
        <button
          onClick={() => setShowBanModal(true)}
          disabled={isAnyLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-700/40 bg-amber-900/20 text-amber-400 text-xs font-medium hover:bg-amber-800/30 transition-colors disabled:opacity-50"
        >
          {actionLoading === 'ban' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <ShieldAlert size={11} />
          )}
          Suspender do Fórum
        </button>

        {/* Wiki Candidate toggle */}
        <button
          onClick={handleWikiToggle}
          disabled={isAnyLoading}
          title={wikiCandidate ? 'Remover candidatura Wiki' : 'Marcar como candidato à Wiki'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-50 ${
            wikiCandidate
              ? 'border-jungle-700/40 bg-jungle-900/30 text-jungle-300 hover:bg-jungle-800/40'
              : 'border-stone-700/40 bg-stone-900/20 text-stone-400 hover:text-stone-200 hover:bg-stone-800/30'
          }`}
        >
          {actionLoading === 'suggest-wiki' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <BookOpen size={11} />
          )}
          {wikiCandidate ? 'Candidato Wiki ✓' : 'Sugerir para Wiki'}
        </button>

        {/* Delete Topic */}
        <button
          onClick={() => setShowDeleteConfirm(true)}
          disabled={isAnyLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blood-700/40 bg-blood-900/20 text-blood-400 text-xs font-medium hover:bg-blood-800/30 transition-colors disabled:opacity-50 ml-auto"
        >
          {actionLoading === 'delete' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <Trash2 size={11} />
          )}
          Apagar Tópico
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-2 px-3 py-2 rounded-lg bg-blood-900/30 border border-blood-700/40 text-xs text-blood-400 flex items-center justify-between">
          {error}
          <button onClick={() => setError('')} className="ml-2 shrink-0">
            <X size={11} />
          </button>
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="mt-2 px-3 py-2 rounded-lg bg-jungle-900/30 border border-jungle-700/40 text-xs text-jungle-400 flex items-center justify-between">
          {success}
          <button onClick={() => setSuccess('')} className="ml-2 shrink-0">
            <X size={11} />
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="rounded-2xl border border-jungle-800/60 bg-void-900 shadow-soft-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle size={20} className="text-blood-400 shrink-0" />
              <h2 className="font-serif text-lg text-stone-100">Apagar Tópico?</h2>
            </div>
            <p className="text-sm text-stone-400 mb-3">
              O tópico e todas as suas respostas serão marcados como removidos (soft delete).
            </p>
            <textarea
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Motivo da remoção (opcional)..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60 resize-none mb-4"
            />
            <div className="flex items-center gap-3 justify-end">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn-ghost text-sm">
                Cancelar
              </button>
              <button
                onClick={handleDeleteTopic}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blood-700/30 border border-blood-600/40 text-blood-300 text-sm font-medium hover:bg-blood-700/50 transition-colors"
              >
                <Trash2 size={13} /> Apagar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ban/Suspend Author Modal */}
      {showBanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="rounded-2xl border border-jungle-800/60 bg-void-900 shadow-soft-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <ShieldAlert size={20} className="text-amber-400 shrink-0" />
              <h2 className="font-serif text-lg text-stone-100">Suspender Autor do Fórum</h2>
            </div>
            <p className="text-sm text-stone-400 mb-4">
              Escolha a duração da suspensão. O usuário ficará impedido de criar tópicos e responder.
            </p>
            <div className="mb-3">
              <label className="block text-xs text-stone-500 mb-1.5">Duração</label>
              <div className="flex flex-wrap gap-2">
                {BAN_DURATIONS.map((d) => (
                  <button
                    key={d.days}
                    onClick={() => setBanDays(d.days)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      banDays === d.days
                        ? 'border-amber-500/60 bg-amber-900/40 text-amber-300'
                        : 'border-stone-700/40 bg-stone-900/20 text-stone-400 hover:text-stone-300'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-xs text-stone-500 mb-1.5">Motivo (opcional)</label>
              <input
                type="text"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Ex: Comportamento tóxico..."
                maxLength={200}
                className="w-full px-3 py-2 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60"
              />
            </div>
            <div className="flex items-center gap-3 justify-end">
              <button onClick={() => setShowBanModal(false)} className="btn-ghost text-sm">
                Cancelar
              </button>
              <button
                onClick={handleBanAuthor}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-700/30 border border-amber-600/40 text-amber-300 text-sm font-medium hover:bg-amber-700/50 transition-colors"
              >
                <ShieldAlert size={13} />
                {banDays === 0 ? 'Banir Permanentemente' : `Suspender por ${banDays} dias`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
