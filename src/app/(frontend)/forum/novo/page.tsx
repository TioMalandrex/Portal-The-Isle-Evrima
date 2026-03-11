'use client'

import React, { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Send } from 'lucide-react'

const CATEGORIES = [
  { value: 'general', label: '💬 Geral' },
  { value: 'support', label: '🆘 Ajuda / Suporte' },
  { value: 'suggestions', label: '💡 Sugestões' },
  { value: 'reports', label: '⚠️ Denúncias' },
  { value: 'off-topic', label: '🎭 Off-Topic' },
]

export default function NovoTopicoPage() {
  const { status } = useSession()
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('general')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (status === 'unauthenticated') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <span className="text-4xl mb-4 block">🔒</span>
        <h1 className="text-lg font-bold text-white mb-2">Login necessário</h1>
        <p className="text-sm text-gray-500 mb-6">Você precisa estar logado para criar um tópico no fórum.</p>
        <button
          onClick={() => signIn('discord')}
          className="px-5 py-2.5 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white text-sm font-medium transition-colors"
        >
          Entrar com Discord
        </button>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!title.trim() || !content.trim()) {
      setError('Preencha todos os campos obrigatórios.')
      return
    }
    setLoading(true)
    try {
      const slug = title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 80)
        + '-' + Date.now().toString(36)

      const res = await fetch('/api/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, content, slug }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Erro ao criar tópico.')
        return
      }

      router.push('/forum')
    } catch {
      setError('Erro inesperado. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
      <Link
        href="/forum"
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-jungle-400 transition-colors mb-6"
      >
        <ArrowLeft size={13} />
        Voltar ao Fórum
      </Link>

      <h1 className="text-xl font-bold text-white mb-6">Novo Tópico</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Categoria */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Categoria *</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  category === cat.value
                    ? 'bg-jungle-600 text-white'
                    : 'bg-charcoal-700 text-gray-400 hover:bg-charcoal-600 border border-charcoal-600'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Título */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Título *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título do seu tópico"
            maxLength={120}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-charcoal-600 bg-charcoal-800 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-jungle-500 transition-colors"
          />
        </div>

        {/* Conteúdo */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Conteúdo *</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escreva o conteúdo do seu tópico..."
            rows={8}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-charcoal-600 bg-charcoal-800 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-jungle-500 transition-colors resize-none"
          />
        </div>

        {error && (
          <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-jungle-600 hover:bg-jungle-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send size={15} />
          )}
          Publicar Tópico
        </button>
      </form>
    </div>
  )
}
