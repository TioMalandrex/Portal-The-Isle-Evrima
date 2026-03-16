'use client'

/**
 * SoundToggle — small button that lets the user enable / disable UI sound
 * feedback. State is persisted in localStorage via useSoundFeedback.
 *
 * Renders as a compact icon-only button suitable for placement in the
 * site header alongside other utility controls.
 */

import React from 'react'
import { useSoundFeedback } from '@/hooks/useSoundFeedback'

export function SoundToggle() {
  const { enabled, toggle } = useSoundFeedback()

  return (
    <button
      onClick={toggle}
      title={enabled ? 'Desativar sons da interface' : 'Ativar sons da interface'}
      aria-label={enabled ? 'Sons ativados – clique para desativar' : 'Sons desativados – clique para ativar'}
      className={`sound-toggle-btn ${enabled ? 'sound-toggle-on' : 'sound-toggle-off'}`}
    >
      {enabled ? (
        /* Speaker with sound waves */
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
        </svg>
      ) : (
        /* Speaker muted (X) */
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <line x1="23" y1="9" x2="17" y2="15"/>
          <line x1="17" y1="9" x2="23" y2="15"/>
        </svg>
      )}
    </button>
  )
}
