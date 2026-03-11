import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/Providers'

export const metadata: Metadata = {
  title: 'Portal The Isle LATAM',
  description: 'O hub centralizado da comunidade latino-americana de The Isle: Evrima. Servidores, notícias e fórum.',
  keywords: ['The Isle', 'Evrima', 'LATAM', 'servidores', 'Brasil', 'Argentina'],
  openGraph: {
    title: 'Portal The Isle LATAM',
    description: 'Descubra servidores, leia as últimas notícias e participe do fórum.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
