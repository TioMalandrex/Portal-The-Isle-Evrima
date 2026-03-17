'use client'

/**
 * useSoundFeedback — User-activatable sound feedback hook.
 *
 * Uses the Web Audio API to synthesise ultra-light UI sounds without any
 * external dependency (no howler, no tone.js). The user preference is stored
 * in localStorage under the key "isle_sound_enabled" (default: false).
 *
 * Available sounds:
 *   - "reply"   : short ascending ping (reply posted)
 *   - "vote"    : quick double-tick (vote cast)
 *   - "notify"  : gentle jungle chime (notification arrival)
 */

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'isle_sound_enabled'

// ─── Low-level Web Audio synth helpers ────────────────────────────────────────

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    return new (window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)()
  } catch {
    return null
  }
}

function playTone(
  ctx: AudioContext,
  type: OscillatorType,
  frequency: number,
  startTime: number,
  duration: number,
  volume = 0.08,
) {
  const osc  = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.type = type
  osc.frequency.setValueAtTime(frequency, startTime)

  // Quick fade-in / fade-out envelope
  gain.gain.setValueAtTime(0, startTime)
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  osc.start(startTime)
  osc.stop(startTime + duration + 0.01)
}

// ─── Sound definitions ────────────────────────────────────────────────────────

function synthReply(ctx: AudioContext) {
  const t = ctx.currentTime
  playTone(ctx, 'sine', 520, t,        0.12, 0.06)
  playTone(ctx, 'sine', 660, t + 0.07, 0.16, 0.06)
}

function synthVote(ctx: AudioContext) {
  const t = ctx.currentTime
  playTone(ctx, 'square', 880, t,         0.06, 0.04)
  playTone(ctx, 'square', 1100, t + 0.05, 0.06, 0.04)
}

function synthNotify(ctx: AudioContext) {
  const t = ctx.currentTime
  playTone(ctx, 'sine', 440, t,        0.18, 0.07)
  playTone(ctx, 'sine', 550, t + 0.1,  0.18, 0.07)
  playTone(ctx, 'sine', 660, t + 0.22, 0.22, 0.07)
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export type SoundEvent = 'reply' | 'vote' | 'notify'

export function useSoundFeedback() {
  const [enabled, setEnabled] = useState<boolean>(false)

  // Read preference from localStorage after hydration
  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(STORAGE_KEY) === 'true')
    } catch {
      // localStorage unavailable (SSR / private browsing)
    }
  }, [])

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev
      try { localStorage.setItem(STORAGE_KEY, String(next)) } catch { /* noop */ }
      return next
    })
  }, [])

  const play = useCallback(
    (event: SoundEvent) => {
      if (!enabled) return
      const ctx = getAudioContext()
      if (!ctx) return

      // Resume suspended context (browsers require a user gesture first)
      const run = () => {
        if (event === 'reply')  synthReply(ctx)
        if (event === 'vote')   synthVote(ctx)
        if (event === 'notify') synthNotify(ctx)
      }

      if (ctx.state === 'suspended') {
        ctx.resume().then(run).catch(() => { /* noop */ })
      } else {
        run()
      }
    },
    [enabled],
  )

  return { enabled, toggle, play }
}
