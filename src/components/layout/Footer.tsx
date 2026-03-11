import React from 'react'
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-charcoal-700 bg-charcoal-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded bg-jungle-500 flex items-center justify-center text-charcoal-900 font-bold text-xs">
                TI
              </div>
              <span className="font-bold text-white text-sm">Portal The Isle LATAM</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Hub centralizado da comunidade latino-americana de The Isle: Evrima.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Navegação
            </h3>
            <ul className="space-y-2">
              {[
                { href: '/servidores', label: 'Servidores' },
                { href: '/noticias', label: 'Notícias' },
                { href: '/forum', label: 'Fórum' },
                { href: '/cadastrar-servidor', label: 'Cadastrar Servidor' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-gray-500 hover:text-jungle-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Informações
            </h3>
            <ul className="space-y-2">
              <li>
                <span className="text-xs text-gray-500">
                  Não afiliado com Afterthought LLC
                </span>
              </li>
              <li>
                <span className="text-xs text-gray-500">
                  The Isle® é marca registrada de seus respectivos donos
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-charcoal-700 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} Portal The Isle LATAM. Feito com ❤️ pela comunidade.
          </p>
          <p className="text-xs text-gray-600">
            The Isle: Evrima
          </p>
        </div>
      </div>
    </footer>
  )
}
