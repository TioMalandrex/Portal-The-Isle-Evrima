export const dynamic = 'force-dynamic'

import React from 'react'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@payload-config'
import { NewsCard } from '@/components/ui/NewsCard'
import { Newspaper, Plus } from 'lucide-react'
import Link from 'next/link'

const CATEGORIES = [
  { value: 'all',           label: 'Todas' },
  { value: 'devblog',       label: 'DevBlog' },
  { value: 'patch-notes',   label: 'Patch Notes' },
  { value: 'community',     label: 'Comunidade' },
  { value: 'portal-notice', label: 'Portal' },
  { value: 'guide',         label: 'Guias' },
]

interface PageProps {
  searchParams: Promise<{ categoria?: string }>
}

type NewsDoc = {
  id: string | number
  slug: string
  title: string
  summary: string
  category: string
  publishedAt?: string
  authorName?: string
  coverImage?: unknown
}

/** Extract the cover-image URL from a Payload media field. */
function coverUrl(item: NewsDoc): string | undefined {
  if (item.coverImage && typeof item.coverImage === 'object' && 'url' in item.coverImage) {
    return (item.coverImage as { url?: string }).url
  }
  return undefined
}

export default async function NoticiasPage({ searchParams }: PageProps) {
  const { categoria } = await searchParams

  let news: NewsDoc[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const where: Where = { approvalStatus: { equals: 'published' } }
    if (categoria && categoria !== 'all') {
      where['category'] = { equals: categoria }
    }
    const result = await payload.find({
      collection: 'news',
      where,
      sort: '-publishedAt',
      limit: 24,
    })
    news = result.docs as unknown as NewsDoc[]
  } catch {
    news = []
  }

  const [featured, ...rest] = news
  const secondary = rest.slice(0, 2)
  const compact   = rest.slice(2)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-1 flex items-center gap-3">
            <Newspaper size={22} className="text-jungle-400" /> Notícias
          </h1>
          <p className="text-sm text-stone-500">DevBlogs, Patch Notes e novidades da comunidade PT-BR</p>
        </div>
        <Link href="/noticias/submeter" className="btn-ghost text-xs shrink-0 ml-4">
          <Plus size={12} /> Submeter notícia
        </Link>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => {
          const isActive = (!categoria && cat.value === 'all') || categoria === cat.value
          return (
            <a
              key={cat.value}
              href={cat.value === 'all' ? '/noticias' : `/noticias?categoria=${cat.value}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                isActive
                  ? 'bg-jungle-800/60 border-jungle-700/60 text-jungle-300'
                  : 'bg-void-900 border-jungle-900/40 text-stone-500 hover:border-jungle-800/60 hover:text-stone-300'
              }`}
            >
              {cat.label}
            </a>
          )
        })}
      </div>

      {/* Results */}
      {news.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <span className="text-3xl mb-3">📰</span>
          <p className="text-sm font-semibold text-stone-400 mb-1">Nenhuma notícia publicada ainda</p>
          <p className="text-xs text-stone-600 mb-4">Fique ligado! Em breve teremos novidades.</p>
          <Link href="/noticias/submeter" className="btn-primary text-xs">Submeter notícia</Link>
        </div>
      ) : (
        <>
          {/* ── Featured article (index 0) ── */}
          {featured && (
            <div className="mb-6">
              <NewsCard
                variant="featured"
                slug={featured.slug}
                title={featured.title}
                summary={featured.summary}
                category={featured.category}
                publishedAt={featured.publishedAt}
                authorName={featured.authorName}
                coverImageUrl={coverUrl(featured)}
              />
            </div>
          )}

          {/* ── Secondary articles (index 1–2) ── */}
          {secondary.length > 0 && (
            <div className={`grid gap-5 mb-6 ${secondary.length === 1 ? 'grid-cols-1 max-w-lg' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {secondary.map((item) => (
                <NewsCard
                  key={String(item.id)}
                  variant="secondary"
                  slug={item.slug}
                  title={item.title}
                  summary={item.summary}
                  category={item.category}
                  publishedAt={item.publishedAt}
                  authorName={item.authorName}
                  coverImageUrl={coverUrl(item)}
                />
              ))}
            </div>
          )}

          {/* ── Remaining compact grid (index 3+) ── */}
          {compact.length > 0 && (
            <>
              {/* section divider */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-600">
                  Mais notícias
                </span>
                <div className="flex-1 border-t border-jungle-900/40" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {compact.map((item) => (
                  <NewsCard
                    key={String(item.id)}
                    slug={item.slug}
                    title={item.title}
                    summary={item.summary}
                    category={item.category}
                    publishedAt={item.publishedAt}
                    authorName={item.authorName}
                    coverImageUrl={coverUrl(item)}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
