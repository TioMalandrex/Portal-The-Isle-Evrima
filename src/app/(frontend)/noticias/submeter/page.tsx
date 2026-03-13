'use client'

import React, { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signIn } from 'next-auth/react'
import { Newspaper, ArrowLeft, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import dynamic from 'next/dynamic'

const LexicalEditor = dynamic(() => import('@/components/news/LexicalEditor'), { ssr: false })

const CATEGORIES = [
  { value: 'devblog',       label: 'DevBlog' },
  { value: 'patch-notes',   label: 'Patch Notes' },
  { value: 'community',     label: 'Notícia da Comunidade' },
  { value: 'portal-notice', label: 'Aviso do Portal' },
  { value: 'guide',         label: 'Guia' },
]

type State = 'idle' | 'loading' | 'success' | 'error'

/** Minimal Lexical JSON template shown to the user on first load */
const DEFAULT_LEXICAL = JSON.stringify({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text: 'Título da seção', version: 1, format: 0 }],
      },
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', text: 'Escreva o conteúdo aqui.', version: 1, format: 0 }],
      },
    ],
  },
})

export default function SubmeterNoticiaPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [title, setTitle]       = useState('')
  const [category, setCategory] = useState('community')
  const [summary, setSummary]   = useState('')
  const [jsonContent, setJsonContent] = useState(DEFAULT_LEXICAL)
  const [editorKey, setEditorKey] = useState(0)
  const [state, setState]       = useState<State>('idle')
  const [error, setError]       = useState('')

  const handleEditorChange = useCallback((json: string) => {
    setJsonContent(json)
  }, [])

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-jungle-700 border-t-transparent animate-spin mx-auto" />
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <span className="text-3xl mb-4 block">🔒</span>
        <h1 className="font-serif text-xl text-stone-200 mb-2">Login necessário</h1>
        <p className="text-sm text-stone-500 mb-6">Entre com Discord para submeter notícias.</p>
        <button onClick={() => signIn('discord')} className="btn-amber">Entrar com Discord</button>
      </div>
    )
  }

  if (state === 'success') {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <CheckCircle size={40} className="text-jungle-400 mx-auto mb-4" />
        <h1 className="font-serif text-xl text-stone-200 mb-2">Notícia enviada!</h1>
        <p className="text-sm text-stone-500 mb-6">
          Sua notícia foi enviada para revisão. Um moderador irá analisá-la em breve.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              setState('idle')
              setTitle('')
              setSummary('')
              setJsonContent(DEFAULT_LEXICAL)
              setEditorKey((k) => k + 1)
            }}
            className="btn-ghost text-sm"
          >
            Enviar outra
          </button>
          <Link href="/noticias" className="btn-primary text-sm">Ver notícias</Link>
        </div>
      </div>
    )
  }

  const isVerified =
    session?.user?.role === 'VERIFIED' ||
    session?.user?.role === 'ADMIN' ||
    session?.user?.role === 'MODERATOR'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!title.trim() || !summary.trim()) {
      setError('Preencha todos os campos obrigatórios.')
      return
    }

    let parsedContent: unknown
    try {
      parsedContent = JSON.parse(jsonContent)
    } catch {
      setError('Erro interno no editor. Tente novamente.')
      return
    }

    setState('loading')
    setError('')

    const slug =
      title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 60) +
      '-' +
      Date.now().toString(36)

    try {
      const res = await fetch('/api/noticias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          summary,
          slug,
          contentType: 'text',
          content: parsedContent,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao enviar notícia')
      }

      const data = await res.json()
      if (isVerified && data.slug) {
        router.push(`/noticias/${data.slug}`)
      } else {
        setState('success')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setState('error')
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <Link
        href="/noticias"
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-6"
      >
        <ArrowLeft size={14} /> Notícias
      </Link>

      <div className="card p-6 sm:p-8">
        <h1 className="font-serif text-2xl text-stone-100 mb-1 flex items-center gap-2">
          <Newspaper size={20} className="text-jungle-400" /> Submeter Notícia
        </h1>
        <p className="text-sm text-stone-500 mb-2">
          {isVerified
            ? 'Sua notícia será publicada imediatamente.'
            : 'Sua notícia será enviada para revisão antes de ser publicada.'}
        </p>

        {!isVerified && (
          <div className="mb-5 px-4 py-3 rounded-lg border border-amber-700/30 bg-amber-900/10 text-xs text-amber-400/80">
            ℹ️ Usuários verificados publicam diretamente. Entre em contato com um moderador para solicitar verificação.
          </div>
        )}

        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-blood-900/30 border border-blood-700/40 text-sm text-blood-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Categoria */}
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Categoria <span className="text-blood-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm focus:outline-none focus:border-jungle-600/60 transition-colors"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Título */}
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Título <span className="text-blood-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título da notícia"
              maxLength={120}
              className="w-full px-4 py-2.5 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60 transition-colors"
              required
            />
          </div>

          {/* Resumo */}
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Resumo <span className="text-blood-500">*</span>
              <span className="ml-2 text-stone-600 normal-case font-normal">({summary.length}/200)</span>
            </label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value.slice(0, 200))}
              placeholder="Breve descrição da notícia (exibida nos cards)"
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60 transition-colors resize-none"
              required
            />
          </div>

          {/* Conteúdo — Editor visual Lexical */}
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Conteúdo <span className="text-blood-500">*</span>
            </label>
            <LexicalEditor
              key={editorKey}
              value={jsonContent}
              onChange={handleEditorChange}
              minHeight={320}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link href="/noticias" className="btn-ghost text-sm">Cancelar</Link>
            <button
              type="submit"
              disabled={state === 'loading'}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state === 'loading' ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-amber-300/30 border-t-amber-400 animate-spin" />
                  Enviando...
                </span>
              ) : isVerified ? 'Publicar Notícia' : 'Enviar para Revisão'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

