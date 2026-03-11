import React from 'react'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@payload-config'
import { NewsCard } from '@/components/ui/NewsCard'
import { Newspaper } from 'lucide-react'

export const dynamic = 'force-dynamic'

const CATEGORIES = [
  { value: 'all', label: 'Todas' },
  { value: 'devblog', label: 'DevBlog' },
  { value: 'patch-notes', label: 'Patch Notes' },
  { value: 'portal-notice', label: 'Aviso do Portal' },
  { value: 'event', label: 'Evento' },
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
  publishedAt: string
  coverImage?: unknown
}

export default async function NoticiasPage({ searchParams }: PageProps) {
  const { categoria } = await searchParams

  let news: NewsDoc[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const where: Where = {
      status: { equals: 'published' },
    }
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

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
          <Newspaper size={22} className="text-jungle-400" />
          Notícias
        </h1>
        <p className="text-sm text-gray-500">
          DevBlogs, Patch Notes e atualizações da comunidade LATAM
        </p>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => {
          const isActive = (!categoria && cat.value === 'all') || categoria === cat.value
          return (
            <a
              key={cat.value}
              href={cat.value === 'all' ? '/noticias' : `/noticias?categoria=${cat.value}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-jungle-600 text-white'
                  : 'bg-charcoal-800 border border-charcoal-700 text-gray-400 hover:bg-charcoal-700 hover:text-white'
              }`}
            >
              {cat.label}
            </a>
          )
        })}
      </div>

      {/* Results */}
      {news.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-4xl mb-3">📰</span>
          <p className="text-sm font-medium text-gray-400 mb-1">Nenhuma notícia publicada ainda</p>
          <p className="text-xs text-gray-600">Fique ligado! Em breve teremos novidades.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {news.map((item) => (
            <NewsCard
              key={String(item.id)}
              slug={item.slug}
              title={item.title}
              summary={item.summary}
              category={item.category}
              publishedAt={item.publishedAt}
              coverImageUrl={
                item.coverImage && typeof item.coverImage === 'object' && 'url' in item.coverImage
                  ? (item.coverImage as { url?: string }).url
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
