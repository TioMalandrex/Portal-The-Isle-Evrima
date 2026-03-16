/**
 * DinoIcons — custom themed SVG icons for The Isle portal.
 *
 * These replace generic UI icons (eye, message, lock, etc.) with
 * dinosaur-aesthetic equivalents aligned with the "Deep Forest" UX theme.
 *
 * All icons accept standard SVG props (className, width, height, etc.)
 * and default to the current text colour via `currentColor`.
 */

import React from 'react'

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number
}

function base(size: number, props: React.SVGProps<SVGSVGElement>): React.SVGProps<SVGSVGElement> & { width: number; height: number } {
  return { width: size, height: size, fill: 'currentColor', viewBox: '0 0 24 24', ...props }
}

// ── Footprint ─────────────────────────────────────────────────────────────
// Used as a thematic "views" or "activity" counter icon.
export function FootprintIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Visualizações">
      {/* Heel pad */}
      <ellipse cx="12" cy="17" rx="3.5" ry="2.5" opacity=".85" />
      {/* Three toe pads */}
      <ellipse cx="7.5"  cy="11.5" rx="2"   ry="2.8"  transform="rotate(-20 7.5 11.5)"  opacity=".8" />
      <ellipse cx="12"   cy="9.5"  rx="2"   ry="3"                                       opacity=".8" />
      <ellipse cx="16.5" cy="11.5" rx="2"   ry="2.8"  transform="rotate(20 16.5 11.5)"  opacity=".8" />
    </svg>
  )
}

// ── Leaf ──────────────────────────────────────────────────────────────────
// Used for herbivore / nature-related categories (Guias, Dicas).
export function LeafIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Folha">
      <path d="M17 8C8 10 5.9 16.17 3.82 19.34L5.71 21c1-1.16 1.96-1.55 3.29-1.09 3.5 1.23 7.12-.52 9-3.69C20 13 21 7 17 8zm-5 9.5c-2.5 0-4.5-2-4.5-4.5S9.5 8.5 12 8.5s4.5 2 4.5 4.5-2 4.5-4.5 4.5z" />
      <path d="M12 8.5c0 0-1.5 3-1.5 5s1.5 2 1.5 2" stroke="currentColor" strokeWidth=".8" fill="none" opacity=".7" />
    </svg>
  )
}

// ── Claw ──────────────────────────────────────────────────────────────────
// Used for carnivore / combat categories (Bugs, Clãs).
export function ClawIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Garra">
      <path d="M8 4 C6 8 7 14 12 18 C9 13 11 8 14 6 C11 10 12 14 16 17 C14 12 16 7 19 5 L18 4 C15 7 13 11 14 15 C11 11 10 7 12 4 Z" />
    </svg>
  )
}

// ── DinoSkull ─────────────────────────────────────────────────────────────
// Used for locked / closed threads.
export function DinoSkullIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Tópico fechado">
      <path d="M12 3C8.13 3 5 6.13 5 10c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h1v2h4v-2h1c.55 0 1-.45 1-1v-1.26C17.81 14.47 19 12.38 19 10c0-3.87-3.13-7-7-7z" opacity=".9" />
      {/* Eye sockets */}
      <circle cx="9.5"  cy="10" r="1.5" fill="var(--bg, #0a0a0a)" />
      <circle cx="14.5" cy="10" r="1.5" fill="var(--bg, #0a0a0a)" />
      {/* Teeth */}
      <path d="M10 17v2h1v-2m2 0v2h1v-2" stroke="var(--bg, #0a0a0a)" strokeWidth=".8" fill="none" />
    </svg>
  )
}

// ── DinoEgg ───────────────────────────────────────────────────────────────
// Used for new / unread posts (hatching potential).
export function DinoEggIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Novo">
      <ellipse cx="12" cy="13" rx="7" ry="8.5" opacity=".9" />
      <path d="M8 10 Q10 8 12 10 Q14 12 16 10" stroke="var(--bg, #0a0a0a)" strokeWidth="1.2" fill="none" opacity=".7" />
    </svg>
  )
}

// ── WikiBook ──────────────────────────────────────────────────────────────
// Used for wiki-related UI elements.
export function WikiBookIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Wiki">
      <path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z" />
    </svg>
  )
}

// ── ThumbUp (dino paw) ────────────────────────────────────────────────────
// Used for upvote / reputation interactions.
export function PawUpIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} aria-label="Curtir">
      {/* Main paw pad */}
      <ellipse cx="12" cy="16" rx="5" ry="4" opacity=".9" />
      {/* Toe pads */}
      <circle cx="7.5"  cy="10.5" r="1.8" opacity=".8" />
      <circle cx="10.5" cy="8.5"  r="1.8" opacity=".8" />
      <circle cx="13.5" cy="8.5"  r="1.8" opacity=".8" />
      <circle cx="16.5" cy="10.5" r="1.8" opacity=".8" />
    </svg>
  )
}
