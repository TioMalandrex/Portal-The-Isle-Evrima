export const dynamic = 'force-dynamic'

import React from 'react'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Clock, User } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { WikiBookIcon } from '@/components/ui/DinoIcons'

// ─── Types ────────────────────────────────────────────────────────────────────

type WikiArticleDoc = {
  id: string | number
  title: string
  slug: string
  category: string
  summary?: string
  content?: unknown
  thumbnail?: unknown
  growthTime?: number
  dietType?: string
  weight?: number
  baseDamage?: number
  bleedRate?: number
  relatedForumTopicId?: string
  patchVersion?: string
  authorName?: string
  updatedAt: string
  tags?: { tag: string }[]
  contributors?: { userId?: string; userName?: string }[]
}

const CATEGORY_LABELS: Record<string, string> = {
  dinosaur: '🦕 Dinossauro',
  plant:    '🌿 Planta',
  mechanic: '⚙️ Mecânica',
  location: '🗺️ Mapa / Local',
  guide:    '📋 Guia',
}

const DIET_LABELS: Record<string, string> = {
  S1: 'Herbívoro (S1)', S2: 'Herbívoro (S2)', S3: 'Herbívoro (S3)',
  C1: 'Carnívoro (C1)', C2: 'Carnívoro (C2)', C3: 'Carnívoro (C3)',
  OMN: 'Omnívoro', PISC: 'Piscívoro',
}

/** Map dietType to CSS theme class for the stats table container. */
function dietThemeClass(dt: string | undefined): string {
  if (!dt) return 'dino-stats-default'
  if (['C1', 'C2', 'C3'].includes(dt)) return 'dino-stats-carnivore'
  if (['S1', 'S2', 'S3'].includes(dt)) return 'dino-stats-herbivore'
  if (dt === 'OMN') return 'dino-stats-omnivore'
  if (dt === 'PISC') return 'dino-stats-piscivore'
  return 'dino-stats-default'
}

/** Diet-class badge label and icon. */
function DietBadge({ dietType }: { dietType?: string }) {
  if (!dietType) return null
  const icons: Record<string, string> = {
    S1: '🌿', S2: '🌿', S3: '🌿',
    C1: '🦷', C2: '🦷', C3: '🦷',
    OMN: '🍃', PISC: '🐟',
  }
  const icon = icons[dietType] ?? '—'
  const label = DIET_LABELS[dietType] ?? dietType
  return (
    <span className="diet-class-badge">
      {icon} {label}
    </span>
  )
}

interface PageProps {
  params: Promise<{ slug: string }>
}

// ─── Lexical rich-text renderer (re-used from news article pattern) ───────────

function renderNodes(nodes: unknown[]): React.ReactNode[] {
  return nodes.map((node, i) => {
    const n = node as Record<string, unknown>
    if (n.type === 'text') {
      let text: React.ReactNode = String(n.text ?? '')
      if ((n.format as number) & 1) text = <strong key={i}>{text}</strong>
      if ((n.format as number) & 2) text = <em key={i}>{text}</em>
      return <React.Fragment key={i}>{text}</React.Fragment>
    }
    if (n.type === 'paragraph') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <p key={i}>{children}</p>
    }
    if (n.type === 'heading') {
      const tag = (n.tag as string) ?? 'h2'
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      if (tag === 'h1') return <h1 key={i}>{children}</h1>
      if (tag === 'h2') return <h2 key={i}>{children}</h2>
      return <h3 key={i}>{children}</h3>
    }
    if (n.type === 'quote') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <blockquote key={i}>{children}</blockquote>
    }
    if (n.type === 'list') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return (n.tag as string) === 'ol' || (n.listType as string) === 'number'
        ? <ol key={i}>{children}</ol>
        : <ul key={i}>{children}</ul>
    }
    if (n.type === 'listitem') {
      const children = Array.isArray(n.children) ? renderNodes(n.children as unknown[]) : []
      return <li key={i}>{children}</li>
    }
    if (Array.isArray(n.children) && n.children.length) {
      return <React.Fragment key={i}>{renderNodes(n.children as unknown[])}</React.Fragment>
    }
    return null
  })
}

