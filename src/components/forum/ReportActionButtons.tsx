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

  async function updateStatus(status: 'REVIEWED' | 'DISMISSED') {
    setLoading(status === 'REVIEWED' ? 'reviewed' : 'dismissed')
    try {
      const res = await fetch(`/api/admin/forum/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) router.refresh()
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        onClick={() => updateStatus('REVIEWED')}
        disabled={loading !== null}
        title="Marcar como analisada"
        className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-jungle-700/40 bg-jungle-900/20 text-jungle-400 text-[10px] hover:bg-jungle-800/30 transition-colors disabled:opacity-50"
      >
        {loading === 'reviewed' ? <Loader2 size={9} className="animate-spin" /> : <Check size={9} />}
        Analisada
      </button>
      <button
        onClick={() => updateStatus('DISMISSED')}
        disabled={loading !== null}
        title="Dispensar denúncia"
        className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-stone-700/40 bg-stone-900/20 text-stone-500 text-[10px] hover:bg-stone-800/30 hover:text-stone-300 transition-colors disabled:opacity-50"
      >
        {loading === 'dismissed' ? <Loader2 size={9} className="animate-spin" /> : <X size={9} />}
        Dispensar
      </button>
    </div>
  )
}
