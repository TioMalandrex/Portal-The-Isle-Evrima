import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { PrismaClient } from '@prisma/client'
import { AlertTriangle, Newspaper, Users, Zap, ChevronRight, BookOpen } from 'lucide-react'

const prisma = new PrismaClient()

export async function DashboardView() {
  let pendingNewsCount = 0
  let pendingReportsCount = 0
  let newUsersCount = 0
  let wikiCandidatesCount = 0

  try {
    const payload = await getPayload({ config })

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [newsResult, reportsCount, usersCount, wikiResult] = await Promise.all([
      payload.find({
        collection: 'news',
        where: { approvalStatus: { equals: 'pending' } },
        limit: 0,
        overrideAccess: true,
      }),
      prisma.forumReport.count({ where: { status: 'PENDING' } }),
      prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      payload.find({
        collection: 'forum-posts',
        where: {
          and: [
            { isWikiCandidate: { equals: true } },
            { deletedAt: { exists: false } },
          ],
        },
        limit: 0,
        overrideAccess: true,
      }),
    ])

    pendingNewsCount = newsResult.totalDocs
    pendingReportsCount = reportsCount
    newUsersCount = usersCount
    wikiCandidatesCount = wikiResult.totalDocs
  } catch {
    // DB unavailable during build; display zeros
  }

  return (
    <div
      style={{
        padding: '2rem',
        maxWidth: '1200px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '0.5rem',
        }}
      >
        <div
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: '#4ade80',
            boxShadow: '0 0 8px #4ade80',
            flexShrink: 0,
          }}
        />
        <h1
          style={{
            fontSize: '1.6rem',
            fontWeight: 800,
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          Centro de Comando
        </h1>
      </div>

      <p
        style={{
          marginBottom: '2rem',
          opacity: 0.55,
          fontSize: '0.9rem',
          paddingLeft: '1.5rem',
        }}
      >
        Portal The Isle LATAM — visão em tempo real da comunidade
      </p>

      {/* ── Stat Cards ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        {/* Denúncias — red alert */}
        <StatCard
          title="Denúncias Pendentes"
          value={pendingReportsCount}
          description="Relatórios do fórum aguardando ação"
          accentColor="#ef4444"
          glowColor="rgba(239,68,68,0.15)"
          borderColor="rgba(239,68,68,0.35)"
          Icon={AlertTriangle}
          href="/admin/collections/forum-posts"
          urgent={pendingReportsCount > 0}
        />

        {/* Novos Usuários — green gradient */}
        <StatCard
          title="Novos Usuários"
          value={newUsersCount}
          description="Registros nos últimos 7 dias"
          accentColor="#4ade80"
          glowColor="rgba(45,90,61,0.2)"
          borderColor="rgba(74,222,128,0.3)"
          Icon={Users}
          href="/admin/collections/payload-users"
        />

        {/* Notícias — editorial amber */}
        <StatCard
          title="Notícias para Aprovação"
          value={pendingNewsCount}
          description="Envios aguardando revisão editorial"
          accentColor="#f59e0b"
          glowColor="rgba(245,158,11,0.12)"
          borderColor="rgba(245,158,11,0.3)"
          Icon={Newspaper}
          href="/admin/collections/news"
        />

        {/* Wiki Candidatos — teal */}
        <StatCard
          title="Candidatos à Wiki"
          value={wikiCandidatesCount}
          description="Tópicos aguardando conversão para artigo"
          accentColor="#22d3ee"
          glowColor="rgba(34,211,238,0.10)"
          borderColor="rgba(34,211,238,0.28)"
          Icon={BookOpen}
          href="/admin/collections/forum-posts"
          urgent={wikiCandidatesCount > 0}
        />
      </div>

      {/* ── Quick Access ── */}
      <div
        style={{
          padding: '1.25rem 1.5rem',
          borderRadius: '12px',
          background: 'rgba(45,90,61,0.08)',
          border: '1px solid rgba(45,90,61,0.25)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.85rem',
            fontSize: '0.78rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#4ade80',
          }}
        >
          <Zap size={13} />
          Acesso Rápido
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          {[
            { label: 'Notícias', href: '/admin/collections/news' },
            { label: 'Wiki', href: '/admin/collections/wiki-articles' },
            { label: 'Fórum', href: '/admin/collections/forum-posts' },
            { label: 'Servidores', href: '/admin/collections/servers' },
            { label: 'Mídia', href: '/admin/collections/media' },
            { label: 'Usuários', href: '/admin/collections/payload-users' },
          ].map(({ label, href }) => (
            <a
              key={href}
              href={href}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                fontSize: '0.82rem',
                fontWeight: 500,
                color: 'inherit',
                textDecoration: 'none',
                transition: 'background 0.12s, border-color 0.12s',
              }}
            >
              {label}
              <ChevronRight size={12} style={{ opacity: 0.5 }} />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  description,
  accentColor,
  glowColor,
  borderColor,
  Icon,
  href,
  urgent = false,
}: {
  title: string
  value: number
  description: string
  accentColor: string
  glowColor: string
  borderColor: string
  Icon: React.ComponentType<{ size?: number; color?: string; style?: React.CSSProperties }>
  href?: string
  urgent?: boolean
}) {
  const card = (
    <div
      className="isle-dashboard-card"
      style={{
        padding: '1.5rem',
        borderRadius: '12px',
        background: `linear-gradient(135deg, ${glowColor} 0%, rgba(255,255,255,0.02) 100%)`,
        border: `1px solid ${borderColor}`,
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Accent glow blob */}
      <div
        style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: accentColor,
          opacity: 0.07,
          filter: 'blur(20px)',
          pointerEvents: 'none',
        }}
      />

      {/* Icon badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          background: `rgba(${hexToRgb(accentColor)}, 0.15)`,
          marginBottom: '1rem',
          border: `1px solid rgba(${hexToRgb(accentColor)}, 0.2)`,
        }}
      >
        <Icon size={18} color={accentColor} />
      </div>

      {/* Value */}
      <div
        style={{
          fontSize: '3rem',
          fontWeight: 800,
          lineHeight: 1,
          color: accentColor,
          letterSpacing: '-0.03em',
          display: 'flex',
          alignItems: 'baseline',
          gap: '0.3rem',
        }}
      >
        {value}
        {urgent && value > 0 && (
          <span
            style={{
              fontSize: '0.6rem',
              fontWeight: 700,
              background: '#ef4444',
              color: '#fff',
              padding: '2px 6px',
              borderRadius: '4px',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              verticalAlign: 'middle',
            }}
          >
            Urgente
          </span>
        )}
      </div>

      {/* Title */}
      <div
        style={{
          fontWeight: 600,
          marginTop: '0.5rem',
          fontSize: '0.95rem',
          letterSpacing: '-0.01em',
        }}
      >
        {title}
      </div>

      {/* Description */}
      <div
        style={{
          marginTop: '0.3rem',
          fontSize: '0.78rem',
          opacity: 0.55,
        }}
      >
        {description}
      </div>
    </div>
  )

  if (href) {
    return (
      <a href={href} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
        {card}
      </a>
    )
  }

  return card
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return '255,255,255'
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`
}

