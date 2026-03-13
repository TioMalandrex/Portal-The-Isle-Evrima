'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'

export function PainelActions({ id }: { id: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)

  async function handleApprove() {
    setLoading('approve')
    try {
      await fetch(`/api/noticias/${id}/approve`, { method: 'POST' })
      router.refresh()
    } finally {
      setLoading(null)
    }
  }

  async function handleReject() {
    setLoading('reject')
    try {
      await fetch(`/api/noticias/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      router.refresh()
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={handleApprove}
        disabled={loading !== null}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-jungle-700/40 bg-jungle-900/30 text-xs text-jungle-300 hover:bg-jungle-800/40 transition-colors disabled:opacity-50"
      >
        <CheckCircle size={12} />
        {loading === 'approve' ? '...' : 'Aprovar'}
      </button>
      <button
        onClick={handleReject}
        disabled={loading !== null}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blood-800/40 bg-blood-900/20 text-xs text-blood-400 hover:bg-blood-800/30 transition-colors disabled:opacity-50"
      >
        <XCircle size={12} />
        {loading === 'reject' ? '...' : 'Rejeitar'}
      </button>
      <Link
        href={`/admin/collections/news/${id}`}
        className="px-3 py-1.5 rounded-lg border border-jungle-900/40 text-xs text-stone-500 hover:text-stone-300 hover:border-jungle-800/60 transition-colors"
      >
        Ver
      </Link>
    </div>
  )
}
