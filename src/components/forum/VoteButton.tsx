'use client'

/**
 * VoteButton — upvote / downvote control for forum posts and replies.
 *
 * Calls POST /api/forum/[slug]/vote with { value: 1 | -1, replyId? }.
 * Shows the current net vote count and highlights the active vote.
 * Plays sound feedback when a vote is cast (if the user has enabled sounds).
 */

import React, { useState } from 'react'
import { useSoundFeedback } from '@/hooks/useSoundFeedback'

interface VoteButtonProps {
  /** Forum post slug */
  postSlug: string
  /** If provided, the vote targets the reply instead of the post */
  replyId?: string
  /** Initial net vote count */
  initialCount?: number
  /** Whether the current user has already voted (1 = up, -1 = down, 0 = none) */
  initialVote?: 1 | -1 | 0
  /** Whether the user is authenticated */
  isAuthenticated?: boolean
}

export function VoteButton({
  postSlug,
  replyId,
  initialCount = 0,
  initialVote  = 0,
  isAuthenticated = false,
}: VoteButtonProps) {
  const [count, setCount]   = useState(initialCount)
  const [myVote, setMyVote] = useState<1 | -1 | 0>(initialVote)
  const [loading, setLoading] = useState(false)
  const { play: playSound } = useSoundFeedback()

  async function castVote(value: 1 | -1) {
    if (!isAuthenticated || loading) return
    setLoading(true)
    try {
      const body: Record<string, unknown> = { value }
      if (replyId) body.replyId = replyId

      const res  = await fetch(`/api/forum/${postSlug}/vote`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      const data = await res.json() as { voteValue?: 1 | -1 | 0; error?: string }
      if (!res.ok) return

      const newVote = data.voteValue ?? 0
      // Recalculate displayed count based on vote delta
      setCount((prev) => prev - myVote + newVote)
      setMyVote(newVote as 1 | -1 | 0)
      playSound('vote')
    } finally {
      setLoading(false)
    }
  }

  const baseBtn =
    'inline-flex items-center justify-center w-6 h-6 rounded transition-colors disabled:opacity-40'

  return (
    <div className="vote-widget" title={isAuthenticated ? undefined : 'Entre para votar'}>
      {/* Upvote */}
      <button
        className={`${baseBtn} ${myVote === 1 ? 'vote-active-up' : 'vote-inactive'}`}
        onClick={() => castVote(1)}
        disabled={!isAuthenticated || loading}
        aria-label="Upvote"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <path d="M5 1L9 9H1L5 1Z" />
        </svg>
      </button>

      {/* Score */}
      <span className={`vote-score ${count > 0 ? 'vote-score-pos' : count < 0 ? 'vote-score-neg' : 'vote-score-zero'}`}>
        {count > 0 ? '+' : ''}{count}
      </span>

      {/* Downvote */}
      <button
        className={`${baseBtn} ${myVote === -1 ? 'vote-active-down' : 'vote-inactive'}`}
        onClick={() => castVote(-1)}
        disabled={!isAuthenticated || loading}
        aria-label="Downvote"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <path d="M5 9L1 1H9L5 9Z" />
        </svg>
      </button>
    </div>
  )
}
