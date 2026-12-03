var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Milliseconds left (0 when done). */
  total: number
}

/** Split milliseconds into days/hours/minutes/seconds. */
export function splitDuration(ms: number): CountdownParts {
  const total = Math.max(0, ms)
  const s = Math.floor(total / 1000)
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60, total }
}

/** Live countdown to a date, ticking every second. Returns null until mounted (hydration-safe). */
export function useCountdown(target: Date | string | number, onComplete?: () => void): CountdownParts | null {
  const t = (target instanceof Date ? target : new Date(target)).getTime()
  const [parts, setParts] = React.useState<CountdownParts | null>(null)
  const done = React.useRef(false)
  const cb = React.useRef(onComplete)
  cb.current = onComplete
  React.useEffect(() => {
    done.current = false
    const tick = () => {
      const p = splitDuration(t - Date.now())
      setParts(p)
      if (p.total === 0 && !done.current) { done.current = true; cb.current?.() }
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [t])
  return parts
}

export interface CountdownProps extends Omit<React.ComponentProps<"div">, "children"> {
  target: Date | string | number
  onComplete?: () => void
  /** "tiles": boxed numbers; "inline": compact text like 2d 04:12:09; "minimal": big numbers with labels. */
  variant?: "tiles" | "inline" | "minimal"
  size?: "sm" | "md" | "lg"
  /** Hide the days unit (for countdowns under a day). */
  hideDays?: boolean
  /** Shown when the countdown reaches zero. */
  completedLabel?: React.ReactNode
}

const pad = (n: number) => String(n).padStart(2, "0")

/** Days / hours / minutes / seconds tiles counting down to \`target\`. Screen readers get a single summary label, not every tick. */
export function Countdown({ target, onComplete, variant = "tiles", size = "md", hideDays, completedLabel, className, ...props }: CountdownProps) {
  const parts = useCountdown(target, onComplete)
  const units: [keyof CountdownParts, string][] = [["days", "Days"], ["hours", "Hours"], ["minutes", "Minutes"], ["seconds", "Seconds"]]
  const shown = hideDays ? units.slice(1) : units
  const label = parts ? \`\${parts.days} days, \${parts.hours} hours, \${parts.minutes} minutes remaining\` : "Loading countdown"

  if (parts && parts.total === 0 && completedLabel) {
    return <div data-slot="countdown" className={cn("text-sm font-medium", className)} {...props}>{completedLabel}</div>
  }

  if (variant === "inline") {
    return (
      <span data-slot="countdown" role="timer" aria-label={label} className={cn("inline-flex items-center font-mono text-sm tabular-nums", className)} {...(props as React.ComponentProps<"span">)}>
        <span aria-hidden>
          {parts ? (
            <>
              {!hideDays && parts.days ? \`\${parts.days}d \` : ""}
              {pad(parts.hours)}:{pad(parts.minutes)}:{pad(parts.seconds)}
            </>
          ) : "--:--:--"}
        </span>
      </span>
    )
  }

  const tile = size === "lg" ? "min-w-20 px-3 py-4 text-5xl" : size === "sm" ? "min-w-12 px-2 py-2 text-2xl" : "min-w-16 px-2.5 py-3 text-4xl"
  return (
    <div data-slot="countdown" role="timer" aria-label={label} className={cn("inline-flex items-start", variant === "tiles" ? "gap-2 sm:gap-3" : "gap-5", className)} {...props}>
      {shown.map(([k, l], i) => (
        <React.Fragment key={k}>
          {variant === "minimal" && i > 0 ? <span aria-hidden className={cn("font-light text-muted-foreground/50", size === "lg" ? "text-5xl" : size === "sm" ? "text-2xl" : "text-4xl")}>:</span> : null}
          <div aria-hidden className="flex flex-col items-center gap-2">
            <span
              className={cn(
                "relative overflow-hidden text-center font-semibold tabular-nums tracking-tight",
                variant === "tiles"
                  ? cn("rounded-xl border bg-card shadow-sm before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-border/70", tile)
                  : size === "lg" ? "text-5xl" : size === "sm" ? "text-2xl" : "text-4xl",
              )}
            >
              <span key={parts ? parts[k] : "x"} className="relative inline-block animate-fade-in">{parts ? pad(parts[k] as number) : "--"}</span>
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{l}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  )
}
`;export{e as default};