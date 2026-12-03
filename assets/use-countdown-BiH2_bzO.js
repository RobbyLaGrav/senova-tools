var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface UseCountdownOptions {
  /** Count down to this date/timestamp. Mutually exclusive with \`seconds\`. */
  target?: Date | number
  /** Or count down this many seconds from start. */
  seconds?: number
  /** Start running immediately. Default true. */
  autoStart?: boolean
  /** Tick interval in ms. Default 1000 (use 100 for tenths). */
  interval?: number
  onComplete?: () => void
}

export interface CountdownState {
  /** Remaining milliseconds. */
  remaining: number
  days: number
  hours: number
  minutes: number
  seconds: number
  isRunning: boolean
  isComplete: boolean
  start: () => void
  pause: () => void
  reset: (seconds?: number) => void
}

/**
 * A drift-free countdown to a date or for a number of seconds, with start / pause / reset.
 * Time is derived from the clock on each tick, so background tabs stay accurate.
 */
export function useCountdown({ target, seconds, autoStart = true, interval = 1000, onComplete }: UseCountdownOptions): CountdownState {
  const duration = (seconds ?? 0) * 1000
  const targetMs = target === undefined ? null : typeof target === "number" ? target : target.getTime()
  const [remaining, setRemaining] = React.useState(() => (targetMs !== null ? 0 : duration))
  const [isRunning, setRunning] = React.useState(autoStart)
  const endAt = React.useRef<number | null>(null)
  const left = React.useRef(duration)
  const done = React.useRef(onComplete)
  done.current = onComplete

  // Target mode: compute on the client only to stay SSR safe.
  React.useEffect(() => {
    if (targetMs === null) return
    endAt.current = targetMs
    setRemaining(Math.max(0, targetMs - Date.now()))
  }, [targetMs])

  React.useEffect(() => {
    if (!isRunning) return
    if (targetMs === null) endAt.current = Date.now() + left.current
    const tick = () => {
      const r = Math.max(0, (endAt.current ?? 0) - Date.now())
      left.current = r
      setRemaining(r)
      if (r <= 0) { setRunning(false); done.current?.() }
    }
    tick()
    const id = setInterval(tick, interval)
    return () => clearInterval(id)
  }, [isRunning, interval, targetMs])

  const start = React.useCallback(() => { if (left.current > 0 || targetMs !== null) setRunning(true) }, [targetMs])
  const pause = React.useCallback(() => setRunning(false), [])
  const reset = React.useCallback((s?: number) => {
    const ms = s !== undefined ? s * 1000 : duration
    left.current = ms
    setRemaining(targetMs !== null ? Math.max(0, targetMs - Date.now()) : ms)
    setRunning(false)
  }, [duration, targetMs])

  const total = Math.ceil(remaining / 1000)
  return {
    remaining,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    isRunning,
    isComplete: remaining <= 0 && (targetMs !== null || duration > 0) && !isRunning,
    start, pause, reset,
  }
}
`;export{e as default};