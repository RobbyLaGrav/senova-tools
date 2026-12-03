var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { composeRenderProps } from "react-aria-components"
import { RotateCw } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-media-query"

type Phase = "idle" | "pulling" | "armed" | "refreshing"

interface PullToRefreshContextValue {
  /** True while \`onRefresh\` is pending. */
  isRefreshing: boolean
  /** Start a refresh (same as pulling past the threshold). Ignored while one is running. */
  refresh: () => Promise<void>
}

const PullToRefreshContext = React.createContext<PullToRefreshContextValue | null>(null)

/** Read the nearest PullToRefresh's state, e.g. to put your own refresh control in a header. */
export function usePullToRefresh() {
  const ctx = React.useContext(PullToRefreshContext)
  if (!ctx) throw new Error("usePullToRefresh must be used inside <PullToRefresh>")
  return ctx
}

export interface PullToRefreshProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Called once the pull passes the threshold (or the refresh button is pressed). Return a promise to hold the spinner until it settles. */
  onRefresh: () => Promise<unknown> | void
  /** The scrolling content. */
  children: React.ReactNode
  /** Pull distance in px (after resistance) that triggers a refresh. Default 64. */
  threshold?: number
  /** The furthest the content can be pulled, in px. Default 128. */
  maxPull?: number
  /** Rendered above the scroll area and inside the refresh context: a nav bar with a PullToRefreshButton fits here. */
  header?: React.ReactNode
  /** Built-in floating refresh button: "fine-pointer" (default, hidden on touch screens), "always" or "never" (when you place a PullToRefreshButton yourself). */
  showButton?: "fine-pointer" | "always" | "never"
  /** Text shown briefly after a refresh finishes. Default "Updated just now". */
  updatedLabel?: React.ReactNode
  /** Accessible name of the scroll region. Default "Content". */
  scrollLabel?: string
  /** Class for the scroll container. */
  scrollClassName?: string
  isDisabled?: boolean
}

const HOLD = 56

/** Rubber-band resistance: follows the finger at first, then slows towards \`max\`. */
function resist(d: number, max: number) {
  if (d <= 0) return 0
  return max * (1 - 1 / ((d * 0.9) / max + 1))
}

/**
 * Wraps a scroll container so pulling down at the top refreshes it, with a spinner that follows the pull, holds while
 * \`onRefresh\` is pending and springs back. Touch and pointer gestures; a refresh button and live announcements cover keyboard and screen-reader users.
 */
