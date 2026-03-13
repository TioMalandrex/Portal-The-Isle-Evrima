'use client'

import React, { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signIn } from 'next-auth/react'
import { Newspaper, ArrowLeft, CheckCircle, Code2, Eye } from 'lucide-react'
import Link from 'next/link'

const CATEGORIES = [
  { value: 'devblog',       label: 'DevBlog' },
  { value: 'patch-notes',   label: 'Patch Notes' },
  { value: 'community',     label: 'Notícia da Comunidade' },
  { value: 'portal-notice', label: 'Aviso do Portal' },
  { value: 'guide',         label: 'Guia' },
]

type State = 'idle' | 'loading' | 'success' | 'error'
type JsonTab = 'edit' | 'preview'

/** Minimal Lexical JSON template shown to the user on first load */
const DEFAULT_LEXICAL = JSON.stringify(
  {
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
          children: [
            { type: 'text', text: 'Seu texto aqui. Use ', version: 1, format: 0 },
            { type: 'text', text: 'negrito', version: 1, format: 1 },
            { type: 'text', text: ' ou ', version: 1, format: 0 },
            { type: 'text', text: 'itálico', version: 1, format: 2 },
            { type: 'text', text: '.', version: 1, format: 0 },
          ],
        },
        {
          type: 'list',
          tag: 'ul',
          listType: 'bullet',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          start: 1,
          children: [
            {
              type: 'listitem',
              version: 1,
              value: 1,
              direction: 'ltr',
              format: '',
              indent: 0,
              children: [{ type: 'text', text: 'Item 1', version: 1, format: 0 }],
            },
            {
              type: 'listitem',
              version: 1,
              value: 2,
              direction: 'ltr',
              format: '',
              indent: 0,
              children: [{ type: 'text', text: 'Item 2', version: 1, format: 0 }],
            },
          ],
        },
        {
          type: 'quote',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          children: [{ type: 'text', text: 'Uma citação em destaque.', version: 1, format: 0 }],
        },
      ],
    },
  },
  null,
  2,
)

// ─── Inline Lexical preview renderer ──────────────────────────────────────────

function renderNodes(nodes: unknown[]): React.ReactNode[] {
  return nodes.map((node, i) => {
    const n = node as Record<string, unknown>
    if (n.type === 'text') {
      let text: React.ReactNode = String(n.text ?? '')
      if ((n.format as number) & 1) text = <strong key={i}>{text}</strong>
      if ((n.format as number) & 2) text = <em key={i}>{text}</em>
      if ((n.format as number) & 8) text = <u key={i}>{text}</u>
      if ((n.format as number) & 4) text = <s key={i}>{text}</s>
      if ((n.format as number) & 16) text = <code key={i} className="font-mono text-jungle-300 bg-void-800 px-1 rounded">{text}</code>
      return <React.Fragment key={i}>{text}</React.Fragment>
    }
    if (n.type === 'paragraph') {
      const ch = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <p key={i}>{ch}</p>
    }
    if (n.type === 'heading') {
      const tag = (n.tag as string) ?? 'h2'
      const ch = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      if (tag === 'h1') return <h1 key={i}>{ch}</h1>
      if (tag === 'h2') return <h2 key={i}>{ch}</h2>
      if (tag === 'h3') return <h3 key={i}>{ch}</h3>
      if (tag === 'h4') return <h4 key={i}>{ch}</h4>
      return <h5 key={i}>{ch}</h5>
    }
    if (n.type === 'quote') {
      const ch = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <blockquote key={i}>{ch}</blockquote>
    }
    if (n.type === 'list') {
      const ch = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      if ((n.tag as string) === 'ol' || (n.listType as string) === 'number') return <ol key={i}>{ch}</ol>
      return <ul key={i}>{ch}</ul>
    }
    if (n.type === 'listitem') {
      const ch = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <li key={i}>{ch}</li>
    }
    if (n.type === 'horizontalrule') return <hr key={i} />
    if (Array.isArray(n.children) && (n.children as unknown[]).length) {
      return <React.Fragment key={i}>{renderNodes(n.children as unknown[])}</React.Fragment>
    }
    return null
  })
}

