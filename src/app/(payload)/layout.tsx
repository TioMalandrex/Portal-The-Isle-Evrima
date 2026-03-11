import React from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin — Portal The Isle LATAM',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
