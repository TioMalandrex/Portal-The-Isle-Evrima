'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, X, Loader2, ExternalLink } from 'lucide-react'

interface WikiCandidateActionsProps {
  postSlug: string
  wikiArticleSlug?: string | null
}

export function WikiCandidateActions({ postSlug, wikiArticleSlug }: WikiCandidateActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<'accept' | 'dismiss' | null>(null)
  const [error, setError] = useState('')

  async function handleAccept() {
    setLoading('accept')
    setError('')
    try {
      const res = await fetch(`/api/admin/forum/wiki/${postSlug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wikiSlug: wikiArticleSlug ?? '' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erro ao aceitar candidato')
      // Redirect to Payload admin to complete the wiki article
      window.open(`/admin/collections/wiki-articles/${data.wikiId}`, '_blank')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(null)
    }
  }

  async function handleDismiss() {
    setLoading('dismiss')
    setError('')
    try {
      const res = await fetch(`/api/admin/forum/wiki/${postSlug}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erro ao dispensar candidato')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleAccept}
          disabled={loading !== null}
          title="Aceitar como artigo da Wiki (cria rascunho)"
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-jungle-700/40 bg-jungle-900/20 text-jungle-400 text-[10px] hover:bg-jungle-800/30 transition-colors disabled:opacity-50"
        >
          {loading === 'accept' ? (
            <Loader2 size={9} className="animate-spin" />
          ) : (
            <BookOpen size={9} />
          )}
          Aceitar
        </button>

        {wikiArticleSlug && (
          <a
            href={`/admin/collections/wiki-articles`}
            target="_blank"
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-stone-700/40 bg-stone-900/20 text-stone-400 text-[10px] hover:bg-stone-800/30 hover:text-stone-300 transition-colors"
            title={`Ver artigo /wiki/${wikiArticleSlug}`}
          >
            <ExternalLink size={9} />
            /wiki/{wikiArticleSlug}
          </a>
        )}

        <button
          onClick={handleDismiss}
          disabled={loading !== null}
          title="Dispensar candidato wiki"
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-blood-700/40 bg-blood-900/20 text-blood-400 text-[10px] hover:bg-blood-800/30 transition-colors disabled:opacity-50"
        >
          {loading === 'dismiss' ? (
            <Loader2 size={9} className="animate-spin" />
          ) : (
            <X size={9} />
          )}
          Dispensar
        </button>
      </div>

      {error && (
        <p className="text-[10px] text-red-400 ml-0.5">{error}</p>
      )}
    </div>
  )
}
