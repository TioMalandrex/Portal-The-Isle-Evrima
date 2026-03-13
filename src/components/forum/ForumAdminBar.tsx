'use client'

import React, { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Lock, Unlock, Pin, PinOff, FolderInput, Trash2, Loader2, AlertTriangle, X, ShieldAlert } from 'lucide-react'

const CATEGORIES = [
  { value: 'geral',        label: '💬 Discussão Geral' },
  { value: 'guias',        label: '📖 Dicas & Guias' },
  { value: 'bugs',         label: '🐛 Bugs & Problemas' },
  { value: 'clans',        label: '🦕 Clãs & Grupos' },
  { value: 'apresentacao', label: '👋 Apresentações' },
]

interface ForumAdminBarProps {
  slug: string
  isLocked: boolean
  isPinned: boolean
  category: string
  authorId: string
}

export default function ForumAdminBar({
  slug,
  isLocked,
  isPinned,
  category,
  authorId,
}: ForumAdminBarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [locked, setLocked] = useState(isLocked)
  const [pinned, setPinned] = useState(isPinned)
  const [currentCategory, setCurrentCategory] = useState(category)
  const [showMoveDropdown, setShowMoveDropdown] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showBanConfirm, setShowBanConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  const role = session?.user?.role ?? 'USER'
  if (!['MODERATOR', 'ADMIN'].includes(role)) return null

  const isAnyLoading = actionLoading !== null

  async function callTopicAction(action: string, extra?: Record<string, unknown>) {
    setActionLoading(action)
    setError('')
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
    try {
      const res = await fetch(`/api/forum/${slug}`, { method: 'DELETE' })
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
    setShowBanConfirm(false)
    setActionLoading('ban')
    setError('')
    try {
      const res = await fetch(`/api/admin/users/${authorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forumBanned: true }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao banir usuário do fórum')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setActionLoading(null)
    }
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

        {/* Ban author from forum */}
        <button
          onClick={() => setShowBanConfirm(true)}
          disabled={isAnyLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-700/40 bg-amber-900/20 text-amber-400 text-xs font-medium hover:bg-amber-800/30 transition-colors disabled:opacity-50"
        >
          {actionLoading === 'ban' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <ShieldAlert size={11} />
          )}
          Banir do Fórum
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="rounded-2xl border border-jungle-800/60 bg-void-900 shadow-soft-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle size={20} className="text-blood-400 shrink-0" />
              <h2 className="font-serif text-lg text-stone-100">Apagar Tópico?</h2>
            </div>
            <p className="text-sm text-stone-400 mb-6">
              Esta ação é irreversível. O tópico e todas as suas respostas serão apagados permanentemente.
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-ghost text-sm"
              >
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

      {/* Ban Author Confirmation Modal */}
      {showBanConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="rounded-2xl border border-jungle-800/60 bg-void-900 shadow-soft-lg p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <ShieldAlert size={20} className="text-amber-400 shrink-0" />
              <h2 className="font-serif text-lg text-stone-100">Banir Autor do Fórum?</h2>
            </div>
            <p className="text-sm text-stone-400 mb-6">
              O autor deste tópico ficará impedido de criar novos tópicos e responder no fórum. O ban pode ser removido pela página de usuários no painel.
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setShowBanConfirm(false)}
                className="btn-ghost text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleBanAuthor}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-700/30 border border-amber-600/40 text-amber-300 text-sm font-medium hover:bg-amber-700/50 transition-colors"
              >
                <ShieldAlert size={13} /> Banir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
