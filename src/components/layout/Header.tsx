'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSession, signIn, signOut } from 'next-auth/react'
import { Menu, X, ChevronDown, LogOut, User, Server, Plus } from 'lucide-react'

export function Header() {
  const { data: session, status } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const navLinks = [
    { href: '/servidores', label: 'Servidores' },
    { href: '/noticias', label: 'Notícias' },
    { href: '/forum', label: 'Fórum' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-charcoal-700 bg-charcoal-900/95 backdrop-blur-sm shadow-soft">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-jungle-500 flex items-center justify-center text-charcoal-900 font-bold text-sm group-hover:bg-jungle-400 transition-colors">
              TI
            </div>
            <span className="hidden sm:block font-bold text-white text-sm leading-tight">
              Portal The Isle
              <span className="block text-jungle-500 text-xs font-normal">LATAM</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-300 hover:text-jungle-400 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {status === 'loading' ? (
              <div className="w-24 h-8 rounded bg-charcoal-700 animate-pulse" />
            ) : session ? (
              <>
                <Link
                  href="/cadastrar-servidor"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-jungle-600 hover:bg-jungle-500 text-white transition-colors"
                >
                  <Plus size={14} />
                  Cadastrar Servidor
                </Link>
                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-charcoal-700 transition-colors"
                  >
                    {session.user?.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name ?? 'Avatar'}
                        width={28}
                        height={28}
                        className="rounded-full"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-charcoal-600 flex items-center justify-center">
                        <User size={14} className="text-gray-400" />
                      </div>
                    )}
                    <span className="hidden sm:block text-xs text-gray-300 max-w-[100px] truncate">
                      {session.user?.name}
                    </span>
                    <ChevronDown size={12} className="text-gray-500" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-charcoal-700 bg-charcoal-800 shadow-soft-lg py-1 z-50">
                      <Link
                        href="/meus-servidores"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-charcoal-700 hover:text-white transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <Server size={14} />
                        Meus Servidores
                      </Link>
                      <Link
                        href="/cadastrar-servidor"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-charcoal-700 hover:text-white transition-colors sm:hidden"
                        onClick={() => setProfileOpen(false)}
                      >
                        <Plus size={14} />
                        Cadastrar Servidor
                      </Link>
                      <hr className="my-1 border-charcoal-700" />
                      <button
                        onClick={() => { setProfileOpen(false); signOut() }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-charcoal-700 transition-colors"
                      >
                        <LogOut size={14} />
                        Sair
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={() => signIn('discord')}
                className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium bg-[#5865F2] hover:bg-[#4752c4] text-white transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 71 55" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.44077 45.4204 0.52529C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.52529C25.5141 0.44359 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.5502 44.3433C53.9057 44.6363 54.2779 44.9293 54.6529 45.2082C54.7816 45.304 54.7732 45.5041 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978ZM23.7259 37.3253C20.2276 37.3253 17.3451 34.1136 17.3451 30.1693C17.3451 26.225 20.1717 23.0133 23.7259 23.0133C27.308 23.0133 30.1626 26.2532 30.1066 30.1693C30.1066 34.1136 27.28 37.3253 23.7259 37.3253ZM47.3178 37.3253C43.8196 37.3253 40.9371 34.1136 40.9371 30.1693C40.9371 26.225 43.7636 23.0133 47.3178 23.0133C50.9 23.0133 53.7545 26.2532 53.6986 30.1693C53.6986 34.1136 50.9 37.3253 47.3178 37.3253Z"/>
                </svg>
                Entrar com Discord
              </button>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-1.5 rounded hover:bg-charcoal-700 text-gray-300 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-charcoal-700 bg-charcoal-900">
          <nav className="px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-2 px-3 rounded text-sm text-gray-300 hover:bg-charcoal-700 hover:text-white transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
