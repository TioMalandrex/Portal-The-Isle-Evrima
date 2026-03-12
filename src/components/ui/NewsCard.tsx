import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Clock, User } from 'lucide-react'

const CATEGORY_LABELS: Record<string, string> = {
  'devblog':       'DevBlog',
  'patch-notes':   'Patch Notes',
  'community':     'Comunidade',
  'portal-notice': 'Portal',
  'guide':         'Guia',
}

/** Badge class per category */
const CATEGORY_BADGE: Record<string, string> = {
  'devblog':       'badge-amber',
  'patch-notes':   'badge-blood',
  'community':     'badge-jungle',
  'portal-notice': 'badge-neutral',
  'guide':         'badge-neutral',
}

/** Accent text colour per category */
const CATEGORY_ACCENT: Record<string, string> = {
  'devblog':       'text-amber-400',
  'patch-notes':   'text-blood-400',
  'community':     'text-jungle-400',
  'portal-notice': 'text-stone-400',
  'guide':         'text-stone-400',
}

export type NewsCardVariant = 'featured' | 'secondary' | 'compact'

interface NewsCardProps {
  slug: string
  title: string
  summary: string
  category: string
  publishedAt?: string
  authorName?: string
  coverImageUrl?: string
  /**
   * `featured`   – wide horizontal hero card (first article in the listing).
   * `secondary`  – taller card for the second row (2-column).
   * `compact`    – default uniform card for the remaining grid.
   */
  variant?: NewsCardVariant
}

export function NewsCard({
  slug,
  title,
  summary,
  category,
  publishedAt,
  authorName,
  coverImageUrl,
  variant = 'compact',
}: NewsCardProps) {
  const dateStr = publishedAt
    ? new Date(publishedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null

  const catLabel  = CATEGORY_LABELS[category]  ?? category
  const catBadge  = CATEGORY_BADGE[category]   ?? 'badge-jungle'
  const catAccent = CATEGORY_ACCENT[category]  ?? 'text-jungle-400'

  /** Gradient placeholder shown when an article has no cover image */
  const Placeholder = () => (
    <div className="absolute inset-0 bg-gradient-to-br from-jungle-900/60 via-void-900 to-void-950 flex items-center justify-center">
      <span className="text-jungle-700/40 text-6xl select-none">🦕</span>
    </div>
  )

  // ── FEATURED ──────────────────────────────────────────────────────────────
  if (variant === 'featured') {
    return (
      <Link
        href={`/noticias/${slug}`}
        className="group block card overflow-hidden hover:no-underline"
      >
        <div className="flex flex-col lg:flex-row min-h-[300px]">
          {/* Image — 60 % width on desktop */}
          <div className="relative h-56 lg:h-auto lg:w-3/5 overflow-hidden bg-void-900 shrink-0">
            {coverImageUrl ? (
              <Image
                src={coverImageUrl}
                alt={title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
              />
            ) : (
              <Placeholder />
            )}
            {/* right-edge fade into content panel on desktop */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-void-900/80 hidden lg:block" />
            {/* bottom-edge fade on mobile */}
            <div className="absolute inset-0 bg-gradient-to-t from-void-950/75 to-transparent lg:hidden" />
            <div className="absolute top-4 left-4">
              <span className={`badge ${catBadge}`}>{catLabel}</span>
            </div>
          </div>

          {/* Content — 40 % width on desktop */}
          <div className="p-6 lg:p-8 flex flex-col justify-center lg:w-2/5">
            <h2 className="font-serif font-bold text-stone-100 text-2xl lg:text-3xl leading-tight mb-3 group-hover:text-amber-300 transition-colors">
              {title}
            </h2>
            <p className="text-sm text-stone-400 leading-relaxed mb-5 line-clamp-4">
              {summary}
            </p>
            <div className="flex items-center flex-wrap gap-4 text-xs text-stone-600 mb-5">
              {authorName && (
                <span className="flex items-center gap-1">
                  <User size={11} className={catAccent} />
                  {authorName}
                </span>
              )}
              {dateStr && (
                <span className="flex items-center gap-1">
                  <Clock size={11} className={catAccent} />
                  {dateStr}
                </span>
              )}
            </div>
            <span className={`text-xs font-semibold ${catAccent} group-hover:text-amber-400 transition-colors`}>
              Ler artigo completo →
            </span>
          </div>
        </div>
      </Link>
    )
  }

  // ── SECONDARY ─────────────────────────────────────────────────────────────
  if (variant === 'secondary') {
    return (
      <Link href={`/noticias/${slug}`} className="group block card overflow-hidden hover:no-underline">
        <div className="relative h-52 bg-void-900 overflow-hidden">
          {coverImageUrl ? (
            <Image
              src={coverImageUrl}
              alt={title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <Placeholder />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-void-950/85 to-transparent" />
          <div className="absolute top-3 left-3">
            <span className={`badge ${catBadge}`}>{catLabel}</span>
          </div>
        </div>
        <div className="p-5">
          <h3 className="font-serif font-bold text-stone-200 text-lg leading-snug mb-2 group-hover:text-amber-300 transition-colors line-clamp-2">
            {title}
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed line-clamp-3 mb-4">
            {summary}
          </p>
          <div className="flex items-center justify-between text-[10px] text-stone-600">
            {authorName && (
              <span className="flex items-center gap-1">
                <User size={10} className={catAccent} />
                {authorName}
              </span>
            )}
            {dateStr && (
              <span className={`ml-auto flex items-center gap-1 ${catAccent}`}>
                <Clock size={10} />
                {dateStr}
              </span>
            )}
          </div>
        </div>
      </Link>
    )
  }

  // ── COMPACT (default) ─────────────────────────────────────────────────────
  return (
    <Link href={`/noticias/${slug}`} className="group block card overflow-hidden hover:no-underline">
      <div className="relative h-44 bg-void-900 overflow-hidden">
        {coverImageUrl ? (
          <Image
            src={coverImageUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Placeholder />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-void-950/80 to-transparent" />
        <div className="absolute top-3 left-3">
          <span className={`badge ${catBadge}`}>{catLabel}</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-serif font-bold text-stone-200 text-base leading-snug mb-2 group-hover:text-amber-300 transition-colors line-clamp-2">
          {title}
        </h3>
        <p className="text-xs text-stone-500 leading-relaxed line-clamp-3 mb-3">
          {summary}
        </p>
        <div className="flex items-center justify-between text-[10px] text-stone-600">
          {authorName && (
            <span className="flex items-center gap-1">
              <User size={10} className={catAccent} />
              {authorName}
            </span>
          )}
          {dateStr && (
            <span className={`ml-auto flex items-center gap-1 ${catAccent}`}>
              <Clock size={10} />
              {dateStr}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
