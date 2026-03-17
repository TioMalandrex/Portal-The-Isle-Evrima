export const dynamic = 'force-dynamic'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@payload-config'
import { BookOpen, Search } from 'lucide-react'
import { WikiBookIcon } from '@/components/ui/DinoIcons'

const CATEGORIES = [
  { value: 'all',       label: 'Todos',          icon: '📚' },
  { value: 'dinosaur',  label: 'Dinossauros',    icon: '🦕' },
  { value: 'plant',     label: 'Plantas',        icon: '🌿' },
  { value: 'mechanic',  label: 'Mecânicas',      icon: '⚙️' },
  { value: 'location',  label: 'Mapas & Locais', icon: '🗺️' },
  { value: 'guide',     label: 'Guias',          icon: '📋' },
]

type WikiArticle = {
  id: string | number
  slug: string
  title: string
  summary?: string
  category: string
  patchVersion?: string
  thumbnail?: unknown
  authorName?: string
  updatedAt: string
}

function thumbnailUrl(item: WikiArticle): string | undefined {
  if (item.thumbnail && typeof item.thumbnail === 'object' && 'url' in item.thumbnail) {
    return (item.thumbnail as { url?: string }).url
  }
  return undefined
}

interface PageProps {
  searchParams: Promise<{ categoria?: string; q?: string }>
}

export default async function WikiPage({ searchParams }: PageProps) {
  const { categoria, q } = await searchParams

  let articles: WikiArticle[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const where: Where = { status: { equals: 'published' } }
    if (categoria && categoria !== 'all') {
      where['category'] = { equals: categoria }
    }
    if (q?.trim()) {
      where['or'] = [
        { title:   { like: q.trim() } },
        { summary: { like: q.trim() } },
      ]
    }
    const result = await payload.find({
      collection: 'wiki-articles',
      where,
      sort: 'title',
      limit: 60,
    })
    articles = result.docs as unknown as WikiArticle[]
  } catch {
    articles = []
  }

  const activeCat = CATEGORIES.find((c) => c.value === (categoria ?? 'all')) ?? CATEGORIES[0]

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-1 flex items-center gap-3">
          <WikiBookIcon size={24} className="text-amber-500" />
          Evrimapedia
        </h1>
        <p className="text-sm text-stone-500">
          Base de conhecimento colaborativa sobre The Isle: Evrima
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-52 shrink-0 space-y-4">
          {/* Category filter */}
          <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
            {CATEGORIES.map((cat) => {
              const isActive = (!categoria && cat.value === 'all') || categoria === cat.value
              const href = cat.value === 'all' ? '/wiki' : `/wiki?categoria=${cat.value}`
              return (
                <a
                  key={cat.value}
                  href={href}
                  className={`flex items-center gap-2.5 px-4 py-3 text-sm border-b border-jungle-900/40 last:border-0 transition-colors ${
                    isActive
                      ? 'bg-jungle-900/40 text-jungle-300 font-medium'
                      : 'text-stone-500 hover:bg-jungle-900/20 hover:text-stone-300'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  {cat.label}
                </a>
              )
            })}
          </div>

          {/* Search hint */}
          <div className="rounded-xl border border-jungle-800/40 bg-void-900 p-4">
            <p className="text-[11px] text-stone-600 leading-relaxed">
              Quer colaborar? Entre no Discord e acesse o canal{' '}
              <span className="text-jungle-500">#wiki-contribuições</span>.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Search */}
          <form method="get" action="/wiki" className="flex gap-2 mb-6">
            {categoria && categoria !== 'all' && (
              <input type="hidden" name="categoria" value={categoria} />
            )}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none" />
              <input
                type="text"
                name="q"
                defaultValue={q ?? ''}
                placeholder="Buscar na wiki…"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-jungle-800/40 bg-void-900 text-sm text-stone-300 placeholder-stone-600 focus:outline-none focus:border-jungle-600/60 focus:ring-1 focus:ring-jungle-600/30 transition"
              />
            </div>
            <button type="submit" className="btn-primary text-xs px-4">
              <BookOpen size={13} /> Buscar
            </button>
          </form>

          {/* Category header */}
          <div className="flex items-center gap-3 mb-5">
            <span className="text-sm font-semibold text-stone-300">
              {activeCat.icon} {activeCat.label}
            </span>
            {q && (
              <span className="text-xs text-stone-500">
                — resultados para &ldquo;{q}&rdquo;
              </span>
            )}
            <div className="flex-1 border-t border-jungle-900/40" />
            <span className="text-[11px] text-stone-600">{articles.length} artigo{articles.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Article grid */}
          {articles.length === 0 ? (
            <div className="card flex flex-col items-center justify-center py-16 text-center">
              <WikiBookIcon size={40} className="text-jungle-800/60 mb-3" />
              <p className="text-sm font-semibold text-stone-400 mb-1">Nenhum artigo ainda</p>
              <p className="text-xs text-stone-600">
                {q ? 'Tente uma busca diferente.' : 'Esta categoria ainda não tem artigos publicados.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {articles.map((article) => {
                const imgUrl = thumbnailUrl(article)
                const updatedStr = new Date(article.updatedAt).toLocaleDateString('pt-BR', {
                  day: '2-digit', month: 'short', year: 'numeric',
                })
                return (
                  <Link
                    key={String(article.id)}
                    href={`/wiki/${article.slug}`}
                    className="group block card overflow-hidden hover:border-amber-600/30 transition-colors"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-36 bg-void-950 overflow-hidden">
                      {imgUrl ? (
                        <Image
                          src={imgUrl}
                          alt={article.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-jungle-950 to-void-950">
                          <WikiBookIcon size={36} className="text-jungle-800/50" />
                        </div>
                      )}
                      {article.patchVersion && (
                        <span className="absolute top-2 right-2 badge badge-neutral text-[9px]">
                          v{article.patchVersion}
                        </span>
                      )}
                    </div>

                    {/* Text */}
                    <div className="p-4">
                      <h3 className="font-serif font-bold text-stone-200 text-base leading-snug mb-1.5 group-hover:text-amber-300 transition-colors line-clamp-2">
                        {article.title}
                      </h3>
                      {article.summary && (
                        <p className="text-xs text-stone-500 line-clamp-2 mb-2">
                          {article.summary}
                        </p>
                      )}
                      <div className="text-[10px] text-stone-600">
                        Atualizado em {updatedStr}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
