'use client'

/**
 * LinkPreviewCard
 *
 * Renders a rich link-preview card (OG-style) for a URL.
 * Fetches metadata via /api/link-preview on mount.
 *
 * Usage in ReactMarkdown:
 * ```tsx
 * <ReactMarkdown
 *   remarkPlugins={[remarkGfm]}
 *   components={{ a: MdLinkRenderer }}
 * >
 *   {content}
 * </ReactMarkdown>
 * ```
 *
 * Where MdLinkRenderer checks if the link text equals the href (bare URL)
 * and renders <LinkPreviewCard> in that case.
 */

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import { WikiBookIcon } from '@/components/ui/DinoIcons'

interface PreviewData {
  title?:       string
  description?: string
  image?:       string
  siteName?:    string
  url:          string
}

interface LinkPreviewCardProps {
  /** The URL to preview. */
  url: string
}

export function LinkPreviewCard({ url }: LinkPreviewCardProps) {
  const [preview, setPreview]   = useState<PreviewData | null>(null)
  const [loading, setLoading]   = useState(true)
  const [error,   setError]     = useState(false)

  useEffect(() => {
    let cancelled = false
    const encoded = encodeURIComponent(url)

    fetch(`/api/link-preview?url=${encoded}`)
      .then((res) => res.json())
      .then((data: PreviewData & { error?: string }) => {
        if (cancelled) return
        if (data.error) { setError(true); return }
        setPreview(data)
      })
      .catch(() => { if (!cancelled) setError(true) })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [url])

  // ── Loading skeleton ─────────────────────────────────────────────────────
  if (loading) {
    return (
      <span
        className="block my-3 rounded-xl border border-jungle-900/40 bg-void-900 overflow-hidden animate-pulse"
        aria-busy="true"
        aria-label="Carregando prévia do link..."
      >
        <span className="flex flex-col sm:flex-row gap-0">
          <span className="sm:w-40 h-24 sm:h-auto bg-jungle-950/60 shrink-0 block" />
          <span className="p-4 flex-1 space-y-2">
            <span className="block h-4 bg-stone-800 rounded w-3/4" />
            <span className="block h-3 bg-stone-800 rounded w-full" />
            <span className="block h-3 bg-stone-800 rounded w-5/6" />
          </span>
        </span>
      </span>
    )
  }

  // ── Error / fallback ─────────────────────────────────────────────────────
  if (error || !preview) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-jungle-400 underline underline-offset-2 hover:text-amber-400 transition-colors"
      >
        {url}
      </a>
    )
  }

  // ── Detect internal wiki / portal links for a special look ───────────────
  const isWikiLink = url.includes('/wiki/')
  const isPortalLink = url.startsWith(
    typeof window !== 'undefined' ? window.location.origin : ''
  )

  return (
    <a
      href={url}
      target={isPortalLink ? '_self' : '_blank'}
      rel="noopener noreferrer"
      className="block my-3 rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden
                 hover:border-jungle-700/60 hover:shadow-soft transition-all group
                 no-underline"
      aria-label={`Abrir link: ${preview.title ?? url}`}
    >
      <span className="flex flex-col sm:flex-row gap-0">
        {/* Thumbnail */}
        {preview.image ? (
          <span className="relative sm:w-44 h-28 sm:h-auto shrink-0 bg-void-950 block overflow-hidden">
            <Image
              src={preview.image}
              alt={preview.title ?? 'Preview'}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          </span>
        ) : isWikiLink ? (
          <span className="sm:w-44 h-28 sm:h-auto shrink-0 bg-jungle-950/60 flex items-center justify-center block">
            <WikiBookIcon size={36} className="text-jungle-700/60" />
          </span>
        ) : null}

        {/* Text */}
        <span className="p-4 flex-1 min-w-0 flex flex-col justify-center gap-1">
          {preview.siteName && (
            <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-600">
              {preview.siteName}
            </span>
          )}
          {preview.title && (
            <span className="text-sm font-semibold text-stone-200 group-hover:text-amber-300 transition-colors line-clamp-2 block">
              {preview.title}
            </span>
          )}
          {preview.description && (
            <span className="text-xs text-stone-500 line-clamp-2 block">
              {preview.description}
            </span>
          )}
          <span className="flex items-center gap-1 text-[10px] text-stone-700 mt-1">
            <ExternalLink size={9} />
            <span className="truncate max-w-[260px]">{url}</span>
          </span>
        </span>
      </span>
    </a>
  )
}
