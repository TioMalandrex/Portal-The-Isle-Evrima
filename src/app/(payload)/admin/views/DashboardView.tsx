import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function DashboardView() {
  let pendingNewsCount = 0
  let pendingReportsCount = 0
  let newUsersCount = 0

  try {
    const payload = await getPayload({ config })

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [newsResult, reportsCount, usersCount] = await Promise.all([
      payload.find({
        collection: 'news',
        where: { approvalStatus: { equals: 'pending' } },
        limit: 0,
        overrideAccess: true,
      }),
      prisma.forumReport.count({ where: { status: 'PENDING' } }),
      prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    ])

    pendingNewsCount = newsResult.totalDocs
    pendingReportsCount = reportsCount
    newUsersCount = usersCount
  } catch {
    // DB unavailable during build; display zeros
  }

  return (
    <div
      style={{
        padding: '2rem',
        maxWidth: '1200px',
      }}
    >
      <h1
        style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          marginBottom: '0.5rem',
        }}
      >
        Bem-vindo ao Painel — Portal The Isle LATAM
      </h1>
      <p
        style={{
          marginBottom: '2rem',
          opacity: 0.7,
          fontSize: '0.95rem',
        }}
      >
        Visão geral das atividades recentes da comunidade.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
        }}
      >
        <StatCard
          title="Notícias para Aprovação"
          value={pendingNewsCount}
          description="Envios aguardando revisão"
          accentColor="#f59e0b"
          href="/admin/collections/news"
        />
        <StatCard
          title="Denúncias Pendentes"
          value={pendingReportsCount}
          description="Relatórios do fórum"
          accentColor="#ef4444"
          href="/admin/collections/forum-posts"
        />
        <StatCard
          title="Novos Usuários"
          value={newUsersCount}
          description="Registros nos últimos 7 dias"
          accentColor="#3b82f6"
          href="/admin/collections/payload-users"
        />
      </div>

      <div
        style={{
          marginTop: '2.5rem',
          padding: '1.25rem',
          borderRadius: '0.5rem',
          background: 'var(--theme-elevation-50)',
          border: '1px solid var(--theme-elevation-150)',
          fontSize: '0.875rem',
          opacity: 0.8,
        }}
      >
        <strong>Atalhos rápidos:</strong>{' '}
        <a href="/admin/collections/news" style={{ marginRight: '1rem' }}>
          Notícias
        </a>
        <a href="/admin/collections/forum-posts" style={{ marginRight: '1rem' }}>
          Fórum
        </a>
        <a href="/admin/collections/servers" style={{ marginRight: '1rem' }}>
          Servidores
        </a>
        <a href="/admin/collections/media">Mídia</a>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  description,
  accentColor,
  href,
}: {
  title: string
  value: number
  description: string
  accentColor: string
  href?: string
}) {
  const card = (
    <div
      style={{
        padding: '1.5rem',
        borderRadius: '0.5rem',
        background: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-elevation-150)',
        borderLeft: `4px solid ${accentColor}`,
        transition: 'box-shadow 0.15s',
      }}
    >
      <div
        style={{
          fontSize: '2.75rem',
          fontWeight: 800,
          lineHeight: 1,
          color: accentColor,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontWeight: 600,
          marginTop: '0.5rem',
          fontSize: '1rem',
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: '0.25rem',
          fontSize: '0.8rem',
          opacity: 0.65,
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
