import React from 'react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
