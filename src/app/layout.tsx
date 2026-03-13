import React from 'react'

// Minimal root layout required by Next.js App Router.
// Each route group ((frontend) and (payload)) provides its own <html>/<body>
// via their group-level layouts, enabling the "multiple root layouts" pattern.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
