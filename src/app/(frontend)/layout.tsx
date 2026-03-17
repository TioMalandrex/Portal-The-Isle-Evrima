import React from 'react'
import type { Metadata } from 'next'
import Script from 'next/script'
import '@/app/globals.css'
import { Providers } from '@/components/Providers'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { PageTransition } from '@/components/layout/PageTransition'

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
  const umamiId  = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
  const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_URL ?? 'https://analytics.umami.is/script.js'

  return (
    <html lang="pt-BR" className="dark">
      <body>
        {/* Umami analytics — privacy-focused, no cookies.
            Requires NEXT_PUBLIC_UMAMI_WEBSITE_ID env var to activate.
            Deactivated by default — set the env var to enable it. */}
        {umamiId && (
          <Script
            src={umamiUrl}
            data-website-id={umamiId}
            strategy="afterInteractive"
          />
        )}
        <Providers>
          <div className="min-h-screen flex flex-col bg-void-950">
            <Header />
            <main className="flex-1">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
