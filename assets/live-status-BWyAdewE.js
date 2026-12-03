var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, ProgressBar as AriaProgressBar } from "react-aria-components"
import { mergeProps, useFocusRing, useId, useLongPress, usePress } from "react-aria"
import { Check, Clock } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface LiveStatusStep {
  id: string
  label: string
}

export interface LiveStatusAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** "primary" for the main action, "destructive" for End or Cancel. Default "default". */
  tone?: "primary" | "default" | "destructive"
  onAction: () => void
}

export interface LiveStatusProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** "pill": a compact status at the top of the screen that expands into a card. "card": the large form for a lock screen or the top of a list. */
  variant?: "pill" | "card"
  /** What's happening, e.g. "Your cleaner is on the way". */
  title: React.ReactNode
  /** Second line: who or what, e.g. "Maya R. · Bright & Co.". */
  subtitle?: React.ReactNode
  /** Short text for the compact pill. Defaults to the current step's label. */
  compactLabel?: React.ReactNode
  /** Small line above the card title, e.g. the app name. */
  eyebrow?: React.ReactNode
  /** Leading visual, 40px: an Avatar (size md) or icon tile. The pill scales it down when compact. */
  leading?: React.ReactNode
  /** The ordered steps (Ordered, Preparing, On the way, Delivered). */
  steps: LiveStatusStep[]
  /** Index of the step in progress. Past the last index means everything is done. */
  currentStep: number
  /** How far the current step is towards the next one, 0-1. The progress bar fills smoothly between step markers. */
  stepProgress?: number
  /** Seconds left, for a clock you drive yourself (simulations, server pushes). Wins over \`endsAt\`. */
  remaining?: number
  /** When it finishes (epoch ms or Date): the ETA then counts down on its own every second. */
  endsAt?: number | Date
  /** Text next to the countdown, e.g. "Arrives 2:14 pm". */
  etaLabel?: React.ReactNode
  /** Shown instead of the countdown once it reaches zero. Default "Now". */
  doneLabel?: React.ReactNode
  /** Up to three actions shown in the card and the expanded pill. */
  actions?: LiveStatusAction[]
  /** Pill only: controlled expanded state. */
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Pill only: position inside the nearest positioned parent (a phone frame) instead of the viewport. */
  contained?: boolean
  /** Pill only: distance from the top edge in px (clear the status bar). Default 8. */
  insetTop?: number
}

