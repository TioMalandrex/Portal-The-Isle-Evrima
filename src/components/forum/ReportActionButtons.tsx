'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, Loader2 } from 'lucide-react'

interface ReportActionButtonsProps {
  reportId: string
}

export function ReportActionButtons({ reportId }: ReportActionButtonsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<'reviewed' | 'dismissed' | null>(null)
  const [pendingStatus, setPendingStatus] = useState<'REVIEWED' | 'DISMISSED' | null>(null)
  const [reviewNote, setReviewNote] = useState('')

  async function updateStatus(status: 'REVIEWED' | 'DISMISSED') {
    setLoading(status === 'REVIEWED' ? 'reviewed' : 'dismissed')
    setPendingStatus(null)
    const note = reviewNote.trim()
    setReviewNote('')
    try {
      const res = await fetch(`/api/admin/forum/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, ...(note ? { reviewNote: note } : {}) }),
      })
      if (res.ok) router.refresh()
    } finally {
      setLoading(null)
    }
  }

  function handleStatusClick(status: 'REVIEWED' | 'DISMISSED') {
    if (pendingStatus === status) {
      setPendingStatus(null)
      setReviewNote('')
    } else {
      setPendingStatus(status)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5 shrink-0">
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => handleStatusClick('REVIEWED')}
          disabled={loading !== null}
          title="Marcar como analisada"
          className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[10px] transition-colors disabled:opacity-50 ${
            pendingStatus === 'REVIEWED'
              ? 'border-jungle-500/60 bg-jungle-800/40 text-jungle-200'
              : 'border-jungle-700/40 bg-jungle-900/20 text-jungle-400 hover:bg-jungle-800/30'
          }`}
        >
          {loading === 'reviewed' ? <Loader2 size={9} className="animate-spin" /> : <Check size={9} />}
          Analisada
        </button>
        <button
          onClick={() => handleStatusClick('DISMISSED')}
          disabled={loading !== null}
          title="Dispensar denúncia"
          className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[10px] transition-colors disabled:opacity-50 ${
            pendingStatus === 'DISMISSED'
              ? 'border-stone-500/60 bg-stone-700/40 text-stone-200'
              : 'border-stone-700/40 bg-stone-900/20 text-stone-500 hover:bg-stone-800/30 hover:text-stone-300'
          }`}
        >
          {loading === 'dismissed' ? <Loader2 size={9} className="animate-spin" /> : <X size={9} />}
          Dispensar
        </button>
      </div>

      {pendingStatus && (
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Nota de moderação (opcional)"
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') updateStatus(pendingStatus) }}
            className="w-44 px-2 py-1 text-[10px] rounded-lg border border-stone-700/40 bg-stone-900/50 text-stone-300 placeholder:text-stone-600 focus:outline-none focus:border-stone-500/60"
          />
          <button
            onClick={() => updateStatus(pendingStatus)}
            className="px-2 py-1 text-[10px] rounded-lg border border-jungle-700/40 bg-jungle-900/20 text-jungle-400 hover:bg-jungle-800/30 transition-colors"
          >
            Confirmar
          </button>
        </div>
      )}
    </div>
  )
}
