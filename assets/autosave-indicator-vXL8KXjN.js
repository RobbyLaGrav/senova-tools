var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { AlertCircle, CloudCheck, LoaderCircle, RotateCcw, WifiOff } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type AutosaveStatus = "idle" | "saving" | "saved" | "offline" | "error"

export interface UseAutosaveOptions<T> {
  /** Quiet time after the last change before saving, in ms. Default 1000. */
  delay?: number
  /** Automatic retries after a failed save, with doubling waits, before showing the error. Default 2. */
  retries?: number
  /** First retry wait in ms (then 2x, 4x...). Default 1000. */
  retryDelay?: number
  /** Force offline (e.g. from your own connectivity check). Defaults to the browser's online state. */
  offline?: boolean
  /** Equality check that decides whether there is anything to save. Default Object.is. */
  isEqual?: (a: T, b: T) => boolean
  /** Turn autosave off (e.g. while the form is invalid). Changes are kept as unsaved. */
  enabled?: boolean
}

export interface AutosaveState {
  status: AutosaveStatus
  /** When the last successful save finished (ms since epoch), or null. */
  lastSavedAt: number | null
  /** The last save error, cleared on the next success. */
  error: unknown
  /** True while there are changes not yet saved. */
  isDirty: boolean
  /** Try again now after an error (resets the retry count). */
  retry: () => void
  /** Save now, skipping the debounce (also re-saves an unchanged value). */
  saveNow: () => void
}

function useOnline() {
  const [online, setOnline] = React.useState(true)
  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener("online", update)
    window.addEventListener("offline", update)
    return () => {
      window.removeEventListener("online", update)
      window.removeEventListener("offline", update)
    }
  }, [])
  return online
}

/**
 * Debounced autosave for a value: calls \`save(value)\` after \`delay\` ms of quiet, retries failures, waits while offline
 * and saves as soon as the connection is back. Returns the status for <AutosaveIndicator />. The initial value is not saved.
 */
export function useAutosave<T>(value: T, save: (value: T) => Promise<unknown> | unknown, options: UseAutosaveOptions<T> = {}): AutosaveState {
  const { delay = 1000, retries = 2, retryDelay = 1000, isEqual = Object.is, enabled = true } = options
  const browserOnline = useOnline()
  const offline = options.offline ?? !browserOnline
  const [status, setStatus] = React.useState<AutosaveStatus>("idle")
  const [lastSavedAt, setLastSavedAt] = React.useState<number | null>(null)
  const [error, setError] = React.useState<unknown>(null)
  const [isDirty, setDirty] = React.useState(false)

  const latest = React.useRef({ value, save, isEqual, offline, retries, retryDelay, enabled })
  latest.current = { value, save, isEqual, offline, retries, retryDelay, enabled }
  const saved = React.useRef(value)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const inFlight = React.useRef(false)
  const queued = React.useRef(false)
  const attempt = React.useRef(0)
  const mounted = React.useRef(true)

  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])

  const run = React.useCallback(async (force = false) => {
    clearTimeout(timer.current)
    const l = latest.current
    if (!l.enabled) return
    if (!force && l.isEqual(l.value, saved.current)) {
      setDirty(false)
      return
    }
    if (l.offline) {
      setStatus("offline")
      return
    }
    if (inFlight.current) {
      // Save again once the current request settles, with whatever is newest then.
      queued.current = true
      return
    }
    const v = l.value
    inFlight.current = true
    setStatus("saving")
    try {
      await l.save(v)
      if (!mounted.current) return
      inFlight.current = false
      attempt.current = 0
      saved.current = v
      setError(null)
      setLastSavedAt(Date.now())
      const changed = !latest.current.isEqual(latest.current.value, v)
      if (changed || queued.current) {
        queued.current = false
        setDirty(changed)
        if (changed) timer.current = setTimeout(() => run(), 0)
        else setStatus("saved")
      } else {
        setDirty(false)
        setStatus("saved")
      }
    } catch (e) {
      if (!mounted.current) return
      inFlight.current = false
      queued.current = false
      setError(e)
      if (attempt.current < latest.current.retries && !latest.current.offline) {
        const wait = latest.current.retryDelay * 2 ** attempt.current
        attempt.current += 1
        timer.current = setTimeout(() => run(true), wait)
      } else {
        attempt.current = 0
        setStatus(latest.current.offline ? "offline" : "error")
      }
    }
  }, [])

  // Debounce changes.
  React.useEffect(() => {
    if (isEqual(value, saved.current)) return
    setDirty(true)
    if (!enabled) return
    if (offline) {
      setStatus("offline")
      return
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => run(), delay)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delay, enabled])

  // Going offline shows the state; coming back online saves what's waiting.
  React.useEffect(() => {
    if (offline) {
      if (!inFlight.current) setStatus("offline")
      clearTimeout(timer.current)
      return
    }
    setStatus((s) => (s === "offline" ? (lastSavedAt ? "saved" : "idle") : s))
    if (!isEqual(latest.current.value, saved.current)) run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offline])

  const retry = React.useCallback(() => {
    attempt.current = 0
    run(true)
  }, [run])
  const saveNow = React.useCallback(() => {
    attempt.current = 0
    run(true)
  }, [run])

  return { status, lastSavedAt, error, isDirty, retry, saveNow }
}

