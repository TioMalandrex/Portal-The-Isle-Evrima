import React from 'react'
import Link from 'next/link'
import { ArrowRight, Newspaper, MessageSquare } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { NewsCard } from '@/components/ui/NewsCard'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

async function getLatestNews() {
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'news',
      where: { approvalStatus: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 3,
    })
    return docs
  } catch {
    return []
  }
}

async function getLatestPosts() {
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'forum-posts',
      sort: '-createdAt',
      limit: 5,
    })
    return docs
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [news, posts] = await Promise.all([getLatestNews(), getLatestPosts()])

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative min-h-[85vh] flex items-end overflow-hidden">
          <div className="absolute inset-0 bg-void-950">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_120%,rgba(26,58,42,0.5)_0%,transparent_70%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_30%_at_80%_80%,rgba(13,31,21,0.7)_0%,transparent_60%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-void-950 via-void-950/30 to-void-950/60" />
            <div className="absolute bottom-0 left-0 right-0 h-64"
              style={{ background: 'linear-gradient(to top, rgba(10,10,10,1) 0%, rgba(10,10,10,0.6) 40%, transparent 100%)' }} />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-20 pt-32 sm:pb-28 sm:pt-40 w-full">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-jungle-700/40 bg-jungle-950/60 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-jungle-400 animate-pulse-slow" />
                <span className="text-jungle-300 text-xs font-medium tracking-wide">The Isle: Evrima — Hub PT-BR</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-black text-stone-100 leading-none mb-6">
                Sobreviva.{' '}
                <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #c9a84c 0%, #d9bc70 100%)' }}>
                  Evolua.
                </span>
                {' '}Compartilhe.
              </h1>
              <p className="text-base sm:text-lg text-stone-400 mb-8 leading-relaxed max-w-xl">
                O portal da comunidade brasileira e LATAM de The Isle: Evrima. Notícias, guias e fórum — tudo em português.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/forum" className="btn-primary">
                  <MessageSquare size={15} /> Entrar no Fórum <ArrowRight size={13} />
                </Link>
                <Link href="/noticias" className="btn-ghost">
                  <Newspaper size={15} /> Últimas Notícias
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Latest News */}
        <section className="section-divider">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-1">Últimas Notícias</h2>
                <p className="text-sm text-stone-500">DevBlogs, Patch Notes e novidades da comunidade</p>
              </div>
              <Link href="/noticias" className="hidden sm:flex items-center gap-1 text-sm text-jungle-400 hover:text-jungle-300 transition-colors font-medium">
                Ver todas <ArrowRight size={13} />
              </Link>
            </div>
            {news.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {news.map((item) => (
                  <NewsCard
                    key={String(item.id)}
                    slug={item.slug}
                    title={item.title}
                    summary={item.summary}
                    category={item.category}
                    publishedAt={item.publishedAt ?? undefined}
                    authorName={item.authorName ?? undefined}
                    coverImageUrl={
                      item.coverImage && typeof item.coverImage === 'object' && 'url' in item.coverImage
                        ? (item.coverImage as { url?: string }).url
                        : undefined
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyCard emoji="📰" title="Nenhuma notícia publicada ainda"
                description="Fique ligado — em breve teremos DevBlogs e Patch Notes traduzidos." />
            )}
          </div>
        </section>

        {/* Forum Highlights */}
        <section className="section-divider bg-jungle-950/20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-1">Fórum da Comunidade</h2>
                <p className="text-sm text-stone-500">Discussão Geral e Dicas & Guias</p>
              </div>
              <Link href="/forum" className="hidden sm:flex items-center gap-1 text-sm text-jungle-400 hover:text-jungle-300 transition-colors font-medium">
                Ver tópicos <ArrowRight size={13} />
              </Link>
            </div>
            {posts.length > 0 ? (
              <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
                {posts.map((post, idx) => {
                  const catLabel = post.category === 'geral' ? '💬 Discussão Geral' : '📖 Dicas & Guias'
                  const date = post.createdAt
                    ? new Date(post.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                    : ''
                  return (
                    <Link
                      key={String(post.id)}
                      href={`/forum/${post.slug}`}
                      className={`flex items-center gap-4 px-5 py-3.5 hover:bg-jungle-900/20 transition-colors group ${idx !== posts.length - 1 ? 'border-b border-jungle-900/40' : ''}`}
                    >
                      <div className="w-8 h-8 rounded-full bg-jungle-900 border border-jungle-800/60 flex items-center justify-center text-xs text-jungle-300 font-bold shrink-0 uppercase">
                        {(post.authorName ?? '?').charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-stone-300 group-hover:text-amber-300 transition-colors truncate">{post.title}</div>
                        <div className="text-[10px] text-stone-600 mt-0.5">{catLabel} · {post.authorName ?? 'Anônimo'} · {date}</div>
                      </div>
                      <ArrowRight size={12} className="text-stone-700 group-hover:text-jungle-400 shrink-0 transition-colors" />
                    </Link>
                  )
                })}
              </div>
            ) : (
              <EmptyCard emoji="💬" title="Nenhum tópico ainda"
                description="Seja o primeiro a iniciar uma discussão na comunidade!"
                action={{ href: '/forum/novo', label: 'Criar Tópico' }} />
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/forum" className="btn-primary text-sm"><MessageSquare size={14} />Entrar no Fórum</Link>
              <Link href="/forum/novo" className="btn-ghost text-sm">+ Novo Tópico</Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-divider">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 text-center">
            <h2 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-3">Faça parte da comunidade</h2>
            <p className="text-stone-500 text-sm mb-8 max-w-md mx-auto leading-relaxed">
              Entre com sua conta do Discord e comece a interagir: crie tópicos, comente notícias e submeta conteúdo.
            </p>
            <Link href="/entrar" className="btn-amber inline-flex">
              <svg width="18" height="18" viewBox="0 0 71 55" fill="currentColor">
                <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.44077 45.4204 0.52529C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.52529C25.5141 0.44359 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.5502 44.3433C53.9057 44.6363 54.2779 44.9293 54.6529 45.2082C54.7816 45.304 54.7732 45.5041 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978ZM23.7259 37.3253C20.2276 37.3253 17.3451 34.1136 17.3451 30.1693C17.3451 26.225 20.1717 23.0133 23.7259 23.0133C27.308 23.0133 30.1626 26.2532 30.1066 30.1693C30.1066 34.1136 27.28 37.3253 23.7259 37.3253ZM47.3178 37.3253C43.8196 37.3253 40.9371 34.1136 40.9371 30.1693C40.9371 26.225 43.7636 23.0133 47.3178 23.0133C50.9 23.0133 53.7545 26.2532 53.6986 30.1693C53.6986 34.1136 50.9 37.3253 47.3178 37.3253Z"/>
              </svg>
              Entrar com Discord — É grátis
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

function EmptyCard({ emoji, title, description, action }: {
  emoji: string; title: string; description: string; action?: { href: string; label: string }
}) {
  return (
    <div className="card flex flex-col items-center justify-center py-14 text-center">
      <span className="text-3xl mb-3">{emoji}</span>
      <p className="text-sm font-semibold text-stone-400 mb-1">{title}</p>
      <p className="text-xs text-stone-600 mb-4 max-w-xs">{description}</p>
      {action && <Link href={action.href} className="btn-primary text-xs">{action.label}</Link>}
    </div>
  )
}
