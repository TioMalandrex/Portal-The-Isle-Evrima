import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Tag } from 'lucide-react'

const CATEGORY_LABELS: Record<string, string> = {
  devblog: 'DevBlog',
  'patch-notes': 'Patch Notes',
  'portal-notice': 'Aviso do Portal',
  event: 'Evento',
}

const CATEGORY_COLORS: Record<string, string> = {
  devblog: 'bg-purple-600/30 text-purple-300',
  'patch-notes': 'bg-blue-600/30 text-blue-300',
  'portal-notice': 'bg-jungle-600/30 text-jungle-400',
  event: 'bg-orange-600/30 text-orange-300',
}

interface NewsCardProps {
  slug: string
  title: string
  summary: string
  category: string
  publishedAt: string
  coverImageUrl?: string
}

export function NewsCard({ slug, title, summary, category, publishedAt, coverImageUrl }: NewsCardProps) {
  const date = new Date(publishedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  return (
    <Link href={`/noticias/${slug}`} className="block group">
      <article className="rounded-xl border border-charcoal-700 bg-charcoal-800 overflow-hidden hover:border-charcoal-600 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg">
        {/* Cover image */}
        {coverImageUrl && (
          <div className="relative w-full h-40 overflow-hidden bg-charcoal-700">
            <Image
              src={coverImageUrl}
              alt={title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        {!coverImageUrl && (
          <div className="w-full h-32 bg-gradient-to-br from-charcoal-700 to-charcoal-800 flex items-center justify-center">
            <span className="text-4xl opacity-20">🦖</span>
          </div>
        )}

        <div className="p-4">
          {/* Category + Date */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[category] ?? 'bg-charcoal-600 text-gray-400'}`}>
              <Tag size={9} />
              {CATEGORY_LABELS[category] ?? category}
            </span>
            <div className="flex items-center gap-1 text-[10px] text-gray-500">
              <Calendar size={10} />
              {date}
            </div>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-white text-sm leading-tight mb-1.5 group-hover:text-jungle-400 transition-colors line-clamp-2">
            {title}
          </h3>

          {/* Summary */}
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
            {summary}
          </p>
        </div>
      </article>
    </Link>
  )
}
