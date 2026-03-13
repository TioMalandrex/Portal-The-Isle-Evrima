import React from 'react'
import type { Metadata } from 'next'
import '@/app/globals.css'
import { Providers } from '@/components/Providers'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: {
    template: '%s | Portal The Isle LATAM',
    default: 'Portal The Isle LATAM',
  },
  description: 'O hub da comunidade brasileira e LATAM de The Isle: Evrima. Fórum, notícias e guias — tudo em português.',
  keywords: ['The Isle', 'Evrima', 'LATAM', 'Brasil', 'fórum', 'notícias', 'dinossauro', 'sobrevivência'],
  openGraph: {
    title: 'Portal The Isle LATAM',
    description: 'Hub da comunidade PT-BR de The Isle: Evrima.',
    type: 'website',
  },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col bg-void-950">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
