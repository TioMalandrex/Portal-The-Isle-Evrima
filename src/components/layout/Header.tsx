'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSession, signIn, signOut } from 'next-auth/react'
import { Menu, X, ChevronDown, LogOut, PenSquare, UserCircle } from 'lucide-react'
import { SoundToggle } from '@/components/ui/SoundToggle'

export function Header() {
  const { data: session, status } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const navLinks = [
    { href: '/noticias', label: 'Notícias' },
    { href: '/servidores', label: 'Servidores' },
    { href: '/forum', label: 'Fórum' },
    { href: '/wiki', label: 'Wiki' },
  ]

  const canModerate =
    session?.user?.role === 'MODERATOR' || session?.user?.role === 'ADMIN'

  return (
    <header className="sticky top-0 z-50 w-full border-b border-jungle-800/60 bg-void-950/95 backdrop-blur-sm shadow-soft">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-9 h-9 rounded border border-jungle-700/60 bg-jungle-900 flex items-center justify-center group-hover:border-amber-500/60 group-hover:bg-jungle-800 transition-colors">
              <span className="font-serif font-bold text-amber-500 text-base leading-none">T</span>
            </div>
            <div className="hidden sm:block">
              <div className="font-serif font-bold text-stone-200 text-sm leading-tight tracking-wide">
                Portal The Isle
              </div>
              <div className="text-jungle-400 text-[10px] font-medium tracking-widest uppercase">
                Comunidade PT-BR
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 rounded text-sm text-stone-400 hover:text-stone-200 hover:bg-jungle-900/40 transition-colors font-medium"
              >
                {link.label}
              </Link>
            ))}
            {canModerate && (
              <Link
                href="/painel"
                className="px-4 py-2 rounded text-sm text-amber-500/80 hover:text-amber-400 hover:bg-jungle-900/40 transition-colors font-medium"
              >
                Painel
              </Link>
            )}
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {/* Sound feedback toggle — always visible, no auth required */}
            <SoundToggle />
            {status === 'loading' ? (
              <div className="w-24 h-8 rounded-lg bg-jungle-900/50 animate-pulse" />
            ) : session ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-jungle-800/50 bg-jungle-950/60 hover:border-jungle-700/60 hover:bg-jungle-900/40 transition-colors"
                >
                  {session.user?.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name ?? 'Avatar'}
                      width={26}
                      height={26}
                      className="rounded-full border border-jungle-700/50"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-jungle-800 flex items-center justify-center text-jungle-300 text-xs font-bold">
                      {(session.user?.name ?? '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:block text-xs text-stone-300 font-medium max-w-[90px] truncate">
                    {session.user?.name}
                  </span>
                  <ChevronDown size={12} className="text-stone-500 hidden sm:block" />
                </button>

                {profileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setProfileOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-52 glass-panel shadow-soft-lg z-20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-jungle-900/60">
                        <div className="text-xs text-stone-300 font-semibold truncate">
                          {session.user?.name}
                        </div>
                        <div className="text-[10px] text-stone-500 mt-0.5 truncate">
                          {session.user?.email}
                        </div>
                        <div className="mt-1.5">
                          <span className="badge badge-jungle">
                            {session.user?.role ?? 'USER'}
                          </span>
                        </div>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/perfil"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-300 hover:text-stone-100 hover:bg-jungle-900/30 transition-colors"
                        >
                          <UserCircle size={14} />
                          Meu Perfil
                        </Link>
                        <Link
                          href="/forum/novo"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-300 hover:text-stone-100 hover:bg-jungle-900/30 transition-colors"
                        >
                          <PenSquare size={14} />
                          Novo tópico
                        </Link>
                        <button
                          onClick={() => { setProfileOpen(false); signOut() }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-400 hover:text-blood-400 hover:bg-blood-900/20 transition-colors"
                        >
                          <LogOut size={14} />
                          Sair
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => signIn('discord')}
                className="btn-amber text-xs px-4 py-2"
              >
                <svg width="16" height="16" viewBox="0 0 71 55" fill="currentColor" className="shrink-0">
                  <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.44077 45.4204 0.52529C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.52529C25.5141 0.44359 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.5502 44.3433C53.9057 44.6363 54.2779 44.9293 54.6529 45.2082C54.7816 45.304 54.7732 45.5041 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978ZM23.7259 37.3253C20.2276 37.3253 17.3451 34.1136 17.3451 30.1693C17.3451 26.225 20.1717 23.0133 23.7259 23.0133C27.308 23.0133 30.1626 26.2532 30.1066 30.1693C30.1066 34.1136 27.28 37.3253 23.7259 37.3253ZM47.3178 37.3253C43.8196 37.3253 40.9371 34.1136 40.9371 30.1693C40.9371 26.225 43.7636 23.0133 47.3178 23.0133C50.9 23.0133 53.7545 26.2532 53.6986 30.1693C53.6986 34.1136 50.9 37.3253 47.3178 37.3253Z"/>
                </svg>
                Entrar com Discord
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-1.5 rounded text-stone-400 hover:text-stone-200 hover:bg-jungle-900/30 transition-colors"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-jungle-900/60 bg-void-950">
          <nav className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm text-stone-400 hover:text-stone-200 hover:bg-jungle-900/30 transition-colors font-medium"
              >
                {link.label}
              </Link>
            ))}
            {canModerate && (
              <Link
                href="/painel"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm text-amber-500/80 hover:text-amber-400 hover:bg-jungle-900/30 transition-colors font-medium"
              >
                Painel
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
