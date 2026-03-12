'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signIn } from 'next-auth/react'
import { Newspaper, ArrowLeft, CheckCircle, Code2, FileText, Eye } from 'lucide-react'
import Link from 'next/link'

const CATEGORIES = [
  { value: 'devblog',       label: 'DevBlog' },
  { value: 'patch-notes',   label: 'Patch Notes' },
  { value: 'community',     label: 'Notícia da Comunidade' },
  { value: 'portal-notice', label: 'Aviso do Portal' },
  { value: 'guide',         label: 'Guia' },
]

type State = 'idle' | 'loading' | 'success' | 'error'
type ContentMode = 'text' | 'html'
type HtmlTab = 'edit' | 'preview'

const HTML_PLACEHOLDER = `<h2>Título da seção</h2>
<p>Seu texto aqui. Você pode usar <strong>negrito</strong>, <em>itálico</em> e outros elementos HTML.</p>

<h3>Subtítulo</h3>
<ul>
  <li>Item 1</li>
  <li>Item 2</li>
  <li>Item 3</li>
</ul>

<blockquote>
  Uma citação em destaque.
</blockquote>

<p>Links: <a href="https://exemplo.com" target="_blank" rel="noopener noreferrer">exemplo.com</a></p>
`

export default function SubmeterNoticiaPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [title, setTitle]             = useState('')
  const [category, setCategory]       = useState('community')
  const [summary, setSummary]         = useState('')
  const [contentMode, setContentMode] = useState<ContentMode>('text')
  const [content, setContent]         = useState('')
  const [contentHtml, setContentHtml] = useState('')
  const [htmlTab, setHtmlTab]         = useState<HtmlTab>('edit')
  const [state, setState]             = useState<State>('idle')
  const [error, setError]             = useState('')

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
            onClick={() => { setState('idle'); setTitle(''); setSummary(''); setContent(''); setContentHtml('') }}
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

    const bodyContent = contentMode === 'html' ? contentHtml : content
    if (!title.trim() || !summary.trim() || !bodyContent.trim()) {
      setError('Preencha todos os campos obrigatórios.')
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
      const payload: Record<string, unknown> = { title, category, summary, slug, contentType: contentMode }
      if (contentMode === 'html') {
        payload.contentHtml = contentHtml
      } else {
        payload.content = content
      }

      const res = await fetch('/api/noticias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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

          {/* Conteúdo com seletor de modo */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                Conteúdo <span className="text-blood-500">*</span>
              </label>

              {/* Mode toggle */}
              <div className="flex items-center rounded-lg border border-jungle-900/50 bg-void-900 overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => setContentMode('text')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                    contentMode === 'text'
                      ? 'bg-jungle-800/60 text-jungle-300'
                      : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  <FileText size={12} />
                  Texto
                </button>
                <button
                  type="button"
                  onClick={() => setContentMode('html')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                    contentMode === 'html'
                      ? 'bg-jungle-800/60 text-jungle-300'
                      : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  <Code2 size={12} />
                  HTML
                </button>
              </div>
            </div>

            {/* Plain text mode */}
            {contentMode === 'text' && (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva o conteúdo completo da notícia aqui..."
                rows={12}
                className="w-full px-4 py-3 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60 transition-colors resize-vertical font-sans"
                required={contentMode === 'text'}
              />
            )}

            {/* HTML mode */}
            {contentMode === 'html' && (
              <div className="rounded-lg border border-jungle-900/50 overflow-hidden">
                {/* Sub-tabs: code / preview */}
                <div className="flex items-center border-b border-jungle-900/50 bg-void-950">
                  <button
                    type="button"
                    onClick={() => setHtmlTab('edit')}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs transition-colors border-b-2 ${
                      htmlTab === 'edit'
                        ? 'border-jungle-500 text-jungle-300'
                        : 'border-transparent text-stone-500 hover:text-stone-300'
                    }`}
                  >
                    <Code2 size={11} />
                    Código HTML
                  </button>
                  <button
                    type="button"
                    onClick={() => setHtmlTab('preview')}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs transition-colors border-b-2 ${
                      htmlTab === 'preview'
                        ? 'border-jungle-500 text-jungle-300'
                        : 'border-transparent text-stone-500 hover:text-stone-300'
                    }`}
                  >
                    <Eye size={11} />
                    Pré-visualização
                  </button>
                </div>

                {htmlTab === 'edit' ? (
                  <textarea
                    value={contentHtml}
                    onChange={(e) => setContentHtml(e.target.value)}
                    placeholder={HTML_PLACEHOLDER}
                    rows={16}
                    spellCheck={false}
                    className="w-full px-4 py-3 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none transition-colors resize-vertical font-mono leading-relaxed"
                    required={contentMode === 'html'}
                  />
                ) : (
                  <div className="min-h-[20rem] max-h-[40rem] overflow-y-auto p-6 bg-void-900">
                    {contentHtml.trim() ? (
                      <div
                        className="isle-prose"
                        /* Preview only — content goes through server sanitization before storage/rendering */
                        dangerouslySetInnerHTML={{ __html: contentHtml }}
                      />
                    ) : (
                      <p className="text-stone-600 text-sm italic">
                        Nenhum conteúdo HTML para pré-visualizar.
                        Escreva HTML na aba &quot;Código HTML&quot;.
                      </p>
                    )}
                  </div>
                )}

                {/* Tag reference */}
                <div className="border-t border-jungle-900/50 bg-void-950 px-4 py-2.5">
                  <p className="text-[10px] text-stone-600 leading-relaxed">
                    <span className="text-stone-500 font-medium">Tags suportadas:</span>{' '}
                    {['h2', 'h3', 'p', 'strong', 'em', 'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'code', 'pre', 'hr'].map((tag) => (
                      <code key={tag} className="text-jungle-600 mr-1">&lt;{tag}&gt;</code>
                    ))}
                    — <code className="text-blood-500">&lt;script&gt;</code> e event handlers são removidos automaticamente.
                  </p>
                </div>
              </div>
            )}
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
