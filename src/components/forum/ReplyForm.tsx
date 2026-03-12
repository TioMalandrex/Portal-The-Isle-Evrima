'use client'

import React, { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Image from 'next/image'
import { MessageSquare, Send } from 'lucide-react'

export type Reply = {
  id: string | number
  postId: string
  content: string
  authorId: string
  authorName?: string
  authorAvatar?: string
  createdAt: string
}

interface ReplyFormProps {
  slug: string
  isLocked: boolean
  initialReplies: Reply[]
}

export default function ReplyForm({ slug, isLocked, initialReplies }: ReplyFormProps) {
  const { data: session, status } = useSession()
  const [replies, setReplies] = useState<Reply[]>(initialReplies)
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch(`/api/forum/${slug}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erro ao publicar resposta')
      setReplies((prev) => [...prev, data.reply as Reply])
      setContent('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-stone-400 flex items-center gap-2 mb-4">
        <MessageSquare size={14} className="text-jungle-400" />
        Respostas
        {replies.length > 0 && (
          <span className="ml-1 text-[10px] text-stone-600 font-normal">({replies.length})</span>
        )}
      </h3>

      {/* Reply list */}
      {replies.length > 0 && (
        <div className="space-y-3 mb-6">
          {replies.map((reply) => (
            <ReplyCard key={String(reply.id)} reply={reply} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {replies.length === 0 && !isLocked && (
        <p className="text-xs text-stone-600 mb-4">Seja o primeiro a responder este tópico!</p>
      )}

      {/* Locked notice */}
      {isLocked ? (
        <div className="px-4 py-3 rounded-lg border border-blood-800/40 bg-blood-900/20 text-xs text-stone-500">
          Este tópico está fechado para novas respostas.
        </div>
      ) : status === 'unauthenticated' ? (
        <div className="card p-4 text-center">
          <p className="text-xs text-stone-500 mb-3">Entre com Discord para responder a este tópico.</p>
          <button onClick={() => signIn('discord')} className="btn-amber text-xs">
            Entrar com Discord
          </button>
        </div>
      ) : status === 'authenticated' ? (
        <div className="card p-4">
          {error && (
            <div className="mb-3 px-3 py-2 rounded bg-blood-900/30 border border-blood-700/40 text-xs text-blood-400">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-jungle-900 border border-jungle-800/50 flex items-center justify-center text-xs text-jungle-300 font-bold shrink-0 uppercase mt-1">
                {(session.user?.name ?? '?').charAt(0)}
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva sua resposta..."
                rows={3}
                maxLength={2000}
                className="flex-1 px-3 py-2 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60 transition-colors resize-none"
                required
              />
            </div>
            <div className="flex items-center justify-between pl-11">
              <span className="text-[10px] text-stone-700">{content.length}/2000</span>
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="btn-primary text-xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full border-2 border-amber-300/30 border-t-amber-400 animate-spin" />
                    Publicando...
                  </span>
                ) : (
                  <>
                    <Send size={12} /> Responder
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

function ReplyCard({ reply }: { reply: Reply }) {
  const date = new Date(reply.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
  return (
    <div className="card p-4 flex gap-3">
      {reply.authorAvatar ? (
        <Image
          src={reply.authorAvatar}
          alt={reply.authorName ?? '?'}
          width={32}
          height={32}
          className="rounded-full border border-jungle-800/50 shrink-0 self-start"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-jungle-900 border border-jungle-800/50 flex items-center justify-center text-xs text-jungle-300 font-bold shrink-0 uppercase self-start">
          {(reply.authorName ?? '?').charAt(0)}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-medium text-stone-300">{reply.authorName ?? 'Anônimo'}</span>
          <span className="text-[10px] text-stone-600">{date}</span>
        </div>
        <p className="text-sm text-stone-400 whitespace-pre-wrap break-words">{reply.content}</p>
      </div>
    </div>
  )
}
