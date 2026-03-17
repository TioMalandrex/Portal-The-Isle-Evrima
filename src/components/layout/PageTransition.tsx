'use client'

import React, { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/**
 * PageTransition — "Deep Forest" entrance animation.
 *
 * Wraps the page content with a CSS-only animation that triggers on every
 * route change:  opacity 0 → 1  +  subtle blur 6px → 0  +  translateY 8px → 0.
 * The fog-vignette element adds a persistent atmospheric jungle-corner gradient
 * that reinforces the "limited jungle visibility" concept.
 *
 * No new npm dependencies required — uses only CSS `@keyframes deepForestEnter`
 * defined in globals.css.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname  = usePathname()
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return

    // Restart the animation by forcing a reflow between removal and re-add
    el.classList.remove('page-entering')
    void el.offsetWidth          // browser reflow — do NOT remove
    el.classList.add('page-entering')

    const id = window.setTimeout(() => {
      if (wrapperRef.current) wrapperRef.current.classList.remove('page-entering')
    }, 700)

    return () => window.clearTimeout(id)
  }, [pathname])

  return (
    <>
      {/* Persistent jungle fog vignette — pointer-events:none, z-index:5 */}
      <div className="fog-vignette" aria-hidden="true" />
      <div ref={wrapperRef} className="page-entering">
        {children}
      </div>
    </>
  )
}
