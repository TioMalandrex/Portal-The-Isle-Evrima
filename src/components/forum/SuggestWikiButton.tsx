'use client'

/**
 * SuggestWikiButton
 *
 * Moderator-only button that marks a forum post as a wiki candidate
 * and optionally sets a target wiki article slug draft.
 *
 * Calls PATCH /api/forum/[slug] with { isWikiCandidate: true, wikiArticleSlug }
 */

import React, { useState } from 'react'
import { BookOpen, Check, Loader2 } from 'lucide-react'
import { WikiBookIcon } from '@/components/ui/DinoIcons'

interface SuggestWikiButtonProps {
  postSlug: string
  isWikiCandidate?: boolean
  wikiArticleSlug?: string | null
}

export function SuggestWikiButton({
  postSlug,
  isWikiCandidate: initialCandidate = false,
  wikiArticleSlug: initialWikiSlug = null,
}: SuggestWikiButtonProps) {
  const [isCandidate, setIsCandidate] = useState(initialCandidate)
  const [wikiSlug,    setWikiSlug]    = useState(initialWikiSlug ?? '')
  const [expanded,    setExpanded]    = useState(false)
  const [saving,      setSaving]      = useState(false)
  const [saved,       setSaved]       = useState(false)
  const [error,       setError]       = useState('')

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/forum/${postSlug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isWikiCandidate: true,
          wikiArticleSlug: wikiSlug.trim() || null,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao marcar candidato')
      }
      setIsCandidate(true)
      setSaved(true)
      setExpanded(false)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setSaving(false)
    }
  }

  if (isCandidate && !expanded) {
    return (
      <span
        className="wiki-candidate-banner cursor-pointer hover:opacity-80 transition-opacity"
        onClick={() => setExpanded(true)}
        title="Clique para editar o slug da wiki"
      >
        <WikiBookIcon size={13} />
        <span>Candidato à Wiki</span>
        {wikiSlug && (
          <span className="opacity-60 text-[10px]">→ /wiki/{wikiSlug}</span>
        )}
        {saved && <Check size={11} className="text-jungle-400" />}
      </span>
    )
  }

  return (
    <div className="wiki-candidate-banner flex-col items-start gap-2">
      <div className="flex items-center gap-2 w-full">
        <WikiBookIcon size={13} />
        <span className="font-medium">Sugerir para a Wiki</span>
      </div>

      <div className="flex flex-col gap-1.5 w-full">
        <label className="text-[10px] text-stone-500 uppercase tracking-wider">
          Slug do artigo (opcional)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={wikiSlug}
            onChange={(e) => setWikiSlug(e.target.value)}
            placeholder="ex: carnotaurus"
            className="flex-1 bg-void-900 border border-jungle-800/40 rounded px-2 py-1
                       text-xs text-stone-300 placeholder-stone-700
                       focus:outline-none focus:border-jungle-600/60"
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1 px-3 py-1 rounded bg-jungle-800/50
                       border border-jungle-700/40 text-xs text-jungle-200
                       hover:bg-jungle-700/50 disabled:opacity-50 transition-colors"
          >
            {saving ? (
              <Loader2 size={11} className="animate-spin" />
            ) : (
              <BookOpen size={11} />
            )}
            Salvar
          </button>
          {expanded && (
            <button
              onClick={() => setExpanded(false)}
              className="px-2 py-1 rounded border border-stone-700/40 text-xs text-stone-500
                         hover:text-stone-300 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
        {error && (
          <p className="text-[10px] text-red-400">{error}</p>
        )}
      </div>
    </div>
  )
}