/** Formats seconds as m:ss (or h:mm:ss). */
export function formatCountdown(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, "0")
  return h ? \`\${h}:\${String(m).padStart(2, "0")}:\${ss}\` : \`\${m}:\${ss}\`
}

function spokenCountdown(seconds: number) {
  const m = Math.round(Math.max(0, seconds) / 60)
  return m < 1 ? "less than a minute" : \`\${m} \${m === 1 ? "minute" : "minutes"}\`
}

/** Seconds left: the \`remaining\` prop as given, or a 1-second tick towards \`endsAt\`. Null until mounted (SSR-safe). */
function useRemaining(remaining: number | undefined, endsAt: number | Date | undefined) {
  const target = endsAt == null ? null : typeof endsAt === "number" ? endsAt : endsAt.getTime()
  const [ticked, setTicked] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (remaining != null || target == null) return
    const read = () => setTicked(Math.max(0, (target - Date.now()) / 1000))
    read()
    const id = setInterval(read, 1000)
    return () => clearInterval(id)
  }, [remaining, target])
  return remaining ?? ticked
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    if (!mq) return
    const read = () => setReduced(mq.matches)
    read()
    mq.addEventListener("change", read)
    return () => mq.removeEventListener("change", read)
  }, [])
  return reduced
}

export interface LiveStatusTimelineProps extends React.ComponentProps<"div"> {
  steps: LiveStatusStep[]
  currentStep: number
  stepProgress?: number
  /** Accessible name for the progress bar. */
  label?: string
  size?: "sm" | "md"
}

/** The step markers sitting on a progress bar, with labels under them. Announced as a progress bar plus an ordered list with the current step marked. */
export function LiveStatusTimeline({ steps, currentStep, stepProgress = 0, label = "Progress", size = "md", className, ...props }: LiveStatusTimelineProps) {
  const n = steps.length
  const last = Math.max(1, n - 1)
  const done = currentStep >= n - 1
  const fill = Math.min(1, Math.max(0, (Math.min(currentStep, n - 1) + (currentStep < n - 1 ? Math.min(1, Math.max(0, stepProgress)) : 0)) / last))
  const current = steps[Math.min(currentStep, n - 1)]
  return (
    <div {...props} className={cn("flex flex-col gap-2", className)}>
      <AriaProgressBar
        aria-label={label}
        value={Math.round(fill * 100)}
        valueLabel={\`\${current?.label ?? ""}, \${Math.round(fill * 100)}%\`}
        className="relative mx-[7px] flex h-3.5 items-center"
      >
        <span aria-hidden className="absolute inset-x-0 h-1 overflow-hidden rounded-full bg-muted-foreground/15">
          <span style={{ width: \`\${fill * 100}%\` }} className="block h-full rounded-full bg-gradient-to-r from-primary/70 to-primary transition-[width] duration-700 ease-out" />
        </span>
        {steps.map((s, i) => {
          const state = i < currentStep || done ? "done" : i === currentStep ? "current" : "todo"
          return (
            <span
              key={s.id}
              aria-hidden
              style={{ left: \`\${(i / last) * 100}%\` }}
              className={cn(
                "absolute flex -translate-x-1/2 items-center justify-center rounded-full transition-all duration-500 ease-out",
                size === "sm" ? "size-3" : "size-3.5",
                state === "done" && "bg-primary text-primary-foreground",
                state === "current" && "bg-background ring-[3px] ring-primary",
                state === "todo" && "bg-background ring-2 ring-muted-foreground/25",
              )}
            >
              {state === "done" ? <Check className="size-2.5" strokeWidth={3} /> : null}
              {state === "current" ? <span className="absolute inset-0 animate-ping-slow rounded-full bg-primary/40" /> : null}
            </span>
          )
        })}
      </AriaProgressBar>
      <ol className="relative flex h-4 text-[11px] leading-none">
        {steps.map((s, i) => {
          const state = i < currentStep || done ? "done" : i === currentStep ? "current" : "todo"
          const edge = i === 0 ? "left-0" : i === n - 1 ? "right-0" : "-translate-x-1/2"
          return (
            <li
              key={s.id}
              aria-current={state === "current" ? "step" : undefined}
              style={i > 0 && i < n - 1 ? { left: \`calc(7px + (100% - 14px) * \${i / last})\` } : undefined}
              className={cn(
                "absolute whitespace-nowrap transition-colors",
                edge,
                state === "current" ? "font-semibold text-foreground" : state === "done" ? "text-foreground/70" : "text-muted-foreground",
              )}
            >
              {s.label}
              <span className="sr-only">{state === "done" ? ", done" : state === "current" ? ", in progress" : ""}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Actions({ actions, className }: { actions: LiveStatusAction[]; className?: string }) {
  if (!actions.length) return null
  return (
    <div className={cn("grid gap-2", className)} style={{ gridTemplateColumns: \`repeat(\${actions.length}, minmax(0, 1fr))\` }}>
      {actions.map((a) => (
        <AriaButton
          key={a.id}
          onPress={a.onAction}
          className={cn(
            "flex min-w-0 cursor-default flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[11.5px] font-medium outline-none transition-[background-color,scale] duration-150",
            "data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-[18px]",
            a.tone === "primary"
              ? "bg-primary text-primary-foreground data-[hovered]:bg-primary/90"
              : a.tone === "destructive"
                ? "bg-destructive/10 text-destructive data-[hovered]:bg-destructive/15"
                : "bg-muted text-foreground data-[hovered]:bg-muted/70",
          )}
        >
          {a.icon ? <span aria-hidden className="flex">{a.icon}</span> : null}
          <span className="max-w-full truncate">{a.label}</span>
        </AriaButton>
      ))}
    </div>
  )
}

function Eta({ seconds, label, doneLabel, size }: { seconds: number | null; label?: React.ReactNode; doneLabel: React.ReactNode; size: "sm" | "md" | "lg" }) {
  const over = seconds != null && seconds <= 0
  return (
    <div className="flex shrink-0 flex-col items-end">
      <span
        role="timer"
        aria-label={seconds == null ? undefined : over ? String(doneLabel) : \`\${spokenCountdown(seconds)} left\`}
        className={cn("font-semibold tabular-nums tracking-tight text-primary", size === "lg" ? "text-[30px] leading-none" : size === "md" ? "text-[20px] leading-none" : "text-[15px] leading-none")}
      >
        {seconds == null ? "--:--" : over ? doneLabel : formatCountdown(seconds)}
      </span>
      {label ? <span className={cn("mt-1 whitespace-nowrap text-muted-foreground", size === "lg" ? "text-[11px]" : "text-[10.5px]")}>{label}</span> : null}
    </div>
  )
}

/**
 * A live, glanceable status for something in progress: steps on a progress bar, an ETA that counts down by itself
 * (\`endsAt\`) or from your clock (\`remaining\`), and up to three actions. \`variant="pill"\` sits at the top of the screen
 * and morphs into a card on tap or long press (Esc or tapping outside collapses it); \`variant="card"\` is the lock-screen form.
 * Add \`contained\` to keep the pill inside a phone frame.
 */
export function LiveStatus({
  variant = "pill",
  title,
  subtitle,
  compactLabel,
  eyebrow,
  leading,
  steps,
  currentStep,
  stepProgress = 0,
  remaining,
  endsAt,
  etaLabel,
  doneLabel = "Now",
  actions = [],
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  contained = false,
  insetTop = 8,
  className,
  style,
  ...props
}: LiveStatusProps) {
  const seconds = useRemaining(remaining, endsAt)
  const reduced = usePrefersReducedMotion()
  const titleId = useId()
  const detailsId = useId()
  const n = steps.length
  const current = steps[Math.min(currentStep, n - 1)]

  // Announce step changes once, politely (not every tick of the clock).
  const [announcement, setAnnouncement] = React.useState("")
  const firstStep = React.useRef(true)
  React.useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    if (current) setAnnouncement(\`\${current.label}.\${seconds != null && seconds > 0 ? \` About \${spokenCountdown(seconds)} left.\` : ""}\`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep])

  const [expandedState, setExpandedState] = React.useState(defaultExpanded)
  const expanded = expandedProp ?? expandedState
  const setExpanded = (e: boolean) => {
    if (expandedProp === undefined) setExpandedState(e)
    onExpandedChange?.(e)
  }

  const rootRef = React.useRef<HTMLDivElement>(null)
  const headerRef = React.useRef<HTMLDivElement>(null)
  const longPressed = React.useRef(false)
  const { pressProps } = usePress({
    onPress: () => {
      if (longPressed.current) {
        longPressed.current = false
        return
      }
      setExpanded(!expanded)
    },
  })
  const { longPressProps } = useLongPress({
    threshold: 420,
    accessibilityDescription: "Long press to show details",
    onLongPress: () => {
      longPressed.current = true
      setExpanded(true)
    },
  })
  const { focusProps, isFocusVisible } = useFocusRing()

  // Tap outside collapses an expanded pill.
  React.useEffect(() => {
    if (variant !== "pill" || !expanded) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setExpanded(false)
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, expanded])

  const live = <span aria-live="polite" className="sr-only">{announcement}</span>

  if (variant === "card") {
    return (
      <div
        {...props}
        style={style}
        role="group"
        aria-labelledby={titleId}
        className={cn("flex flex-col gap-3.5 rounded-[26px] border border-border/60 bg-background/80 p-4 text-foreground shadow-lg backdrop-blur-xl", className)}
      >
        {eyebrow || etaLabel ? (
          <div className="-mb-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            {eyebrow ? (
              <p className="flex min-w-0 items-center gap-1.5 font-medium uppercase tracking-wide">
                <span aria-hidden className="relative flex size-1.5 shrink-0"><span className="absolute inset-0 animate-ping-slow rounded-full bg-success" /><span className="relative size-1.5 rounded-full bg-success" /></span>
                <span className="truncate">{eyebrow}</span>
              </p>
            ) : <span />}
            {etaLabel ? <p className="shrink-0 whitespace-nowrap">{etaLabel}</p> : null}
          </div>
        ) : null}
        <div className="flex items-center gap-3">
          {leading ? <span className="flex shrink-0">{leading}</span> : null}
          <div className="min-w-0 flex-1">
            <p id={titleId} className="text-[15px] font-semibold leading-snug tracking-tight">{title}</p>
            {subtitle ? <p className="truncate text-[12px] text-muted-foreground">{subtitle}</p> : null}
          </div>
        </div>
        <div className="-mb-1 flex items-baseline gap-2">
          <Eta seconds={seconds} doneLabel={doneLabel} size="lg" />
          <span className="text-[12px] text-muted-foreground">{seconds != null && seconds <= 0 ? "" : "until arrival"}</span>
        </div>
        <LiveStatusTimeline steps={steps} currentStep={currentStep} stepProgress={stepProgress} label={typeof title === "string" ? title : "Progress"} />
        <Actions actions={actions} />
        {live}
      </div>
    )
  }

  const fill = Math.min(1, (Math.min(currentStep, n - 1) + (currentStep < n - 1 ? stepProgress : 0)) / Math.max(1, n - 1))
  const ease = "cubic-bezier(0.32, 0.72, 0, 1)"
  const dur = reduced ? "0s" : "0.5s"

  return (
    <div
      {...props}
      ref={rootRef}
      data-expanded={expanded || undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape" && expanded) {
          e.stopPropagation()
          setExpanded(false)
          headerRef.current?.focus()
        }
      }}
      style={{
        top: insetTop,
        width: expanded ? "calc(100% - 16px)" : "min(232px, calc(100% - 16px))",
        borderRadius: expanded ? 26 : 22,
        transition: \`width \${dur} \${ease}, border-radius \${dur} \${ease}, box-shadow \${dur} \${ease}\`,
        ...style,
      }}
      className={cn(
        "left-1/2 z-40 -translate-x-1/2 overflow-hidden border border-border/60 bg-background/85 text-foreground backdrop-blur-xl",
        expanded ? "shadow-xl" : "shadow-lg",
        contained ? "absolute" : "fixed",
        className,
      )}
    >
      <div
        {...mergeProps(pressProps, longPressProps, focusProps)}
        ref={headerRef}
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-controls={detailsId}
        aria-labelledby={titleId}
        className={cn(
          "relative flex cursor-default select-none items-center gap-2.5 outline-none [-webkit-touch-callout:none] [touch-action:manipulation]",
          isFocusVisible && "ring-[3px] ring-inset ring-ring",
        )}
        style={{ padding: expanded ? "14px 14px 10px" : "6px 12px 6px 6px", transition: \`padding \${dur} \${ease}\` }}
      >
        {leading ? (
          <span
            className="relative shrink-0"
            style={{ width: expanded ? 40 : 28, height: expanded ? 40 : 28, transition: \`width \${dur} \${ease}, height \${dur} \${ease}\` }}
          >
            <span
              className="absolute left-0 top-0 flex size-10 origin-top-left"
              style={{ transform: \`scale(\${expanded ? 1 : 0.7})\`, transition: \`transform \${dur} \${ease}\` }}
            >
              {leading}
            </span>
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span id={titleId} className="sr-only">
            {title}
            {seconds != null && seconds > 0 ? \`, \${spokenCountdown(seconds)} left\` : ""}
          </span>
          {expanded ? (
            <span key="full" aria-hidden className="block animate-fade-in">
              <span className="block text-[15px] font-semibold leading-snug tracking-tight">{title}</span>
              {subtitle ? <span className="block truncate text-[12px] text-muted-foreground">{subtitle}</span> : null}
            </span>
          ) : (
            <span key="compact" aria-hidden className="block animate-fade-in truncate text-[13px] font-semibold">
              {compactLabel ?? current?.label}
            </span>
          )}
        </span>
        <Eta seconds={seconds} doneLabel={doneLabel} size={expanded ? "md" : "sm"} />
        {/* The progress hairline: visible even when compact. */}
        <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-[3px] bg-muted-foreground/10 transition-opacity duration-300", expanded && "opacity-0")}>
          <span style={{ width: \`\${fill * 100}%\` }} className="block h-full bg-primary transition-[width] duration-700 ease-out" />
        </span>
      </div>
      <div
        id={detailsId}
        inert={!expanded || undefined}
        aria-hidden={!expanded || undefined}
        style={{ gridTemplateRows: expanded ? "1fr" : "0fr", transition: \`grid-template-rows \${dur} \${ease}\` }}
        className="grid"
      >
        <div className="min-h-0 overflow-hidden">
          <div className={cn("flex flex-col gap-3.5 px-3.5 pb-3.5 pt-1 transition-opacity duration-300", expanded ? "opacity-100 delay-100" : "opacity-0")}>
            {etaLabel ? (
              <p className="-mb-1 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <Clock aria-hidden className="size-3.5" /> {etaLabel}
              </p>
            ) : null}
            <LiveStatusTimeline steps={steps} currentStep={currentStep} stepProgress={stepProgress} label={typeof title === "string" ? title : "Progress"} />
            <Actions actions={actions} />
          </div>
        </div>
      </div>
      {live}
    </div>
  )
}
`;export{e as default};