function RichText({ content }: { content: unknown }) {
  if (!content || typeof content !== 'object') return null
  const root = (content as Record<string, unknown>).root as Record<string, unknown> | undefined
  if (!root || !Array.isArray(root.children)) return null
  return <div className="isle-prose">{renderNodes(root.children as unknown[])}</div>
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function WikiArticlePage({ params }: PageProps) {
  const { slug } = await params
  let article: WikiArticleDoc | null = null

  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'wiki-articles',
      where: {
        and: [
          { slug: { equals: slug } },
          { status: { equals: 'published' } },
        ],
      },
      limit: 1,
    })
    article = result.docs[0] as unknown as WikiArticleDoc | null
  } catch {
    notFound()
  }

  if (!article) notFound()

  const imgUrl = (() => {
    if (article.thumbnail && typeof article.thumbnail === 'object' && 'url' in article.thumbnail) {
      return (article.thumbnail as { url?: string }).url
    }
    return undefined
  })()

  const updatedStr = new Date(article.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

  const isDino = article.category === 'dinosaur'

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      {/* Back */}
      <Link
        href="/wiki"
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-6"
      >
        <ArrowLeft size={14} /> Evrimapedia
      </Link>

      <article className={`card p-6 sm:p-8${isDino ? ` wiki-article-dino ${dietThemeClass(article.dietType)}` : ''}`}>
        {/* Thumbnail */}
        {imgUrl && (
          <div className="relative w-full h-48 sm:h-64 rounded-lg overflow-hidden mb-6 -mt-2 bg-void-950">
            <Image src={imgUrl} alt={article.title} fill className="object-cover" />
          </div>
        )}

        {/* Category badge */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className={isDino && article.dietType ? 'badge badge-diet' : 'badge badge-wiki'}>
            <WikiBookIcon size={9} /> {CATEGORY_LABELS[article.category] ?? article.category}
          </span>
          {article.patchVersion && (
            <span className="badge badge-neutral">v{article.patchVersion}</span>
          )}
        </div>

        {/* Title */}
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-4 leading-snug">
          {article.title}
        </h1>

        {/* Meta bar */}
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-jungle-900/40 mb-6 text-[11px] text-stone-600">
          {article.authorName && (
            <span className="flex items-center gap-1.5">
              <User size={10} /> {article.authorName}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock size={10} /> Atualizado em {updatedStr}
          </span>
        </div>

        {/* Dino stats table (only for dinosaur articles) */}
        {isDino && (
          <div className={`dino-stats-table ${dietThemeClass(article.dietType)}`}>
            <div className="dino-stats-table-header">
              <span className="dino-stats-table-title">Estatísticas</span>
              <DietBadge dietType={article.dietType} />
            </div>

            {/* Diet class stage indicators (S1–S3 for herbivores, C1–C3 for carnivores) */}
            {article.dietType && ['S1', 'S2', 'S3', 'C1', 'C2', 'C3'].includes(article.dietType) && (
              <div className="flex items-center gap-1.5 px-4 py-2 border-b"
                style={{ borderColor: 'var(--stats-border)' }}>
                <span className="text-[9px] uppercase tracking-widest mr-1"
                  style={{ color: 'var(--stats-badge-text)', opacity: 0.6 }}>
                  Classe
                </span>
                {(['S1', 'S2', 'S3'].includes(article.dietType)
                  ? ['S1', 'S2', 'S3']
                  : ['C1', 'C2', 'C3']
                ).map((stage) => (
                  <span
                    key={stage}
                    className="diet-class-badge"
                    style={
                      article.dietType === stage
                        ? { opacity: 1, fontWeight: 800 }
                        : { opacity: 0.3 }
                    }
                  >
                    {stage}
                  </span>
                ))}
              </div>
            )}

            {[
              { icon: '⚖️', label: 'Peso adulto',          value: article.weight     ? `${article.weight} kg`          : null },
              { icon: '🕐', label: 'Crescimento',          value: article.growthTime ? `${article.growthTime} min`      : null },
              { icon: '⚔️', label: 'Dano base',            value: article.baseDamage != null ? String(article.baseDamage) : null },
              { icon: '🩸', label: 'Taxa de sangramento',  value: article.bleedRate  != null ? String(article.bleedRate)  : null },
            ].filter((r) => r.value != null).map((row) => (
              <div key={row.label} className="dino-stats-row">
                <span className="dino-stats-row-icon">{row.icon}</span>
                <span className="dino-stats-row-label">{row.label}</span>
                <span className="dino-stats-row-value">{row.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Rich text content */}
        <RichText content={article.content} />

        {/* Summary fallback */}
        {!article.content && article.summary && (
          <p className="text-stone-400 text-sm leading-relaxed">{article.summary}</p>
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-6 pt-5 border-t border-jungle-900/40">
            {article.tags.map((t, i) => (
              <span key={i} className="badge badge-neutral text-[10px]">{t.tag}</span>
            ))}
          </div>
        )}

        {/* Forum origin link */}
        {article.relatedForumTopicId && (
          <div className="mt-6 pt-5 border-t border-jungle-900/40">
            <Link
              href={`/forum/${article.relatedForumTopicId}`}
              className="inline-flex items-center gap-1.5 text-xs text-jungle-400 hover:text-jungle-300 transition-colors"
            >
              💬 Discussão original no Fórum →
            </Link>
          </div>
        )}

        {/* Contributors */}
        {article.contributors && article.contributors.length > 0 && (
          <div className="mt-4 text-[10px] text-stone-600">
            Colaboradores:{' '}
            {article.contributors
              .map((c) => c.userName ?? c.userId ?? 'Desconhecido')
              .join(', ')}
          </div>
        )}
      </article>
    </div>
  )
}