/** Short relative time for a save stamp: "just now", "2 min ago", "3 h ago", or a date. */
export function formatSavedAgo(at: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 45) return "just now"
  const m = Math.round(s / 60)
  if (m < 60) return \`\${m} min ago\`
  const h = Math.round(m / 60)
  if (h < 24) return \`\${h} h ago\`
  return \`on \${new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}\`
}

function useNow(active: boolean, interval: number) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [active, interval])
  return now
}

export const autosaveIndicatorVariants = cva("inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap font-medium transition-colors [&_svg]:shrink-0", {
  variants: {
    appearance: {
      plain: "",
      pill: "rounded-full border bg-background px-2.5 shadow-xs",
    },
    size: {
      sm: "h-6 text-xs [&_svg]:size-3.5",
      md: "h-7 text-[13px] [&_svg]:size-4",
    },
    tone: {
      muted: "text-muted-foreground",
      success: "text-muted-foreground",
      warning: "text-warning-foreground dark:text-warning",
      destructive: "text-destructive",
    },
  },
  compoundVariants: [
    { appearance: "pill", tone: "warning", className: "border-warning/40 bg-warning/10" },
    { appearance: "pill", tone: "destructive", className: "border-destructive/30 bg-destructive/5 pr-1" },
  ],
  defaultVariants: { appearance: "plain", size: "sm", tone: "muted" },
})

export interface AutosaveIndicatorProps extends Omit<React.ComponentProps<"div">, "children">, Omit<VariantProps<typeof autosaveIndicatorVariants>, "tone"> {
  status: AutosaveStatus
  lastSavedAt?: number | null
  /** Shown as a Retry button in the error state. */
  onRetry?: () => void
  /** Whether unsaved changes are waiting (changes the offline wording). Default true. */
  isDirty?: boolean
  /** Text for the idle state (nothing changed yet). Default "All changes saved" when lastSavedAt is set, else nothing. */
  idleLabel?: React.ReactNode
}

/**
 * A small live status for autosaving forms and editors: Saving…, Saved just now / 2 min ago (updates itself), Offline with
 * changes waiting, or Couldn't save with Retry. Feed it \`useAutosave()\`; status changes are announced politely.
 */
export function AutosaveIndicator({ status, lastSavedAt = null, onRetry, isDirty = true, idleLabel, appearance, size, className, ...props }: AutosaveIndicatorProps) {
  const now = useNow(status === "saved" && lastSavedAt != null, 10000)
  const tone = status === "error" ? "destructive" : status === "offline" ? "warning" : status === "saved" ? "success" : "muted"
  let icon: React.ReactNode = null
  let text: React.ReactNode = null
  let spoken = ""
  switch (status) {
    case "saving":
      icon = <LoaderCircle className="animate-spin" />
      text = "Saving…"
      spoken = "Saving"
      break
    case "saved":
      icon = <CloudCheck className="text-success" />
      text = lastSavedAt ? \`Saved \${formatSavedAgo(lastSavedAt, now)}\` : "Saved"
      spoken = "All changes saved"
      break
    case "offline":
      icon = <WifiOff />
      text = isDirty ? "Offline · changes waiting" : "Offline"
      spoken = isDirty ? "Offline. Your changes will save when you reconnect." : "Offline"
      break
    case "error":
      icon = <AlertCircle />
      text = "Couldn't save"
      spoken = "Couldn't save your changes"
      break
    default:
      if (idleLabel || lastSavedAt) {
        icon = <CloudCheck />
        text = idleLabel ?? \`Saved \${formatSavedAgo(lastSavedAt!, now)}\`
      }
  }
  return (
    <div {...props} data-status={status} className={cn(autosaveIndicatorVariants({ appearance, size, tone }), className)}>
      <span role="status" className="sr-only">{spoken}</span>
      {icon ? <span aria-hidden key={status} className="flex animate-fade-in">{icon}</span> : null}
      <span aria-hidden key={\`\${status}-t\`} className="min-w-0 animate-fade-in truncate tabular-nums" title={lastSavedAt && status === "saved" ? new Date(lastSavedAt).toLocaleString() : undefined}>{text}</span>
      {status === "error" && onRetry ? (
        <AriaButton
          onPress={onRetry}
          className="ml-0.5 inline-flex h-5 cursor-default items-center gap-1 rounded-full bg-destructive px-2 text-[11px] font-medium text-destructive-foreground outline-none transition-opacity data-[hovered]:opacity-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-1 [&_svg]:!size-3"
        >
          <RotateCcw /> Retry
        </AriaButton>
      ) : null}
    </div>
  )
}
`;export{e as default};