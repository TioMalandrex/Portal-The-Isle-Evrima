import React from 'react'
import Link from 'next/link'
import { ArrowRight, Server, Newspaper, MessageSquare, Globe } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ServerCard } from '@/components/ui/ServerCard'
import { NewsCard } from '@/components/ui/NewsCard'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

async function getFeaturedServers() {
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'servers',
      where: { status: { equals: 'active' } },
      sort: '-isFeatured',
      limit: 6,
    })
    return docs
  } catch {
    return []
  }
}

async function getLatestNews() {
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'news',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 3,
    })
    return docs
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [servers, news] = await Promise.all([getFeaturedServers(), getLatestNews()])

  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-charcoal-700">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-charcoal-900 via-charcoal-950 to-charcoal-900" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(57,255,20,0.06)_0%,transparent_60%)]" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="max-w-2xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-jungle-500/40 bg-jungle-500/10 text-jungle-400 text-xs font-medium mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-jungle-400 animate-pulse" />
                The Isle: Evrima — Comunidade LATAM
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
                Encontre seu servidor,{' '}
                <span className="text-jungle-400">jogue agora</span>
              </h1>
              <p className="text-base sm:text-lg text-gray-400 mb-8 leading-relaxed">
                Hub centralizado para a comunidade latino-americana de The Isle: Evrima. Descubra servidores, leia notícias traduzidas e participe do fórum.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/servidores"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white font-medium text-sm transition-colors shadow-green-glow hover:shadow-[0_0_20px_rgba(57,255,20,0.4)]"
                >
                  <Server size={16} />
                  Ver Servidores
                  <ArrowRight size={14} />
                </Link>
                <Link
                  href="/noticias"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-charcoal-600 hover:border-charcoal-500 bg-charcoal-800 hover:bg-charcoal-700 text-gray-300 font-medium text-sm transition-colors"
                >
                  <Newspaper size={16} />
                  Últimas Notícias
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-b border-charcoal-700 bg-charcoal-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xl font-bold text-jungle-400">{servers.length}+</div>
                <div className="text-xs text-gray-500">Servidores Ativos</div>
              </div>
              <div>
                <div className="text-xl font-bold text-jungle-400">🇧🇷🇦🇷🇨🇱</div>
                <div className="text-xs text-gray-500">Regiões LATAM</div>
              </div>
              <div>
                <div className="text-xl font-bold text-jungle-400">24/7</div>
                <div className="text-xs text-gray-500">Monitoramento</div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Servers */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Server size={18} className="text-jungle-400" />
                Servidores em Destaque
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Servidores online agora</p>
            </div>
            <Link
              href="/servidores"
              className="flex items-center gap-1 text-xs text-jungle-400 hover:text-jungle-300 transition-colors"
            >
              Ver todos <ArrowRight size={12} />
            </Link>
          </div>

          {servers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {servers.map((server) => (
                <ServerCard
                  key={String(server.id)}
                  id={String(server.id)}
                  name={server.name}
                  region={server.region}
                  currentPlayers={server.currentPlayers ?? 0}
                  maxPlayers={server.maxPlayers}
                  map={server.map ?? undefined}
                  status={server.status as 'active' | 'pending' | 'offline' | 'banned'}
                  description={server.description ?? undefined}
                  isFeatured={server.isFeatured ?? false}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Server size={32} className="text-gray-600" />}
              title="Nenhum servidor ativo ainda"
              description="Seja o primeiro a cadastrar seu servidor!"
              action={{ href: '/cadastrar-servidor', label: 'Cadastrar Servidor' }}
            />
          )}
        </section>

        {/* Latest News */}
        <section className="border-t border-charcoal-700 bg-charcoal-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Newspaper size={18} className="text-jungle-400" />
                  Últimas Notícias
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">DevBlogs e atualizações traduzidas</p>
              </div>
              <Link
                href="/noticias"
                className="flex items-center gap-1 text-xs text-jungle-400 hover:text-jungle-300 transition-colors"
              >
                Ver todas <ArrowRight size={12} />
              </Link>
            </div>

            {news.length > 0 ? (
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
            ) : (
              <EmptyState
                icon={<Newspaper size={32} className="text-gray-600" />}
                title="Nenhuma notícia publicada ainda"
                description="Fique ligado! Em breve teremos DevBlogs e Patch Notes traduzidos."
              />
            )}
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-charcoal-700">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="text-center text-lg font-bold text-white mb-8">
              Por que usar o Portal?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  icon: <Globe size={24} className="text-jungle-400" />,
                  title: 'Servidores LATAM',
                  desc: 'Encontre servidores perto de você com ping baixo. Filtro por região: 🇧🇷 BR, 🇦🇷 AR, 🇨🇱 CL e mais.',
                },
                {
                  icon: <Newspaper size={24} className="text-jungle-400" />,
                  title: 'Notícias Traduzidas',
                  desc: 'DevBlogs e Patch Notes do The Isle em português para você ficar sempre atualizado.',
                },
                {
                  icon: <MessageSquare size={24} className="text-jungle-400" />,
                  title: 'Fórum da Comunidade',
                  desc: 'Tire dúvidas, faça sugestões e conheça outros jogadores da comunidade LATAM.',
                },
              ].map((feature) => (
                <div key={feature.title} className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-6">
                  <div className="mb-3">{feature.icon}</div>
                  <h3 className="font-semibold text-white text-sm mb-2">{feature.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: { href: string; label: string }
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3">{icon}</div>
      <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
      <p className="text-xs text-gray-600 mb-4">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
        >
          {action.label}
        </Link>
      )}
    </div>
  )
}
