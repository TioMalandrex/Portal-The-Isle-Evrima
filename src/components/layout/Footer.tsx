import React from 'react'
import Link from 'next/link'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-jungle-800/40 bg-void-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded border border-jungle-700/60 bg-jungle-900 flex items-center justify-center">
                <span className="font-serif font-bold text-amber-500 text-sm">T</span>
              </div>
              <span className="font-serif font-bold text-stone-300 text-sm">Portal The Isle</span>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed max-w-[200px]">
              Hub da comunidade brasileira e LATAM de The Isle: Evrima. Fórum, notícias e muito mais.
            </p>
          </div>

          {/* Nav */}
          <div>
            <h3 className="text-[11px] font-semibold text-stone-500 uppercase tracking-widest mb-3">
              Navegação
            </h3>
            <ul className="space-y-2">
              {[
                { href: '/noticias', label: 'Notícias' },
                { href: '/servidores', label: 'Servidores' },
                { href: '/forum', label: 'Fórum' },
                { href: '/wiki', label: 'Evrimapedia' },
                { href: '/forum/novo', label: 'Criar Tópico' },
                { href: '/noticias/submeter', label: 'Submeter Notícia' },
                { href: '/entrar', label: 'Entrar com Discord' },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-stone-500 hover:text-jungle-400 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-[11px] font-semibold text-stone-500 uppercase tracking-widest mb-3">
              Informações
            </h3>
            <ul className="space-y-2">
              <li className="text-xs text-stone-600">Projeto da comunidade, sem fins lucrativos</li>
              <li className="text-xs text-stone-600">Não afiliado com Afterthought LLC</li>
              <li className="text-xs text-stone-600">The Isle® é marca registrada de seus donos</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-jungle-900/40 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-stone-600">
            © {year} Portal The Isle LATAM — Feito com ❤️ pela comunidade PT-BR
          </p>
          <p className="text-xs text-stone-700">The Isle: Evrima</p>
        </div>
      </div>
    </footer>
  )
}