function LexicalPreview({ json }: { json: string }) {
  try {
    const parsed = JSON.parse(json)
    const root = parsed?.root
    if (!root || !Array.isArray(root.children)) {
      return <p className="text-stone-600 text-sm italic">JSON inválido ou estrutura inesperada.</p>
    }
    return <div className="isle-prose">{renderNodes(root.children as unknown[])}</div>
  } catch {
    return <p className="text-blood-400 text-sm italic">JSON inválido — verifique a sintaxe.</p>
  }
}

export default function SubmeterNoticiaPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [title, setTitle]       = useState('')
  const [category, setCategory] = useState('community')
  const [summary, setSummary]   = useState('')
  const [jsonContent, setJsonContent] = useState(DEFAULT_LEXICAL)
  const [jsonTab, setJsonTab]   = useState<JsonTab>('edit')
  const [jsonError, setJsonError] = useState('')
  const [state, setState]       = useState<State>('idle')
  const [error, setError]       = useState('')

  const validateJson = useCallback((val: string) => {
    try {
      const p = JSON.parse(val)
      if (!p?.root?.children) { setJsonError('O JSON deve ter a estrutura { root: { children: [...] } }'); return false }
      setJsonError(''); return true
    } catch {
      setJsonError('JSON inválido — verifique a sintaxe.'); return false
    }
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
            onClick={() => { setState('idle'); setTitle(''); setSummary(''); setJsonContent(DEFAULT_LEXICAL) }}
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
    if (!validateJson(jsonContent)) return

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
          content: JSON.parse(jsonContent),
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

          {/* Conteúdo — Lexical JSON editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                Conteúdo (Lexical JSON) <span className="text-blood-500">*</span>
              </label>

              {/* Tabs: edit / preview */}
              <div className="flex items-center rounded-lg border border-jungle-900/50 bg-void-900 overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => setJsonTab('edit')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                    jsonTab === 'edit'
                      ? 'bg-jungle-800/60 text-jungle-300'
                      : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  <Code2 size={12} />
                  JSON
                </button>
                <button
                  type="button"
                  onClick={() => { setJsonTab('preview'); validateJson(jsonContent) }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                    jsonTab === 'preview'
                      ? 'bg-jungle-800/60 text-jungle-300'
                      : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  <Eye size={12} />
                  Prévia
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-jungle-900/50 overflow-hidden">
              {jsonTab === 'edit' ? (
                <>
                  <textarea
                    value={jsonContent}
                    onChange={(e) => { setJsonContent(e.target.value); validateJson(e.target.value) }}
                    rows={18}
                    spellCheck={false}
                    className="w-full px-4 py-3 bg-void-900 text-stone-200 text-xs placeholder-stone-700 focus:outline-none transition-colors resize-vertical font-mono leading-relaxed"
                    required
                  />
                  {jsonError && (
                    <div className="border-t border-blood-800/40 bg-blood-900/20 px-4 py-2 text-xs text-blood-400">
                      ⚠ {jsonError}
                    </div>
                  )}
                  <div className="border-t border-jungle-900/50 bg-void-950 px-4 py-2.5">
                    <p className="text-[10px] text-stone-600 leading-relaxed">
                      <span className="text-stone-500 font-medium">Formato Lexical JSON.</span>{' '}
                      Tipos de nó suportados:{' '}
                      {['heading', 'paragraph', 'list', 'listitem', 'quote', 'horizontalrule', 'text'].map((t) => (
                        <code key={t} className="text-jungle-600 mr-1">{t}</code>
                      ))}
                      — Formatos de texto: <code className="text-jungle-600">1</code>=negrito{' '}
                      <code className="text-jungle-600">2</code>=itálico{' '}
                      <code className="text-jungle-600">4</code>=tachado{' '}
                      <code className="text-jungle-600">8</code>=sublinhado{' '}
                      <code className="text-jungle-600">16</code>=código
                    </p>
                  </div>
                </>
              ) : (
                <div className="min-h-[20rem] max-h-[40rem] overflow-y-auto p-6 bg-void-900">
                  <LexicalPreview json={jsonContent} />
                </div>
              )}
            </div>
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
