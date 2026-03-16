'use client'

import React, { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Image from 'next/image'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { MessageSquare, Send, Trash2, Loader2, Pencil, X, Flag, Check } from 'lucide-react'
import MarkdownEditor from '@/components/forum/MarkdownEditor'

import { ReputationBadge } from '@/components/forum/ReputationBadge'
import { useSoundFeedback } from '@/hooks/useSoundFeedback'

export type Reply = {
  id: string | number
  postId: string
  content: string
  authorId: string
  authorName?: string
  authorAvatar?: string
  authorReputationBadge?: string | null
  createdAt: string
  editedAt?: string | null
  deletedAt?: string | null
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
  const { play: playSound } = useSoundFeedback()

  const userId = session?.user?.id ?? ''
  const userRole = session?.user?.role ?? 'USER'
  const canModerate = ['MODERATOR', 'ADMIN'].includes(userRole)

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
      playSound('reply')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteReply(replyId: string | number) {
    try {
      const res = await fetch(`/api/forum/${slug}/replies/${replyId}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao apagar comentário')
      }
      setReplies((prev) => prev.filter((r) => String(r.id) !== String(replyId)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    }
  }

  async function handleEditReply(replyId: string | number, newContent: string) {
    const res = await fetch(`/api/forum/${slug}/replies/${replyId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newContent }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Erro ao editar comentário')
    setReplies((prev) =>
      prev.map((r) =>
        String(r.id) === String(replyId)
          ? { ...r, content: newContent, editedAt: new Date().toISOString() }
          : r,
      ),
    )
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
            <ReplyCard
              key={String(reply.id)}
              reply={reply}
              slug={slug}
              currentUserId={userId}
              canModerate={canModerate}
              isAuthenticated={status === 'authenticated'}
              onDelete={handleDeleteReply}
              onEdit={handleEditReply}
            />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-blood-900/30 border border-blood-700/40 text-xs text-blood-400">
          {error}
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
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-jungle-900 border border-jungle-800/50 flex items-center justify-center text-xs text-jungle-300 font-bold shrink-0 uppercase mt-1">
                {(session.user?.name ?? '?').charAt(0)}
              </div>
              <div className="flex-1">
                <MarkdownEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Escreva sua resposta... Suporta **Markdown**"
                  rows={4}
                  maxLength={2000}
                />
              </div>
            </div>
            <div className="flex items-center justify-end pl-11">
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

function ReplyCard({
  reply,
  slug,
  currentUserId,
  canModerate,
  isAuthenticated,
  onDelete,
  onEdit,
}: {
  reply: Reply
  slug: string
  currentUserId: string
  canModerate: boolean
  isAuthenticated: boolean
  onDelete: (id: string | number) => void
  onEdit: (id: string | number, content: string) => Promise<void>
}) {
  const [deleting, setDeleting] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(reply.content)
  const [saving, setSaving] = useState(false)
  const [editError, setEditError] = useState('')
  const [reporting, setReporting] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportSubmitting, setReportSubmitting] = useState(false)
  const [reportSuccess, setReportSuccess] = useState(false)

  const createdAt = new Date(reply.createdAt)
  const minutesSinceCreation = (Date.now() - createdAt.getTime()) / 1000 / 60
  const canEdit = canModerate || (currentUserId === reply.authorId && minutesSinceCreation <= 30)
  const canDelete = canModerate
  const canReport = isAuthenticated && currentUserId !== reply.authorId

  const date = createdAt.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  async function handleDelete() {
    setDeleting(true)
    await onDelete(reply.id)
    setDeleting(false)
  }

  async function handleSaveEdit() {
    if (!editContent.trim()) return
    setSaving(true)
    setEditError('')
    try {
      await onEdit(reply.id, editContent)
      setEditing(false)
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Erro ao salvar edição')
    } finally {
      setSaving(false)
    }
  }

  async function handleReport() {
    if (!reportReason.trim()) return
    setReportSubmitting(true)
    try {
      const res = await fetch(`/api/forum/${slug}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reportReason, replyId: String(reply.id) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erro ao enviar denúncia')
      setReportSuccess(true)
      setReporting(false)
      setReportReason('')
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Erro ao enviar denúncia')
    } finally {
      setReportSubmitting(false)
    }
  }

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
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="text-xs font-medium text-stone-300">{reply.authorName ?? 'Anônimo'}</span>
          {reply.authorReputationBadge && (
            <ReputationBadge badge={reply.authorReputationBadge} compact />
          )}
          <span className="text-[10px] text-stone-600">{date}</span>
          {reply.editedAt && (
            <span className="text-[10px] text-stone-700 italic">(editado)</span>
          )}

          <div className="ml-auto flex items-center gap-1">
            {/* Edit */}
            {canEdit && !editing && (
              <button
                onClick={() => { setEditing(true); setEditContent(reply.content) }}
                className="flex items-center gap-1 px-2 py-1 rounded-lg border border-stone-800/40 bg-stone-900/20 text-stone-500 text-[10px] hover:bg-stone-800/30 hover:text-stone-300 transition-colors"
                title="Editar comentário"
              >
                <Pencil size={9} /> Editar
              </button>
            )}

            {/* Report */}
            {canReport && !reportSuccess && (
              <button
                onClick={() => setReporting((v) => !v)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg border border-stone-800/40 bg-stone-900/20 text-stone-500 text-[10px] hover:bg-amber-900/20 hover:text-amber-400 hover:border-amber-800/40 transition-colors"
                title="Denunciar comentário"
              >
                <Flag size={9} /> Denunciar
              </button>
            )}
            {reportSuccess && (
              <span className="flex items-center gap-1 px-2 py-1 text-[10px] text-jungle-400">
                <Check size={9} /> Denúncia enviada
              </span>
            )}

            {/* Delete */}
            {canDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1 px-2 py-1 rounded-lg border border-blood-800/40 bg-blood-900/20 text-blood-400 text-[10px] hover:bg-blood-800/30 transition-colors disabled:opacity-50"
                title="Apagar comentário"
              >
                {deleting ? <Loader2 size={9} className="animate-spin" /> : <Trash2 size={9} />}
                Apagar
              </button>
            )}
          </div>
        </div>

        {/* Inline edit form */}
        {editing ? (
          <div className="space-y-2 mt-1">
            <MarkdownEditor
              value={editContent}
              onChange={setEditContent}
              rows={4}
              maxLength={2000}
            />
            {editError && <p className="text-[10px] text-blood-400">{editError}</p>}
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => { setEditing(false); setEditError('') }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-700/40 bg-stone-900/20 text-stone-400 text-[10px] hover:text-stone-200 transition-colors"
              >
                <X size={9} /> Cancelar
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving || !editContent.trim()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-jungle-700/40 bg-jungle-900/20 text-jungle-300 text-[10px] hover:bg-jungle-800/30 transition-colors disabled:opacity-50"
              >
                {saving ? <Loader2 size={9} className="animate-spin" /> : <Check size={9} />}
                Salvar
              </button>
            </div>
          </div>
        ) : (
          <div className="isle-prose text-sm">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{reply.content}</ReactMarkdown>
          </div>
        )}

        {/* Report form */}
        {reporting && (
          <div className="mt-2 space-y-2 p-3 rounded-lg border border-amber-900/30 bg-amber-900/10">
            <p className="text-[10px] text-amber-400 font-medium">Denunciar este comentário</p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Descreva o motivo da denúncia..."
              rows={2}
              maxLength={500}
              className="w-full px-2.5 py-1.5 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-xs placeholder-stone-700 focus:outline-none focus:border-amber-600/60 resize-none"
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => { setReporting(false); setReportReason('') }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-700/40 bg-stone-900/20 text-stone-400 text-[10px] hover:text-stone-200 transition-colors"
              >
                <X size={9} /> Cancelar
              </button>
              <button
                onClick={handleReport}
                disabled={reportSubmitting || !reportReason.trim()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-700/40 bg-amber-900/20 text-amber-300 text-[10px] hover:bg-amber-800/30 transition-colors disabled:opacity-50"
              >
                {reportSubmitting ? <Loader2 size={9} className="animate-spin" /> : <Flag size={9} />}
                Enviar Denúncia
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

