var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { useId } from "react-aria"
import { ChevronLeft } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface OnboardingPermission {
  /** Label of the button that asks, e.g. "Turn on notifications". */
  allowLabel: string
  /** Label of the button that moves on without asking. Default "Not now". */
  laterLabel?: string
  /**
   * Ask for the permission (show your pre-prompt or call the platform API). Resolve true when granted. The page moves on
   * either way; the result is announced and shown on the page.
   */
  onRequest: () => boolean | Promise<boolean>
  /** Shown after it was granted. Default "You're set to get updates". */
  grantedLabel?: string
  /** Shown after it was declined. Default "You can turn this on later in Settings". */
  deniedLabel?: string
}

export interface OnboardingPage {
  id: string
  /** The picture area: any node (a composition of library components, an icon tile, a product mockup). */
  visual?: React.ReactNode
  /** Class for the visual area, e.g. a soft token background: "bg-info/10". */
  visualClassName?: string
  title: React.ReactNode
  body?: React.ReactNode
  /** Makes this a permission step: the primary button asks, and a quiet button skips. */
  permission?: OnboardingPermission
}

export interface AppOnboardingProps extends Omit<React.ComponentProps<"section">, "children"> {
  pages: OnboardingPage[]
  /** Controlled page index. */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** "Get started" on the last page. */
  onFinish?: () => void
  /** The Skip button. Defaults to \`onFinish\`. */
  onSkip?: () => void
  nextLabel?: string
  finishLabel?: string
  skipLabel?: string
  /** Accessible name of the whole onboarding. Default "Welcome". */
  "aria-label"?: string
  /** A short buzz on page change in browsers that support vibration, never with reduced motion. Default false. */
  haptics?: boolean
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

function buzz(enabled: boolean) {
  if (!enabled || reducedMotion() || typeof navigator === "undefined" || !("vibrate" in navigator)) return
  try {
    navigator.vibrate(6)
  } catch {
    /* blocked by the browser */
  }
}

/**
 * First-run intro pages: swipe (touch scroll-snap or a mouse drag), arrow keys, Next/Back, or the page dots. Skip on every
 * page but the last, "Get started" on the last. A page with \`permission\` becomes an ask step with a quiet "Not now".
 * Off-screen pages are inert and the current page is announced. Fills its parent; give the parent a height.
 */
export function AppOnboarding({
  pages,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  onFinish,
  onSkip,
  nextLabel = "Next",
  finishLabel = "Get started",
  skipLabel = "Skip",
  haptics = false,
  className,
  "aria-label": ariaLabel = "Welcome",
  ...props
}: AppOnboardingProps) {
  const [indexState, setIndexState] = React.useState(defaultIndex)
  const index = Math.min(pages.length - 1, Math.max(0, indexProp ?? indexState))
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const pageRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const liveId = useId()
  const [results, setResults] = React.useState<Record<string, boolean>>({})
  const [asking, setAsking] = React.useState(false)
  const [pulse, setPulse] = React.useState(0)

  const setIndex = React.useCallback(
    (i: number) => {
      if (indexProp === undefined) setIndexState(i)
      onIndexChange?.(i)
    },
    [indexProp, onIndexChange],
  )
  const indexRef = React.useRef(index)
  indexRef.current = index

  // Parallax: each page gets --p (-1..1, its distance from the centre) written straight to its style while scrolling.
  const paint = React.useCallback(() => {
    const el = scrollerRef.current
    if (!el || !el.clientWidth) return
    const pos = el.scrollLeft / el.clientWidth
    pageRefs.current.forEach((p, i) => p?.style.setProperty("--p", String(Math.max(-1, Math.min(1, i - pos)))))
  }, [])

  const scrollTo = React.useCallback((i: number, smooth = true) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth && !reducedMotion() ? "smooth" : "auto" })
  }, [])

  // Follow the controlled index (or a Next press) by scrolling there.
  React.useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    if (Math.round(el.scrollLeft / Math.max(1, el.clientWidth)) !== index) scrollTo(index)
  }, [index, scrollTo])

  React.useLayoutEffect(() => paint(), [paint])

  // Keep the page in place when the frame resizes.
  React.useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      el.scrollLeft = indexRef.current * el.clientWidth
      paint()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [paint])

  const settleTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const onScroll = () => {
    paint()
    const el = scrollerRef.current
    if (!el || drag.current?.active) return
    clearTimeout(settleTimer.current)
    // Commit the index once the scroll settles near a page (scrollend isn't everywhere yet).
    settleTimer.current = setTimeout(() => {
      const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
      if (i !== indexRef.current && i >= 0 && i < pages.length) {
        setIndex(i)
        setPulse((n) => n + 1)
        buzz(haptics)
      }
    }, 90)
  }

  const go = (i: number) => {
    const next = Math.max(0, Math.min(pages.length - 1, i))
    if (next === index) return
    setIndex(next)
    setPulse((n) => n + 1)
    buzz(haptics)
    scrollTo(next)
  }

  // Mouse drag (touch and pens scroll natively with snap).
  const drag = React.useRef<{ id: number; x: number; left: number; t: number; lastX: number; lastT: number; active: boolean } | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select, [role=button], [data-no-drag]")) return
    const el = scrollerRef.current!
    drag.current = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, t: e.timeStamp, lastX: e.clientX, lastT: e.timeStamp, active: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const el = scrollerRef.current
    if (!d || !el || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.active) {
      if (Math.abs(dx) < 5) return
      d.active = true
      el.setPointerCapture(e.pointerId)
      el.style.scrollSnapType = "none"
      el.style.scrollBehavior = "auto"
    }
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    el.scrollLeft = d.left - dx
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    const el = scrollerRef.current
    drag.current = null
    if (!d || !el || !d.active) return
    const v = (d.lastX - d.x) / Math.max(1, d.lastT - d.t) // px/ms
    const w = el.clientWidth
    const start = Math.round(d.left / w)
    let target = Math.round(el.scrollLeft / w)
    if (target === start && Math.abs(v) > 0.35) target = start + (v < 0 ? 1 : -1)
    target = Math.max(0, Math.min(pages.length - 1, target))
    el.style.scrollSnapType = ""
    el.style.scrollBehavior = ""
    if (target !== index) {
      setIndex(target)
      setPulse((n) => n + 1)
      buzz(haptics)
    }
    scrollTo(target)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable=true]")) return
    if (e.key === "ArrowRight") go(index + 1)
    else if (e.key === "ArrowLeft") go(index - 1)
    else if (e.key === "Home") go(0)
    else if (e.key === "End") go(pages.length - 1)
    else return
    e.preventDefault()
  }

  const page = pages[index]
  const isLast = index === pages.length - 1
  const permission = page?.permission
  const result = page ? results[page.id] : undefined

  const ask = async () => {
    if (!page || !permission) return
    setAsking(true)
    let granted = false
    try {
      granted = await permission.onRequest()
    } catch {
      granted = false
    }
    setAsking(false)
    setResults((r) => ({ ...r, [page.id]: granted }))
    if (!isLast) setTimeout(() => go(indexRef.current + 1), 900)
  }

  const titleText = (p?: OnboardingPage) => (p && typeof p.title === "string" ? \`: \${p.title}\` : "")

  return (
    <section
      {...props}
      aria-label={ariaLabel}
      aria-roledescription="onboarding"
      onKeyDown={onKeyDown}
      className={cn("relative flex size-full min-h-0 flex-col overflow-hidden bg-background text-foreground", className)}
    >
      <p id={liveId} aria-live="polite" className="sr-only">
        {\`Page \${index + 1} of \${pages.length}\${titleText(page)}\`}
        {result !== undefined ? \`. \${result ? permission?.grantedLabel ?? "You're set to get updates" : permission?.deniedLabel ?? "You can turn this on later in Settings"}\` : ""}
      </p>

      {/* Top bar: Back on the left, Skip on the right. */}
      <div className="relative z-10 flex h-11 shrink-0 items-center justify-between px-3 pt-[max(env(safe-area-inset-top),0px)]">
        <AriaButton
          onPress={() => go(index - 1)}
          aria-label="Back"
          isDisabled={index === 0}
          className="flex size-9 cursor-default items-center justify-center rounded-full text-foreground outline-none transition-opacity duration-200 data-[disabled]:pointer-events-none data-[disabled]:opacity-0 data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </AriaButton>
        <AriaButton
          onPress={() => (onSkip ?? onFinish)?.()}
          isDisabled={isLast}
          className="h-8 cursor-default rounded-full px-3 text-[14px] font-medium text-muted-foreground outline-none transition-opacity duration-200 data-[disabled]:pointer-events-none data-[disabled]:opacity-0 data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
        >
          {skipLabel}
        </AriaButton>
      </div>

      <div
        ref={scrollerRef}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pages.map((p, i) => {
          const r = results[p.id]
          return (
            <div
              key={p.id}
              ref={(n) => void (pageRefs.current[i] = n)}
              role="group"
              aria-roledescription="page"
              aria-label={\`\${i + 1} of \${pages.length}\`}
              aria-hidden={i !== index || undefined}
              inert={i !== index}
              className="flex w-full shrink-0 snap-center snap-always flex-col select-none"
            >
              <div
                className={cn(
                  "relative mx-4 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-3xl",
                  p.visualClassName ?? "bg-muted/60",
                )}
              >
                <div className="flex size-full items-center justify-center p-5 motion-safe:[transform:translateX(calc(var(--p)_*_38%))_scale(calc(1_-_max(var(--p),_calc(var(--p)_*_-1))_*_0.08))]">
                  {p.visual}
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-2 px-6 pb-2 pt-5 motion-safe:[opacity:calc(1_-_max(var(--p),_calc(var(--p)_*_-1))_*_1.4)] motion-safe:[transform:translateX(calc(var(--p)_*_12%))]">
                <h2 className="text-balance text-[22px] font-semibold leading-tight tracking-tight">{p.title}</h2>
                {p.body ? <div className="text-pretty text-[14px] leading-relaxed text-muted-foreground">{p.body}</div> : null}
                {p.permission && r !== undefined ? (
                  <p className={cn("animate-slide-in-bottom text-[13px] font-medium", r ? "text-success" : "text-muted-foreground")}>
                    {r ? p.permission.grantedLabel ?? "You're set to get updates" : p.permission.deniedLabel ?? "You can turn this on later in Settings"}
                  </p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      {/* Dots and the primary action. */}
      <div className="flex shrink-0 flex-col gap-4 px-6 pb-6 pt-3">
        <div className="flex items-center justify-center gap-1" role="group" aria-label="Pages">
          {pages.map((p, i) => (
            <AriaButton
              key={p.id}
              onPress={() => go(i)}
              aria-label={\`Page \${i + 1} of \${pages.length}\${titleText(p)}\`}
              aria-current={i === index ? "step" : undefined}
              className="group/dot flex h-6 cursor-default items-center px-1 outline-none"
            >
              <span
                key={i === index ? \`on-\${pulse}\` : "off"}
                aria-hidden
                className={cn(
                  "block h-2 rounded-full transition-[width,background-color] duration-300 ease-out-expo group-data-[focus-visible]/dot:ring-[3px] group-data-[focus-visible]/dot:ring-ring",
                  i === index ? "w-6 bg-primary motion-safe:animate-[onboarding-dot_0.42s_ease-out]" : "w-2 bg-muted-foreground/30 group-data-[hovered]/dot:bg-muted-foreground/55",
                )}
              />
            </AriaButton>
          ))}
        </div>
        {permission && result === undefined ? (
          <div className="flex flex-col gap-1.5">
            <Button size="lg" className="w-full rounded-full" isPending={asking} onPress={ask}>
              {permission.allowLabel}
            </Button>
            <Button size="lg" variant="ghost" className="w-full rounded-full text-muted-foreground" isDisabled={asking} onPress={() => (isLast ? onFinish?.() : go(index + 1))}>
              {permission.laterLabel ?? "Not now"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Button size="lg" className="w-full rounded-full" onPress={() => (isLast ? onFinish?.() : go(index + 1))}>
              {isLast ? finishLabel : nextLabel}
            </Button>
            {/* Keeps the button in the same place on ask steps. */}
            {pages.some((p) => p.permission) ? <span aria-hidden className="h-10" /> : null}
          </div>
        )}
      </div>
      <style>{\`@keyframes onboarding-dot{0%{transform:scaleX(.6)}60%{transform:scaleX(1.12)}100%{transform:scaleX(1)}}\`}</style>
    </section>
  )
}
`;export{e as default};