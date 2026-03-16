'use client'

/**
 * ReputationBadge
 *
 * Displays the player's life-stage reputation badge based on their accumulated
 * reputationPoints. The tiers mirror the dinosaur life-stage progression in
 * The Isle: Evrima.
 *
 * Tiers:
 *   0  – 49    →  Juvenil         (egg icon, stone-grey)
 *   50 – 199   →  Sub-adulto      (footprint icon, jungle green)
 *   200– 499   →  Adulto          (leaf/claw icon, amber)
 *   500– 999   →  Veterano        (skull icon, blood red)
 *   1000+      →  Apex / Elder    (crown, gold glow)
 *
 * The badge string stored in the DB matches the tier key so it can be used
 * directly without re-computing points.
 */

import React from 'react'

export type ReputationTier =
  | 'juvenile'
  | 'sub-adult'
  | 'adult'
  | 'veteran'
  | 'apex-elder'

export interface ReputationBadgeProps {
  /** Computed tier from DB field */
  badge?: ReputationTier | string | null
  /** Raw points – used to derive tier when badge field is absent */
  points?: number | null
  /** Show numeric points alongside the tier label */
  showPoints?: boolean
  /** Compact single-emoji mode for tight spaces (reply list) */
  compact?: boolean
}

// ─── Tier configuration ──────────────────────────────────────────────────────

const TIERS: {
  key:    ReputationTier
  min:    number
  max:    number
  label:  string
  emoji:  string
  cls:    string
}[] = [
  { key: 'juvenile',   min: 0,    max: 49,   label: 'Juvenil',    emoji: '🥚', cls: 'rep-juvenile'   },
  { key: 'sub-adult',  min: 50,   max: 199,  label: 'Sub-adulto', emoji: '🦎', cls: 'rep-sub-adult'  },
  { key: 'adult',      min: 200,  max: 499,  label: 'Adulto',     emoji: '🦕', cls: 'rep-adult'      },
  { key: 'veteran',    min: 500,  max: 999,  label: 'Veterano',   emoji: '💀', cls: 'rep-veteran'    },
  { key: 'apex-elder', min: 1000, max: Infinity, label: 'Apex Elder', emoji: '👑', cls: 'rep-apex'   },
]

export function tierFromPoints(points: number): (typeof TIERS)[number] {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (points >= TIERS[i].min) return TIERS[i]
  }
  return TIERS[0]
}

export function tierFromBadge(badge: string): (typeof TIERS)[number] {
  return TIERS.find((t) => t.key === badge) ?? TIERS[0]
}

// ─── Component ───────────────────────────────────────────────────────────────

export function ReputationBadge({
  badge,
  points,
  showPoints = false,
  compact    = false,
}: ReputationBadgeProps) {
  // Resolve tier
  let tier: (typeof TIERS)[number]
  if (badge) {
    tier = tierFromBadge(badge)
  } else if (points !== undefined && points !== null) {
    tier = tierFromPoints(points)
  } else {
    tier = TIERS[0]
  }

  if (compact) {
    return (
      <span
        className={`rep-badge-compact ${tier.cls}`}
        title={`${tier.label}${points !== null && points !== undefined ? ` (${points} pts)` : ''}`}
        aria-label={`Reputação: ${tier.label}`}
      >
        {tier.emoji}
      </span>
    )
  }

  return (
    <span
      className={`rep-badge ${tier.cls}`}
      title={showPoints && points !== null && points !== undefined
        ? `${tier.label} – ${points} pontos de reputação`
        : `Reputação: ${tier.label}`}
      aria-label={`Reputação: ${tier.label}`}
    >
      <span className="rep-badge-emoji">{tier.emoji}</span>
      <span className="rep-badge-label">{tier.label}</span>
      {showPoints && points !== null && points !== undefined && (
        <span className="rep-badge-pts">{points} pts</span>
      )}
    </span>
  )
}
