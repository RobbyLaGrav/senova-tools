var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input as AriaInput, TextField as AriaTextField } from "react-aria-components"
import { useFocusRing, useId } from "react-aria"
import { ChevronDown, ChevronUp, Send } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type NotificationBannerTone = "primary" | "info" | "success" | "warning" | "destructive" | "neutral" | "brand"

export interface NotificationBannerAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** Opens an inline reply field in the banner; \`onSend\` gets the text, then the banner dismisses. */
  reply?: { placeholder?: string; onSend: (text: string) => void }
  /** Runs when pressed (for non-reply actions), then the banner dismisses. */
  onAction?: () => void
}

export interface BannerNotification {
  id: string
  /** App or source name, e.g. "Messages". */
  app: string
  /** Icon inside the app tile. */
  icon: React.ReactNode
  /** Colour of the app tile. Default "primary". */
  tone?: NotificationBannerTone
  title: string
  body: string
  /** Short time label, e.g. "now" or "2m". Default "now". */
  time?: string
  /** Optional picture on the right (an Avatar, an image, a small mockup). */
  thumbnail?: React.ReactNode
  /** Quick actions, revealed by pulling the banner down (or the chevron, or Down arrow). */
  actions?: NotificationBannerAction[]
  /** Override the stack's auto-dismiss time for this banner, in ms. 0 keeps it until dismissed. */
  duration?: number
}

export type NotificationBannerDismissReason = "swipe" | "escape" | "timeout" | "open" | "action" | "clear"

const TONES: Record<NotificationBannerTone, string> = {
  primary: "bg-primary text-primary-foreground",
  info: "bg-info text-info-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  neutral: "bg-foreground text-background",
  brand: "bg-gradient-to-br from-brand-from to-brand-to text-white",
}

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"

function buzz(enabled: boolean) {
  if (!enabled || typeof navigator === "undefined" || !("vibrate" in navigator)) return
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
  try {
    navigator.vibrate(10)
  } catch {
    /* blocked */
  }
}

export interface UseNotificationBannersResult {
  banners: BannerNotification[]
  /** Add a banner on top of the stack; returns its id. An existing id is replaced and moved to the top. */
  push: (banner: Omit<BannerNotification, "id"> & { id?: string }) => string
  dismiss: (id: string) => void
  clear: () => void
}

/** Holds a stack of banners, newest first. Pass \`banners\` and \`dismiss\` to NotificationBannerStack. */
export function useNotificationBanners(): UseNotificationBannersResult {
  const [banners, setBanners] = React.useState<BannerNotification[]>([])
  const seq = React.useRef(0)
  const push = React.useCallback((b: Omit<BannerNotification, "id"> & { id?: string }) => {
    const id = b.id ?? \`banner-\${++seq.current}\`
    setBanners((list) => [{ ...b, id }, ...list.filter((x) => x.id !== id)])
    return id
  }, [])
  const dismiss = React.useCallback((id: string) => setBanners((list) => list.filter((x) => x.id !== id)), [])
  const clear = React.useCallback(() => setBanners([]), [])
  return React.useMemo(() => ({ banners, push, dismiss, clear }), [banners, push, dismiss, clear])
}

export interface NotificationBannerStackProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Newest first. */
  banners: BannerNotification[]
  /** Called after the banner has animated out. Remove it from your list here. */
  onDismiss: (id: string, reason: NotificationBannerDismissReason) => void
  /** Tap, click or Enter on a banner. It then dismisses with reason "open". */
  onOpen?: (banner: BannerNotification) => void
  /** Auto-dismiss time for the front banner in ms; paused on hover, focus, while expanded or replying. 0 turns it off. Default 6000. */
  duration?: number
  /** Buzz briefly when a banner arrives where supported (Android browsers). Off by default; reduced motion turns it off. */
  haptics?: boolean
  /** Position inside the nearest positioned parent (a phone screen) instead of the viewport. */
  contained?: boolean
  "aria-label"?: string
}

/**
 * In-app notification banners that slide down from the top. Swipe up or press Esc to dismiss, tap or Enter to open,
 * pull down (or Down arrow, or the chevron) to expand and reveal quick actions such as an inline Reply. Several
 * banners stack with an "N more" pill that fans them out; the front banner's timeout pauses on hover, focus, while
 * expanded and while replying. Feed it from \`useNotificationBanners()\`; add \`contained\` inside a DeviceFrame.
 */
export function NotificationBannerStack({
  banners,
  onDismiss,
  onOpen,
  duration = 6000,
  haptics = false,
  contained = false,
  className,
  "aria-label": ariaLabel = "Notifications",
  ...props
}: NotificationBannerStackProps) {
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [fanned, setFanned] = React.useState(false)
  const [announce, setAnnounce] = React.useState("")
  const front = banners[0]
  const lastFront = React.useRef<string | undefined>(undefined)

  React.useEffect(() => {
    if (front && front.id !== lastFront.current) {
      setAnnounce(\`\${front.app}: \${front.title}. \${front.body}\`)
      buzz(haptics)
    }
    lastFront.current = front?.id
  }, [front, haptics])

  React.useEffect(() => {
    if (banners.length < 2) setFanned(false)
  }, [banners.length])

  const more = banners.length - 1
  const visible = fanned ? banners : banners.slice(0, 1)

  return (
    <section
      {...props}
      aria-label={ariaLabel}
      data-slot="notification-banner-stack"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
      className={cn(
        "pointer-events-none inset-x-0 top-0 z-40 flex flex-col items-stretch gap-2 px-2 pt-2",
        contained ? "absolute" : "fixed mx-auto max-w-md",
        className,
      )}
    >
      <span role="status" aria-live="polite" aria-atomic className="sr-only">
        {announce}
      </span>
      {visible.map((b, i) => (
        <div key={b.id} className="relative">
          <BannerCard
            banner={b}
            timed={i === 0 && !fanned}
            paused={hovered || focused}
            duration={b.duration ?? duration}
            onOpen={onOpen}
            onDismiss={onDismiss}
          />
          {/* Plates behind the front banner hint that more are waiting. */}
          {!fanned && i === 0 && more > 0 ? (
            <>
              <span aria-hidden className="absolute inset-x-3 -bottom-[7px] -z-10 h-6 rounded-b-[20px] border border-t-0 bg-popover/70 shadow-sm backdrop-blur" />
              {more > 1 ? <span aria-hidden className="absolute inset-x-6 -bottom-[13px] -z-20 h-6 rounded-b-[18px] border border-t-0 bg-popover/50 shadow-xs backdrop-blur" /> : null}
            </>
          ) : null}
        </div>
      ))}
      {more > 0 ? (
        <div className={cn("pointer-events-auto flex items-center justify-center gap-1.5", !fanned && "mt-2.5")}>
          <AriaButton
            onPress={() => setFanned((f) => !f)}
            aria-expanded={fanned}
            className="flex h-7 cursor-default items-center gap-1 rounded-full bg-popover/85 px-3 text-[12px] font-semibold text-foreground shadow-md outline-none backdrop-blur-xl transition-transform data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-3.5"
          >
            {fanned ? (
              <>
                <ChevronUp aria-hidden /> Show less
              </>
            ) : (
              <>
                {more} more <ChevronDown aria-hidden />
              </>
            )}
          </AriaButton>
          {fanned ? (
            <AriaButton
              onPress={() => banners.forEach((b) => onDismiss(b.id, "clear"))}
              className="flex h-7 cursor-default items-center rounded-full bg-popover/85 px-3 text-[12px] font-semibold text-muted-foreground shadow-md outline-none backdrop-blur-xl data-[hovered]:text-foreground data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
            >
              Clear all
            </AriaButton>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

interface BannerCardProps {
  banner: BannerNotification
  timed: boolean
  paused: boolean
  duration: number
  onOpen?: (b: BannerNotification) => void
  onDismiss: (id: string, reason: NotificationBannerDismissReason) => void
}

function BannerCard({ banner: b, timed, paused, duration, onOpen, onDismiss }: BannerCardProps) {
  const [entered, setEntered] = React.useState(false)
  const [leaving, setLeaving] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const [replying, setReplying] = React.useState<NotificationBannerAction | null>(null)
  const [draft, setDraft] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const [dy, setDy] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const cardRef = React.useRef<HTMLDivElement>(null)
  const barRef = React.useRef<HTMLSpanElement>(null)
  const hintId = useId()
  const actionsId = useId()
  const { focusProps, isFocusVisible } = useFocusRing()
  const hasActions = !!b.actions?.length

  React.useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
    return () => cancelAnimationFrame(id)
  }, [])

  const leave = React.useCallback(
    (reason: NotificationBannerDismissReason) => {
      setLeaving(true)
      const card = cardRef.current
      // Hand focus to the stack's next control so keyboard users aren't dropped on the body.
      if (card?.contains(document.activeElement)) {
        const all = card.closest("[data-slot=notification-banner-stack]")?.querySelectorAll<HTMLElement>("[data-banner]:not([data-leaving])")
        const next = Array.from(all ?? []).find((el) => el !== card)
        next?.focus()
      }
      setTimeout(() => onDismiss(b.id, reason), 260)
    },
    [b.id, onDismiss],
  )

  // Auto-dismiss with a pausable timer and a thin time bar.
  const remaining = React.useRef(duration)
  const startedAt = React.useRef<number | null>(null)
  const isPaused = paused || expanded || !!replying || dragging || leaving
  React.useEffect(() => {
    const bar = barRef.current
    if (!timed || !duration || isPaused) {
      if (bar) {
        bar.style.transition = "none"
        bar.style.transform = \`scaleX(\${Math.max(0, remaining.current / duration)})\`
      }
      return
    }
    startedAt.current = performance.now()
    if (bar) {
      bar.style.transition = "none"
      bar.style.transform = \`scaleX(\${remaining.current / duration})\`
      void bar.getBoundingClientRect()
      bar.style.transition = \`transform \${remaining.current}ms linear\`
      bar.style.transform = "scaleX(0)"
    }
    const t = setTimeout(() => leave("timeout"), remaining.current)
    return () => {
      clearTimeout(t)
      if (startedAt.current != null) {
        remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt.current))
        startedAt.current = null
      }
      if (bar) {
        bar.style.transition = "none"
        bar.style.transform = \`scaleX(\${remaining.current / duration})\`
      }
    }
  }, [timed, duration, isPaused, leave])

  const open = () => {
    if (leaving) return
    onOpen?.(b)
    leave("open")
  }

  // Gestures: up dismisses, down expands, a still tap opens.
  const drag = React.useRef<{ id: number; y: number; t: number; samples: { y: number; t: number }[]; active: boolean } | null>(null)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || leaving || drag.current) return
    if ((e.target as HTMLElement).closest("button, input, textarea, a, [data-no-drag]")) return
    drag.current = { id: e.pointerId, y: e.clientY, t: e.timeStamp, samples: [{ y: e.clientY, t: e.timeStamp }], active: false }
    const move = (ev: PointerEvent) => {
      const d = drag.current
      if (!d || d.id !== ev.pointerId) return
      const delta = ev.clientY - d.y
      if (!d.active) {
        if (Math.abs(delta) < 6) return
        d.active = true
        setDragging(true)
      }
      d.samples.push({ y: ev.clientY, t: ev.timeStamp })
      if (d.samples.length > 5) d.samples.shift()
      setDy(delta)
    }
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      const d = drag.current
      drag.current = null
      if (!d || d.id !== ev.pointerId) return
      if (!d.active) {
        if (ev.type === "pointerup") open()
        return
      }
      setDragging(false)
      const first = d.samples[0]!
      const last = d.samples[d.samples.length - 1]!
      const v = (last.y - first.y) / Math.max(1, last.t - first.t) // px/ms, negative = up
      const delta = ev.clientY - d.y
      if (ev.type !== "pointercancel" && (delta < -40 || v < -0.45)) {
        leave("swipe")
        return
      }
      if (ev.type !== "pointercancel" && hasActions && !expanded && delta > 36) setExpanded(true)
      setDy(0)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  // Up follows the finger; down stretches with resistance (the "pull to expand" feel).
  const offset = dy < 0 ? dy : expanded || !hasActions ? Math.sqrt(dy) * 2 : Math.min(48, Math.sqrt(dy) * 4.5)
  const pull = !expanded && hasActions && dy > 0 ? Math.min(1, dy / 36) : 0
  const transform = leaving ? \`translateY(calc(-100% - \${Math.max(24, -dy)}px))\` : !entered ? "translateY(calc(-100% - 24px))" : \`translateY(\${offset}px)\`
  const opacity = leaving ? 0 : !entered ? 0 : dy < 0 ? Math.max(0.35, 1 + dy / 160) : 1

  const runAction = (a: NotificationBannerAction) => {
    if (a.reply) {
      setReplying(a)
      return
    }
    a.onAction?.()
    leave("action")
  }
  const send = () => {
    const text = draft.trim()
    if (!text || !replying?.reply) return
    replying.reply.onSend(text)
    setSent(true)
    setTimeout(() => leave("action"), 700)
  }

  return (
    <div
      ref={cardRef}
      data-banner
      data-leaving={leaving || undefined}
      tabIndex={0}
      role="group"
      aria-roledescription="notification"
      aria-label={\`\${b.app}, \${b.time ?? "now"}: \${b.title}. \${b.body}\`}
      aria-describedby={hintId}
      aria-expanded={hasActions ? expanded : undefined}
      aria-controls={hasActions && expanded ? actionsId : undefined}
      aria-keyshortcuts="Enter Escape ArrowDown"
      {...focusProps}
      onPointerDown={onPointerDown}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault()
          e.stopPropagation()
          leave("escape")
          return
        }
        if (e.target !== e.currentTarget) return
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          open()
        } else if (e.key === "ArrowDown" && hasActions) {
          e.preventDefault()
          setExpanded(true)
        } else if (e.key === "ArrowUp" && expanded) {
          e.preventDefault()
          setExpanded(false)
          setReplying(null)
        }
      }}
      style={{
        transform,
        opacity,
        transition: dragging ? "none" : \`transform 0.5s \${EASE}, opacity 0.3s ease-out\`,
      }}
      className={cn(
        "group/banner pointer-events-auto relative cursor-default overflow-hidden rounded-[22px] border border-foreground/8 bg-popover/85 p-3 text-popover-foreground shadow-lg outline-none backdrop-blur-xl backdrop-saturate-150 select-none [touch-action:none]",
        isFocusVisible && "ring-[3px] ring-ring",
      )}
    >
      <span id={hintId} className="sr-only">
        Press Enter to open, Escape to dismiss{hasActions ? ", Down arrow for quick actions" : ""}.
      </span>
      <div className="flex items-start gap-2.5">
        <span aria-hidden className={cn("mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[10px] shadow-sm [&_svg]:size-[18px]", TONES[b.tone ?? "primary"])}>
          {b.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex h-4 items-center gap-1.5">
            <span className="min-w-0 truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{b.app}</span>
            <span aria-hidden className="text-[11px] text-muted-foreground/60">·</span>
            <span className="shrink-0 text-[11px] text-muted-foreground">{b.time ?? "now"}</span>
            {hasActions ? (
              <AriaButton
                onPress={() => {
                  setExpanded((x) => !x)
                  setReplying(null)
                }}
                aria-label={expanded ? "Hide quick actions" : "Show quick actions"}
                className="-my-1 ml-auto flex size-6 shrink-0 cursor-default items-center justify-center rounded-full text-muted-foreground outline-none data-[hovered]:bg-foreground/8 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-3.5"
              >
                <ChevronDown aria-hidden className={cn("transition-transform duration-300", expanded && "rotate-180")} />
              </AriaButton>
            ) : null}
          </div>
          <div className="mt-0.5 flex items-start gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold leading-tight tracking-tight">{b.title}</p>
              <p className={cn("mt-0.5 text-[13px] leading-snug text-foreground/80", !expanded && "line-clamp-2")}>{b.body}</p>
            </div>
            {b.thumbnail ? <span className="mt-0.5 shrink-0 overflow-hidden rounded-lg">{b.thumbnail}</span> : null}
          </div>
        </div>
      </div>

      {/* Pull indicator: fills as you drag down far enough to expand. */}
      {hasActions && !expanded ? (
        <span aria-hidden className="mx-auto mt-2 block h-1 w-8 overflow-hidden rounded-full bg-foreground/12">
          <span className="block h-full rounded-full bg-foreground/45" style={{ width: \`\${pull * 100}%\` }} />
        </span>
      ) : null}

      {hasActions ? (
        <div
          id={actionsId}
          data-no-drag
          className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out", expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
          inert={!expanded || undefined}
        >
          <div className="min-h-0 overflow-hidden">
            {replying?.reply ? (
              sent ? (
                <p role="status" className="mt-3 rounded-xl bg-success/12 px-3 py-2 text-center text-[13px] font-medium text-success">
                  Reply sent
                </p>
              ) : (
                <form
                  className="mt-3 flex items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault()
                    send()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault()
                      e.stopPropagation()
                      setReplying(null)
                      cardRef.current?.focus()
                    }
                  }}
                >
                  <AriaTextField aria-label={\`Reply to \${b.title}\`} value={draft} onChange={setDraft} autoFocus className="min-w-0 flex-1">
                    <AriaInput
                      placeholder={replying.reply.placeholder ?? "Reply…"}
                      className="h-9 w-full min-w-0 rounded-full border border-input bg-background px-3.5 text-[13px] outline-none placeholder:text-muted-foreground/70 data-[focused]:border-ring data-[focused]:ring-[3px] data-[focused]:ring-ring/40"
                    />
                  </AriaTextField>
                  <AriaButton
                    type="submit"
                    isDisabled={!draft.trim()}
                    aria-label="Send reply"
                    className="flex size-9 shrink-0 cursor-default items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-[transform,opacity] data-[disabled]:opacity-40 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
                  >
                    <Send aria-hidden />
                  </AriaButton>
                </form>
              )
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {b.actions!.map((a) => (
                  <AriaButton
                    key={a.id}
                    onPress={() => runAction(a)}
                    className="flex h-9 cursor-default items-center justify-center gap-1.5 rounded-xl bg-foreground/[0.06] text-[13px] font-medium outline-none transition-[background-color,transform] data-[hovered]:bg-foreground/10 data-[pressed]:scale-[0.97] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
                  >
                    {a.icon}
                    {a.label}
                  </AriaButton>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {timed && duration ? (
        <span aria-hidden className="absolute inset-x-5 bottom-0 h-[2px] overflow-hidden rounded-full motion-reduce:hidden">
          <span ref={barRef} className="block h-full origin-left rounded-full bg-foreground/20" />
        </span>
      ) : null}
    </div>
  )
}
`;export{e as default};