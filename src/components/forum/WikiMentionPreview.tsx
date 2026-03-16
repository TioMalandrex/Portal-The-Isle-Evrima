'use client'

/**
 * WikiMentionPreview
 *
 * Renders a [[Dino Name]] mention as an inline link with a floating hover card
 * showing the wiki article summary, category, and diet type.
 *
 * Usage (inside a ReactMarkdown `components` map after preprocessing the
 * Markdown to convert [[Name]] → [Name](wiki://Name)):
 *
 *   components={{
 *     a: ({ href, children }) => {
 *       if (href?.startsWith('wiki://')) {
 *         const name = decodeURIComponent(href.slice(7))
 *         return <WikiMentionPreview name={name}>{children}</WikiMentionPreview>
 *       }
 *       ...
 *     }
 *   }}
 */

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { WikiBookIcon, LeafIcon, ClawIcon } from '@/components/ui/DinoIcons'

interface WikiArticleMeta {
  title:    string
  slug:     string
  category: string
  summary?: string | null
  dietType?: string | null
  weight?:  number | null
  patchVersion?: string | null
}

interface WikiMentionPreviewProps {
  name: string
  children?: React.ReactNode
}

const CATEGORY_LABELS: Record<string, string> = {
  dinosaur: '🦕 Dinossauro',
  plant:    '🌿 Planta',
  mechanic: '⚙️ Mecânica',
  location: '🗺️ Local',
  guide:    '📋 Guia',
}

const DIET_LABELS: Record<string, string> = {
  S1: 'Herbívoro S1', S2: 'Herbívoro S2', S3: 'Herbívoro S3',
  C1: 'Carnívoro C1', C2: 'Carnívoro C2', C3: 'Carnívoro C3',
  OMN: 'Omnívoro', PISC: 'Piscívoro',
}

function isCarnivore(diet?: string | null) {
  return diet?.startsWith('C') ?? false
}

export function WikiMentionPreview({ name, children }: WikiMentionPreviewProps) {
  const [meta,    setMeta]    = useState<WikiArticleMeta | null>(null)
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)
  const [fetched, setFetched] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleMouseEnter() {
    timeoutRef.current = setTimeout(() => setVisible(true), 120)
    if (!fetched) {
      setLoading(true)
      setFetched(true)
      fetch(`/api/wiki/mention?q=${encodeURIComponent(name)}`)
        .then((r) => r.json())
        .then((data: WikiArticleMeta & { error?: string }) => {
          if (!data.error) setMeta(data)
        })
        .catch(() => {/* no-op */})
        .finally(() => setLoading(false))
    }
  }

  function handleMouseLeave() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setVisible(false)
  }

  // Cleanup on unmount
  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }, [])

  const displaySlug = meta?.slug ?? name.toLowerCase().replace(/\s+/g, '-')

  return (
    <span
      className="wiki-mention-wrapper"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={`/wiki/${displaySlug}`}
        className="wiki-mention-link"
        aria-label={`Ver artigo da wiki: ${name}`}
      >
        <WikiBookIcon size={12} className="inline-block mr-0.5 opacity-70" />
        {children ?? name}
      </Link>

      {/* Floating hover card */}
      {visible && (
        <span className="wiki-mention-card glass-panel" role="tooltip" aria-live="polite">
          {loading ? (
            <span className="wiki-mention-loading">
              <span className="wiki-mention-skeleton" style={{ width: '60%' }} />
              <span className="wiki-mention-skeleton" style={{ width: '90%' }} />
            </span>
          ) : meta ? (
            <>
              <span className="wiki-mention-card-header">
                <span className="wiki-mention-title">{meta.title}</span>
                {meta.category && (
                  <span className="badge badge-wiki text-[9px]">
                    {CATEGORY_LABELS[meta.category] ?? meta.category}
                  </span>
                )}
              </span>

              {meta.dietType && (
                <span className="wiki-mention-diet">
                  {isCarnivore(meta.dietType)
                    ? <ClawIcon  size={10} className="text-red-500/70" />
                    : <LeafIcon  size={10} className="text-jungle-400/70" />}
                  {DIET_LABELS[meta.dietType] ?? meta.dietType}
                </span>
              )}

              {meta.summary && (
                <span className="wiki-mention-summary">{meta.summary}</span>
              )}

              <span className="wiki-mention-cta">
                <WikiBookIcon size={9} /> Ver artigo →
              </span>
            </>
          ) : (
            <span className="wiki-mention-not-found">
              Artigo não encontrado na wiki.
            </span>
          )}
        </span>
      )}
    </span>
  )
}
