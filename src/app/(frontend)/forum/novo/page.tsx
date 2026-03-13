'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signIn } from 'next-auth/react'
import { PenSquare, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import MarkdownEditor from '@/components/forum/MarkdownEditor'

const CATEGORIES = [
  { value: 'geral',        label: '💬 Discussão Geral' },
  { value: 'guias',        label: '📖 Dicas & Guias' },
  { value: 'bugs',         label: '🐛 Bugs & Problemas' },
  { value: 'clans',        label: '🦕 Clãs & Grupos' },
  { value: 'apresentacao', label: '👋 Apresentações' },
]

export default function NovoTopicoPage() {
  const { status } = useSession()
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('geral')
  const [content, setContent] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState('')

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-jungle-700 border-t-transparent animate-spin mx-auto" />
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <span className="text-3xl mb-4 block">🔒</span>
        <h1 className="font-serif text-xl text-stone-200 mb-2">Acesso restrito</h1>
        <p className="text-sm text-stone-500 mb-6">Entre com Discord para criar tópicos no fórum.</p>
        <button onClick={() => signIn('discord')} className="btn-amber">
          Entrar com Discord
        </button>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      setError('Preencha título e conteúdo.')
      return
    }
    setState('loading')
    setError('')

    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 60)
      + '-' + Date.now().toString(36)

    try {
      const res = await fetch('/api/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, content, slug }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao criar tópico')
      }
      router.push(`/forum/${slug}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setState('error')
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
      <Link href="/forum" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-6">
        <ArrowLeft size={14} /> Voltar ao Fórum
      </Link>

      <div className="card p-6 sm:p-8">
        <h1 className="font-serif text-2xl text-stone-100 mb-1 flex items-center gap-2">
          <PenSquare size={20} className="text-jungle-400" /> Novo Tópico
        </h1>
        <p className="text-sm text-stone-500 mb-6">Compartilhe com a comunidade</p>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-blood-900/30 border border-blood-700/40 text-sm text-blood-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Categoria
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors text-left ${
                    category === cat.value
                      ? 'border-jungle-600/60 bg-jungle-900/40 text-jungle-300'
                      : 'border-jungle-900/40 bg-void-900 text-stone-500 hover:border-jungle-800/60 hover:text-stone-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Título <span className="text-blood-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título do seu tópico"
              maxLength={120}
              className="w-full px-4 py-2.5 rounded-lg border border-jungle-900/50 bg-void-900 text-stone-200 text-sm placeholder-stone-700 focus:outline-none focus:border-jungle-600/60 transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Conteúdo <span className="text-blood-500">*</span>
            </label>
            <MarkdownEditor
              value={content}
              onChange={setContent}
              placeholder="Escreva seu tópico aqui... Suporta **negrito**, *itálico*, `código`, > citações, listas e tabelas."
              rows={12}
              maxLength={10000}
            />
            <p className="mt-1 text-[10px] text-stone-700">
              Suporta Markdown: **negrito**, *itálico*, `código`, ## títulos, - listas, &gt; citações, | tabelas |
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link href="/forum" className="btn-ghost text-sm">Cancelar</Link>
            <button
              type="submit"
              disabled={state === 'loading'}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state === 'loading' ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-amber-300/30 border-t-amber-400 animate-spin" />
                  Publicando...
                </span>
              ) : 'Publicar Tópico'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
