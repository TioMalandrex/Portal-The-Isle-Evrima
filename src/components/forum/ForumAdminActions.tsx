'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, Unlock, Pin, PinOff, Trash2, Loader2, FolderInput, BookOpen } from 'lucide-react'

const CATEGORIES = [
  { value: 'geral',        label: '💬 Geral' },
  { value: 'guias',        label: '📖 Guias' },
  { value: 'bugs',         label: '🐛 Bugs' },
  { value: 'clans',        label: '🦕 Clãs' },
  { value: 'apresentacao', label: '👋 Apresentações' },
]

interface ForumAdminActionsProps {
  slug: string
  isLocked: boolean
  isPinned: boolean
  category: string
  authorId: string
  isWikiCandidate?: boolean
}

export function ForumAdminActions({
  slug,
  isLocked,
  isPinned,
  category,
  isWikiCandidate: initialWikiCandidate = false,
}: ForumAdminActionsProps) {
  const router = useRouter()
  const [locked, setLocked] = useState(isLocked)
  const [pinned, setPinned] = useState(isPinned)
  const [currentCategory, setCurrentCategory] = useState(category)
  const [wikiCandidate, setWikiCandidate] = useState(initialWikiCandidate)
  const [loading, setLoading] = useState<string | null>(null)
  const [showMove, setShowMove] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  async function callAction(action: string, extra?: Record<string, unknown>) {
    setLoading(action)
    try {
      const res = await fetch(`/api/forum/${slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      if (res.ok) router.refresh()
    } finally {
      setLoading(null)
    }
  }

  async function handleDelete() {
    if (!confirmingDelete) {
      setConfirmingDelete(true)
      return
    }
    setConfirmingDelete(false)
    setLoading('delete')
    try {
      const res = await fetch(`/api/forum/${slug}`, { method: 'DELETE' })
      if (res.ok) router.refresh()
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {/* Lock / Unlock */}
      <button
        onClick={async () => {
          const action = locked ? 'unlock' : 'lock'
          await callAction(action)
          setLocked((v) => !v)
        }}
        disabled={loading !== null}
        title={locked ? 'Abrir tópico' : 'Fechar tópico'}
        className={`p-1.5 rounded-lg border text-[10px] transition-colors disabled:opacity-50 ${
          locked
            ? 'border-jungle-700/40 bg-jungle-900/30 text-jungle-300 hover:bg-jungle-800/40'
            : 'border-stone-800/50 bg-stone-900/20 text-stone-500 hover:text-stone-300 hover:border-stone-700/60'
        }`}
      >
        {loading === 'lock' || loading === 'unlock' ? (
          <Loader2 size={11} className="animate-spin" />
        ) : locked ? (
          <Unlock size={11} />
        ) : (
          <Lock size={11} />
        )}
      </button>

      {/* Pin / Unpin */}
      <button
        onClick={async () => {
          const action = pinned ? 'unpin' : 'pin'
          await callAction(action)
          setPinned((v) => !v)
        }}
        disabled={loading !== null}
        title={pinned ? 'Desafixar' : 'Fixar tópico'}
        className={`p-1.5 rounded-lg border text-[10px] transition-colors disabled:opacity-50 ${
          pinned
            ? 'border-amber-700/40 bg-amber-900/20 text-amber-300 hover:bg-amber-800/30'
            : 'border-stone-800/50 bg-stone-900/20 text-stone-500 hover:text-stone-300 hover:border-stone-700/60'
        }`}
      >
        {loading === 'pin' || loading === 'unpin' ? (
          <Loader2 size={11} className="animate-spin" />
        ) : pinned ? (
          <PinOff size={11} />
        ) : (
          <Pin size={11} />
        )}
      </button>

      {/* Move Category */}
      <div className="relative">
        <button
          onClick={() => setShowMove((o) => !o)}
          disabled={loading !== null}
          title={`Mover — ${CATEGORIES.find((c) => c.value === currentCategory)?.label ?? currentCategory}`}
          className="p-1.5 rounded-lg border border-stone-800/50 bg-stone-900/20 text-stone-500 hover:text-stone-300 hover:border-stone-700/60 transition-colors disabled:opacity-50"
        >
          {loading === 'move' ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <FolderInput size={11} />
          )}
        </button>
        {showMove && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowMove(false)} />
            <div className="absolute right-0 top-full mt-1 w-44 rounded-xl border border-jungle-800/60 bg-void-900 shadow-soft-lg z-20 overflow-hidden">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={async () => {
                    setShowMove(false)
                    await callAction('move', { category: cat.value })
                    setCurrentCategory(cat.value)
                  }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-jungle-900/30 transition-colors ${
                    cat.value === currentCategory ? 'text-jungle-300 font-semibold' : 'text-stone-400'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Wiki Candidate toggle */}
      <button
        onClick={async () => {
          await callAction('suggest-wiki', { isWikiCandidate: !wikiCandidate })
          setWikiCandidate((v) => !v)
        }}
        disabled={loading !== null}
        title={wikiCandidate ? 'Remover candidatura Wiki' : 'Marcar como candidato Wiki'}
        className={`p-1.5 rounded-lg border text-[10px] transition-colors disabled:opacity-50 ${
          wikiCandidate
            ? 'border-jungle-700/40 bg-jungle-900/30 text-jungle-300 hover:bg-jungle-800/40'
            : 'border-stone-800/50 bg-stone-900/20 text-stone-500 hover:text-stone-300 hover:border-stone-700/60'
        }`}
      >
        {loading === 'suggest-wiki' ? (
          <Loader2 size={11} className="animate-spin" />
        ) : (
          <BookOpen size={11} />
        )}
      </button>

      {/* Delete */}
      <button
        onClick={handleDelete}
        onBlur={() => setConfirmingDelete(false)}
        disabled={loading !== null}
        title={confirmingDelete ? 'Clique novamente para confirmar exclusão' : 'Apagar tópico'}
        className={`p-1.5 rounded-lg border transition-colors disabled:opacity-50 ${
          confirmingDelete
            ? 'border-blood-500/60 bg-blood-700/40 text-blood-200 animate-pulse'
            : 'border-blood-800/40 bg-blood-900/20 text-blood-400 hover:bg-blood-800/30'
        }`}
      >
        {loading === 'delete' ? (
          <Loader2 size={11} className="animate-spin" />
        ) : (
          <Trash2 size={11} />
        )}
      </button>
    </div>
  )
}
