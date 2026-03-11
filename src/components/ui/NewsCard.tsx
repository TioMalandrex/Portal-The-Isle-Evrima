import React from 'react'
import Link from 'next/link'
import Image from 'next/image'

const CATEGORY_LABELS: Record<string, string> = {
  'devblog':       'DevBlog',
  'patch-notes':   'Patch Notes',
  'community':     'Comunidade',
  'portal-notice': 'Portal',
  'guide':         'Guia',
}

interface NewsCardProps {
  slug: string
  title: string
  summary: string
  category: string
  publishedAt?: string
  authorName?: string
  coverImageUrl?: string
}

export function NewsCard({
  slug,
  title,
  summary,
  category,
  publishedAt,
  authorName,
  coverImageUrl,
}: NewsCardProps) {
  const dateStr = publishedAt
    ? new Date(publishedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null

  return (
    <Link href={`/noticias/${slug}`} className="group block card overflow-hidden hover:no-underline">
      {/* Cover image */}
      <div className="relative h-44 bg-void-800 overflow-hidden">
        {coverImageUrl ? (
          <Image
            src={coverImageUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-jungle-gradient flex items-center justify-center">
            <span className="text-jungle-700 text-4xl select-none">🦕</span>
          </div>
        )}
        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-void-950/80 to-transparent" />
        {/* category badge */}
        <div className="absolute top-3 left-3">
          <span className="badge badge-jungle">
            {CATEGORY_LABELS[category] ?? category}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-serif font-bold text-stone-200 text-base leading-snug mb-2 group-hover:text-amber-300 transition-colors line-clamp-2">
          {title}
        </h3>
        <p className="text-xs text-stone-500 leading-relaxed line-clamp-3 mb-3">
          {summary}
        </p>
        <div className="flex items-center justify-between text-[10px] text-stone-600">
          {authorName && <span>{authorName}</span>}
          {dateStr && <span className="ml-auto">{dateStr}</span>}
        </div>
      </div>
    </Link>
  )
}