export function PullToRefresh({
  onRefresh,
  children,
  threshold = 64,
  maxPull = 128,
  header,
  showButton = "fine-pointer",
  updatedLabel = "Updated just now",
  scrollLabel = "Content",
  scrollClassName,
  isDisabled,
  className,
  ...props
}: PullToRefreshProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [pull, setPull] = React.useState(0)
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [dragging, setDragging] = React.useState(false)
  const [updated, setUpdated] = React.useState(0)
  const [announce, setAnnounce] = React.useState("")
  const reduced = usePrefersReducedMotion()
  const busy = React.useRef(false)
  const mounted = React.useRef(true)
  const pullRef = React.useRef(0)
  const onRefreshRef = React.useRef(onRefresh)
  onRefreshRef.current = onRefresh

  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const setPullBoth = React.useCallback((v: number) => {
    pullRef.current = v
    setPull(v)
  }, [])

  const refresh = React.useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setPhase("refreshing")
    setPullBoth(HOLD)
    setUpdated(0)
    setAnnounce("Refreshing")
    try {
      await onRefreshRef.current()
    } finally {
      busy.current = false
      if (mounted.current) {
        setPhase("idle")
        setPullBoth(0)
        setUpdated(Date.now())
        setAnnounce(typeof updatedLabel === "string" ? updatedLabel : "Updated")
      }
    }
  }, [setPullBoth, updatedLabel])

  // Hide the "Updated just now" pill after a moment.
  React.useEffect(() => {
    if (!updated) return
    const t = window.setTimeout(() => setUpdated(0), 2200)
    return () => window.clearTimeout(t)
  }, [updated])

  // Gesture tracking shared by touch and pointer input.
  const track = React.useRef<{ y: number; x: number; decided: boolean; pulling: boolean } | null>(null)
  const suppressClick = React.useRef(false)

  const begin = React.useCallback(
    (x: number, y: number) => {
      const el = scrollRef.current
      if (!el || busy.current || isDisabled || el.scrollTop > 0) return false
      track.current = { x, y, decided: false, pulling: false }
      return true
    },
    [isDisabled],
  )

  /** Returns true when the move belongs to the pull (so the caller should prevent native scrolling). */
  const move = React.useCallback(
    (x: number, y: number) => {
      const t = track.current
      if (!t) return false
      const dy = y - t.y
      const dx = x - t.x
      if (!t.decided) {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return false
        t.decided = true
        t.pulling = dy > 0 && Math.abs(dy) > Math.abs(dx) && (scrollRef.current?.scrollTop ?? 1) <= 0
        if (!t.pulling) {
          track.current = null
          return false
        }
        setDragging(true)
      }
      const p = resist(dy, maxPull)
      setPullBoth(p)
      setPhase(p >= threshold ? "armed" : "pulling")
      return true
    },
    [maxPull, threshold, setPullBoth],
  )

  const end = React.useCallback(() => {
    const t = track.current
    track.current = null
    if (!t?.pulling) return
    setDragging(false)
    suppressClick.current = pullRef.current > 8
    if (pullRef.current >= threshold) void refresh()
    else {
      setPhase("idle")
      setPullBoth(0)
    }
  }, [threshold, refresh, setPullBoth])

  // Touch: native listeners so touchmove can be non-passive and stop the page's own overscroll.
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onStart = (e: TouchEvent) => {
      if (e.touches.length === 1) begin(e.touches[0]!.clientX, e.touches[0]!.clientY)
    }
    const onMove = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (touch && move(touch.clientX, touch.clientY) && e.cancelable) e.preventDefault()
    }
    el.addEventListener("touchstart", onStart, { passive: true })
    el.addEventListener("touchmove", onMove, { passive: false })
    el.addEventListener("touchend", end)
    el.addEventListener("touchcancel", end)
    return () => {
      el.removeEventListener("touchstart", onStart)
      el.removeEventListener("touchmove", onMove)
      el.removeEventListener("touchend", end)
      el.removeEventListener("touchcancel", end)
    }
  }, [begin, move, end])

  // Mouse and pen: pointer events with capture once the pull is recognised.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return
    begin(e.clientX, e.clientY)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !track.current) return
    const wasDecided = track.current.decided
    if (move(e.clientX, e.clientY) && !wasDecided) {
      e.currentTarget.setPointerCapture(e.pointerId)
      window.getSelection()?.removeAllRanges()
    }
  }
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return
    end()
  }
  const onClickCapture = (e: React.MouseEvent) => {
    // A drag that ends over a link or button must not also click it.
    if (suppressClick.current) {
      suppressClick.current = false
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const refreshing = phase === "refreshing"
  const progress = Math.min(1, pull / threshold)
  const circ = 2 * Math.PI * 8
  const ctx = React.useMemo(() => ({ isRefreshing: refreshing, refresh }), [refreshing, refresh])
  const hint = refreshing ? "Refreshing…" : phase === "armed" ? "Release to refresh" : "Pull to refresh"

  return (
    <PullToRefreshContext.Provider value={ctx}>
      <div {...props} data-phase={phase} className={cn("relative flex min-h-0 flex-col overflow-hidden", className)}>
        {header}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {/* Indicator: sits above the content and slides down with the pull. */}
          <div
            aria-hidden
            className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-1", !dragging && "transition-[transform,opacity] duration-500 ease-spring")}
            style={{ transform: \`translateY(\${pull - 44}px)\`, opacity: refreshing ? 1 : progress }}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full border bg-popover text-muted-foreground shadow-md transition-[color,scale] duration-200",
                (phase === "armed" || refreshing) && "text-primary",
                phase === "armed" && "scale-110",
              )}
            >
              <svg viewBox="0 0 20 20" className={cn("size-5", refreshing && "animate-spin")} style={refreshing ? undefined : { transform: \`rotate(\${reduced ? 0 : pull * 3}deg)\` }}>
                <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2.25" />
                <circle
                  cx="10"
                  cy="10"
                  r="8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeDasharray={\`\${(refreshing ? 0.3 : progress * 0.85) * circ} \${circ}\`}
                  transform="rotate(-90 10 10)"
                />
              </svg>
            </span>
            {/* Without motion the spinner can't spin, so say what is happening. */}
            {reduced && pull > 0 ? <span className="rounded-full bg-popover px-2 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm">{hint}</span> : null}
          </div>

          {updated ? (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-2 z-10 flex justify-center">
              <span className="animate-slide-in-top rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background shadow-md">{updatedLabel}</span>
            </div>
          ) : null}

          {showButton !== "never" ? (
            <div className="absolute right-2 top-2 z-20">
              <PullToRefreshButton hideOnTouch={showButton === "fine-pointer"} variant="outline" className="bg-popover/90 shadow-sm backdrop-blur" />
            </div>
          ) : null}

          <div
            ref={scrollRef}
            role="region"
            aria-label={scrollLabel}
            aria-busy={refreshing || undefined}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClickCapture={onClickCapture}
            className={cn(
              "h-full overflow-y-auto overscroll-y-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              dragging ? "select-none" : "transition-transform duration-500 ease-spring",
              scrollClassName,
            )}
            style={{ transform: pull ? \`translateY(\${pull}px)\` : undefined }}
          >
            {children}
          </div>
        </div>
        <span className="sr-only" role="status" aria-live="polite">{announce}</span>
      </div>
    </PullToRefreshContext.Provider>
  )
}

export interface PullToRefreshButtonProps extends Omit<ButtonProps, "children"> {
  /** Optional visible label after the icon, e.g. "Refresh". */
  children?: React.ReactNode
  /** On touch screens (coarse pointers), where pulling is the natural gesture, hide it visually but keep it for screen readers and keyboards. Default true. */
  hideOnTouch?: boolean
}

/** A refresh button wired to the surrounding PullToRefresh: the keyboard and desktop alternative to pulling. The icon spins while refreshing. */
export function PullToRefreshButton({ hideOnTouch = true, variant = "ghost", size = "icon-sm", className, children, ...props }: PullToRefreshButtonProps) {
  const { isRefreshing, refresh } = usePullToRefresh()
  return (
    <Button
      aria-label={children ? undefined : isRefreshing ? "Refreshing" : "Refresh"}
      {...props}
      variant={variant}
      size={size}
      onPress={(e) => {
        props.onPress?.(e)
        void refresh()
      }}
      className={composeRenderProps(className, (c) => cn(hideOnTouch && "pointer-coarse:not-data-[focus-visible]:sr-only", c))}
    >
      <RotateCw className={cn(isRefreshing && "animate-spin")} />
      {children}
    </Button>
  )
}
`;export{e as default};