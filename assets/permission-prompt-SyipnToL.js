var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { FocusScope, useId } from "react-aria"
import { Bell, Camera, CircleCheck, Lock, MapPin, Settings, X, type Icon } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export type PermissionKind = "notifications" | "location" | "camera"

/**
 * What came back from a request. \`dismissed\` means the person closed the browser's prompt without choosing (it can be
 * asked again); \`unsupported\` means this browser or device can't do it at all (no API, no camera, insecure page).
 */
export type PermissionOutcome = "granted" | "denied" | "dismissed" | "unsupported"

export interface PermissionResult {
  outcome: PermissionOutcome
  /** A short human reason for \`unsupported\` or an error, e.g. "No camera was found". */
  reason?: string
}

export interface PermissionBenefit {
  icon?: Icon
  title: string
  text?: string
}

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"

const COPY: Record<PermissionKind, { icon: Icon; noun: string; allow: string; title: string; description: string; benefits: PermissionBenefit[]; granted: string; steps: string[] }> = {
  notifications: {
    icon: Bell,
    noun: "Notifications",
    allow: "Turn on notifications",
    title: "Know when your pro is on the way",
    description: "We only send updates about your own bookings. No promotions unless you ask for them.",
    benefits: [
      { title: "Arrival alerts", text: "A heads-up 15 minutes before your pro gets there." },
      { title: "Changes, instantly", text: "Hear about a reschedule or a new quote the moment it happens." },
      { title: "Replies from your pro", text: "Answer questions without keeping the app open." },
    ],
    granted: "Notifications are on. You'll hear from us only about your bookings.",
    steps: ["Open this site's settings from the icon beside the address bar.", "Find Notifications and choose Allow.", "Come back here and press Check again."],
  },
  location: {
    icon: MapPin,
    noun: "Location",
    allow: "Use my location",
    title: "Find pros who can come today",
    description: "We use your location once to sort pros by distance. It isn't tracked in the background.",
    benefits: [
      { title: "Closest pros first", text: "See who's nearby and free in the next few hours." },
      { title: "Accurate quotes", text: "Travel time is priced in, so the quote won't change later." },
      { title: "No typing", text: "Skip entering your address for every booking." },
    ],
    granted: "Location is on. Pros are now sorted by distance from you.",
    steps: ["Open this site's settings from the icon beside the address bar.", "Find Location and choose Allow.", "Come back here and press Check again."],
  },
  camera: {
    icon: Camera,
    noun: "Camera",
    allow: "Allow camera",
    title: "Show the job instead of describing it",
    description: "Photos stay attached to your booking and are shared only with the pro you choose.",
    benefits: [
      { title: "Quotes from a photo", text: "Snap the leak or the stain and get a price in minutes." },
      { title: "Scan receipts", text: "Keep warranty records for repairs in one place." },
      { title: "Nothing recorded now", text: "We check access and switch the camera straight off." },
    ],
    granted: "Camera access is on. You can add photos to any booking.",
    steps: ["Open this site's settings from the icon beside the address bar.", "Find Camera and choose Allow.", "Come back here and press Check again."],
  },
}

/** Default copy for each kind: title, description, benefits and the "turn it on" steps. Useful for building your own UI. */
export const permissionCopy = COPY

const PERMISSION_NAME: Record<PermissionKind, string> = { notifications: "notifications", location: "geolocation", camera: "camera" }

/** Whether this browser exposes the API for a kind at all (false during server rendering). */
export function isPermissionSupported(kind: PermissionKind): boolean {
  if (typeof window === "undefined") return false
  if (kind === "notifications") return "Notification" in window && typeof Notification.requestPermission === "function"
  if (kind === "location") return "geolocation" in navigator
  return typeof navigator.mediaDevices?.getUserMedia === "function"
}

/**
 * Read the current state without prompting: "granted", "denied", "prompt" (not decided yet) or "unsupported". Uses the
 * Permissions API where it exists, and \`Notification.permission\` as a fallback.
 */
export async function queryPermission(kind: PermissionKind): Promise<"granted" | "denied" | "prompt" | "unsupported"> {
  if (!isPermissionSupported(kind)) return "unsupported"
  if (kind === "notifications") {
    const p = Notification.permission
    if (p === "granted" || p === "denied") return p
  }
  try {
    const status = await navigator.permissions?.query({ name: PERMISSION_NAME[kind] as PermissionName })
    if (status) return status.state
  } catch {
    // Some browsers don't know "camera" in the Permissions API. Fall through to "prompt".
  }
  return "prompt"
}

/**
 * Ask the browser for a permission with the real API: \`Notification.requestPermission()\`, \`navigator.geolocation\` or
 * \`getUserMedia\` (the camera stream is stopped immediately). Feature-detects each one and never throws.
 */
export async function requestPermission(kind: PermissionKind): Promise<PermissionResult> {
  if (!isPermissionSupported(kind)) return { outcome: "unsupported", reason: \`This browser can't use \${COPY[kind].noun.toLowerCase()}.\` }
  if (kind === "notifications") {
    try {
      const p = await Notification.requestPermission()
      return { outcome: p === "granted" ? "granted" : p === "denied" ? "denied" : "dismissed" }
    } catch {
      return { outcome: "unsupported", reason: "Notifications need a secure (https) page." }
    }
  }
  if (kind === "location") {
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => resolve({ outcome: "granted" }),
        // Code 1 is a refusal; 2 and 3 mean access was allowed but a position couldn't be found in time.
        (err) => resolve(err.code === 1 ? { outcome: "denied" } : { outcome: "granted", reason: "Allowed, but your position couldn't be found right now." }),
        { timeout: 15000, maximumAge: 10 * 60 * 1000 },
      )
    })
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true })
    for (const track of stream.getTracks()) track.stop()
    return { outcome: "granted" }
  } catch (e) {
    const name = (e as DOMException)?.name
    if (name === "NotAllowedError" || name === "PermissionDeniedError") return { outcome: "denied" }
    if (name === "NotFoundError" || name === "OverconstrainedError") return { outcome: "unsupported", reason: "No camera was found on this device." }
    if (name === "NotReadableError") return { outcome: "unsupported", reason: "Another app is using the camera." }
    return { outcome: "unsupported", reason: "The camera isn't available on this page." }
  }
}

/** A short vibration where supported (not on every phone), skipped with reduced motion. Always pair with a visual change. */
function haptic(enabled: boolean | undefined, pattern: number | number[]) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
  try {
    navigator.vibrate(pattern)
  } catch {
    // Some browsers block vibrate until the user has interacted; nothing to do.
  }
}

export const permissionPromptVariants = cva("pointer-events-auto absolute flex flex-col bg-popover text-popover-foreground outline-none will-change-transform", {
  variants: {
    variant: {
      sheet: "inset-x-0 bottom-0 max-h-[92%] rounded-t-[22px] border border-b-0 shadow-[0_-8px_32px_-12px_color-mix(in_oklab,var(--color-foreground)_30%,transparent)]",
      screen: "inset-0",
    },
  },
  defaultVariants: { variant: "sheet" },
})

type Phase = "ask" | "requesting" | "simulating" | PermissionOutcome

export interface PermissionPromptProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** Which permission this screen is for. Sets the icon, copy, benefits and the real API used. */
  kind: PermissionKind
  /** Headline. Say what the person gets, not what you need. */
  title?: React.ReactNode
  description?: React.ReactNode
  /** Two or three reasons, shown as a list. Defaults per kind. */
  benefits?: PermissionBenefit[]
  /** Label on the primary button. */
  allowLabel?: string
  /** Steps shown when access is blocked. Defaults per kind. */
  steps?: string[]
  /** "sheet" (default) slides up from the bottom over a dimmed screen; "screen" fills the container. */
  variant?: "sheet" | "screen"
  /**
   * Skip the real browser prompt. \`true\` shows a clearly labelled stand-in prompt to choose from; an outcome resolves to
   * it after a short wait. Use for demos, tests and design reviews.
   */
  simulate?: boolean | PermissionOutcome
  /** Origin shown in the simulated prompt. */
  simulatedOrigin?: string
  /** Controlled open state. */
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Called with the outcome of a request (real or simulated). */
  onResult?: (result: PermissionResult) => void
  /** Called when the person chooses "Not now" (or presses Esc) before the browser was asked. */
  onNotNow?: () => void
  /** Check the current state on open and skip straight to allowed or blocked when it's already decided. Default true (ignored when simulating). */
  checkExisting?: boolean
  /** A short vibration on allow, where supported. Off by default; tie it to a user setting. Reduced motion turns it off. */
  haptics?: boolean
  /** Position inside the nearest positioned parent (a phone frame) instead of the viewport. */
  contained?: boolean
}

/**
 * An honest pre-permission sheet shown before the browser asks for notifications, location or the camera: why, 2-3
 * benefits, Allow / Not now, then the result (allowed, or blocked with steps to turn it on). Wired to the real web APIs
 * with feature detection; pass \`simulate\` for demos. Ask in context, right after the person tries the feature.
 */
export function PermissionPrompt({
  kind,
  title,
  description,
  benefits,
  allowLabel,
  steps,
  variant = "sheet",
  simulate = false,
  simulatedOrigin = "app.brightnest.co",
  isOpen: openProp,
  defaultOpen = true,
  onOpenChange,
  onResult,
  onNotNow,
  checkExisting = true,
  haptics,
  contained = false,
  className,
  ...props
}: PermissionPromptProps) {
  const copy = COPY[kind]
  const KindIcon = copy.icon
  const [openState, setOpenState] = React.useState(defaultOpen)
  const isOpen = openProp ?? openState
  const setOpen = (o: boolean) => {
    if (openProp === undefined) setOpenState(o)
    onOpenChange?.(o)
  }
  const [phase, setPhase] = React.useState<Phase>("ask")
  const [reason, setReason] = React.useState<string>()
  const titleId = useId()
  const descId = useId()
  const resultRef = React.useRef(onResult)
  resultRef.current = onResult

  // Mount with an enter transition, unmount after the exit one.
  const [mounted, setMounted] = React.useState(isOpen)
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    if (isOpen) {
      setMounted(true)
      setPhase("ask")
      setReason(undefined)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(id)
    }
    setShown(false)
    const t = setTimeout(() => setMounted(false), 360)
    return () => clearTimeout(t)
  }, [isOpen, kind])

  // Already decided? Don't ask a question the browser will ignore.
  React.useEffect(() => {
    if (!isOpen || simulate || !checkExisting) return
    let live = true
    queryPermission(kind).then((s) => {
      if (!live) return
      if (s === "granted" || s === "denied") {
        setPhase(s)
        resultRef.current?.({ outcome: s })
      } else if (s === "unsupported") {
        const reason = \`This browser can't use \${copy.noun.toLowerCase()}.\`
        setPhase("unsupported")
        setReason(reason)
        resultRef.current?.({ outcome: "unsupported", reason })
      }
    })
    return () => {
      live = false
    }
  }, [isOpen, kind, simulate, checkExisting, copy.noun])

  const finish = (r: PermissionResult) => {
    setPhase(r.outcome === "dismissed" ? "dismissed" : r.outcome)
    setReason(r.reason)
    if (r.outcome === "granted") haptic(haptics, 14)
    onResult?.(r)
  }

  const allow = async () => {
    if (simulate === true) return setPhase("simulating")
    setPhase("requesting")
    if (simulate) {
      await new Promise((res) => setTimeout(res, 700))
      return finish({ outcome: simulate })
    }
    finish(await requestPermission(kind))
  }

  const recheck = async () => {
    if (simulate) return setPhase("ask")
    const s = await queryPermission(kind)
    if (s === "granted") finish({ outcome: "granted" })
    else if (s === "prompt") setPhase("ask")
    else setReason("Still blocked. Change the setting, then check again.")
  }

  const notNow = () => {
    onNotNow?.()
    setOpen(false)
  }

  if (!mounted) return null

  const list = benefits ?? copy.benefits
  const sheet = variant === "sheet"
  const busy = phase === "requesting" || phase === "simulating"
  const done = phase === "granted" || phase === "denied" || phase === "unsupported"

  const panel = (
    <div
      role="dialog"
      aria-modal
      aria-labelledby={titleId}
      aria-describedby={descId}
      {...props}
      onKeyDown={(e) => {
        if (e.key === "Escape" && phase !== "simulating") {
          e.stopPropagation()
          if (phase === "ask" || phase === "dismissed") notNow()
          else setOpen(false)
        }
      }}
      style={{ transform: shown ? "none" : sheet ? "translateY(105%)" : "translateY(24px)", opacity: sheet || shown ? 1 : 0, transition: \`transform 0.42s \${EASE}, opacity 0.3s \${EASE}\` }}
      className={permissionPromptVariants({ variant, className })}
    >
      {sheet ? <span aria-hidden className="mx-auto mt-2 h-[5px] w-9 shrink-0 rounded-full bg-muted-foreground/30" /> : null}
      <div className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5", sheet ? "pb-4 pt-3" : "pb-4 pt-14")}>
        {done ? (
          <ResultView phase={phase} kind={kind} titleId={titleId} descId={descId} reason={reason} steps={steps ?? copy.steps} />
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <span aria-hidden className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-from/15 to-brand-to/20 text-primary ring-1 ring-primary/15">
                <KindIcon variant="duotone" animate trigger="mount" className="size-7" />
                <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-popover bg-primary" />
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{copy.noun}</span>
            </div>
            <h2 id={titleId} className="mt-4 text-[20px] font-semibold leading-tight tracking-tight text-balance">{title ?? copy.title}</h2>
            <p id={descId} className="mt-1.5 text-[13.5px] leading-snug text-muted-foreground">{description ?? copy.description}</p>
            <ul className="mt-4 flex flex-col gap-3">
              {list.map((b, i) => {
                const BIcon = b.icon ?? CircleCheck
                return (
                  <li key={b.title} className="flex gap-3 animate-slide-in-bottom" style={{ animationDelay: \`\${120 + i * 60}ms\` }}>
                    <span aria-hidden className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <BIcon className="size-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium leading-snug">{b.title}</span>
                      {b.text ? <span className="block text-[12.5px] leading-snug text-muted-foreground">{b.text}</span> : null}
                    </span>
                  </li>
                )
              })}
            </ul>
            {phase === "dismissed" ? (
              <p role="status" className="mt-4 rounded-lg bg-muted px-3 py-2 text-[12.5px] text-muted-foreground">
                The browser's question was closed without an answer. You can ask again whenever you're ready.
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className={cn("flex shrink-0 flex-col gap-1.5 px-5 pt-2", sheet ? "pb-5" : "pb-8")}>
        {done ? (
          phase === "denied" ? (
            <>
              <Button size="lg" className="w-full rounded-full" onPress={recheck}>Check again</Button>
              <Button size="lg" variant="ghost" className="w-full rounded-full" onPress={() => setOpen(false)}>Close</Button>
            </>
          ) : (
            <Button size="lg" variant={phase === "granted" ? "default" : "outline"} className="w-full rounded-full" onPress={() => setOpen(false)}>
              {phase === "granted" ? "Done" : "Close"}
            </Button>
          )
        ) : (
          <>
            <Button size="lg" className="w-full rounded-full" aria-disabled={busy || undefined} onPress={() => !busy && allow()}>
              {busy ? (
                <>
                  <Spinner size={14} /> Waiting for your answer
                </>
              ) : (
                allowLabel ?? copy.allow
              )}
            </Button>
            <Button size="lg" variant="ghost" className="w-full rounded-full" isDisabled={busy} onPress={notNow}>Not now</Button>
            <p className="pt-1 text-center text-[11.5px] leading-snug text-muted-foreground">
              {busy ? "Your browser is asking now. Choose Allow to continue." : "Your browser asks next. You can change this any time in Settings."}
            </p>
          </>
        )}
      </div>

      {phase === "simulating" ? (
        <SimulatedBrowserPrompt
          kind={kind}
          origin={simulatedOrigin}
          onChoose={(outcome) => finish({ outcome })}
        />
      ) : null}
    </div>
  )

  return (
    <div className={cn("pointer-events-none inset-0 z-40 overflow-hidden", contained ? "absolute" : "fixed")}>
      {sheet ? (
        <div
          aria-hidden
          onClick={() => !busy && (done ? setOpen(false) : notNow())}
          style={{ opacity: shown ? 0.42 : 0, transition: \`opacity 0.4s \${EASE}\` }}
          className="pointer-events-auto absolute inset-0 bg-black"
        />
      ) : null}
      <FocusScope contain restoreFocus autoFocus>
        {panel}
      </FocusScope>
    </div>
  )
}

function ResultView({ phase, kind, titleId, descId, reason, steps }: { phase: Phase; kind: PermissionKind; titleId: string; descId: string; reason?: string; steps: string[] }) {
  const copy = COPY[kind]
  if (phase === "granted") {
    return (
      <div className="flex flex-col items-center pb-2 pt-6 text-center">
        <span aria-hidden className="relative flex size-16 items-center justify-center rounded-full bg-success/12 text-success animate-zoom-in">
          <span className="absolute inset-0 animate-ping-slow rounded-full bg-success/15 [animation-iteration-count:1]" />
          <CircleCheck animate="draw" trigger="mount" className="size-8" />
        </span>
        <h2 id={titleId} className="mt-4 text-[20px] font-semibold tracking-tight">{copy.noun} allowed</h2>
        <p id={descId} role="status" className="mt-1.5 max-w-[30ch] text-[13.5px] leading-snug text-muted-foreground">{reason ?? copy.granted}</p>
      </div>
    )
  }
  if (phase === "unsupported") {
    return (
      <div className="flex flex-col items-center pb-2 pt-6 text-center">
        <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <copy.icon className="size-7" />
        </span>
        <h2 id={titleId} className="mt-4 text-[20px] font-semibold tracking-tight">{copy.noun} isn't available</h2>
        <p id={descId} role="status" className="mt-1.5 max-w-[30ch] text-[13.5px] leading-snug text-muted-foreground">
          {reason ?? \`This browser can't use \${copy.noun.toLowerCase()}.\`} Everything else still works.
        </p>
      </div>
    )
  }
  return (
    <div className="flex flex-col pt-3">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-2xl bg-warning/15 text-warning-foreground dark:text-warning">
        <Lock className="size-6" />
      </span>
      <h2 id={titleId} className="mt-4 text-[20px] font-semibold tracking-tight">{copy.noun} is blocked</h2>
      <p id={descId} role="status" className="mt-1.5 text-[13.5px] leading-snug text-muted-foreground">
        {reason ?? "That's fine, the app still works. If you change your mind, the browser won't ask again, so turn it on here:"}
      </p>
      <h3 className="mt-4 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Settings aria-hidden className="size-3.5" /> How to turn it on
      </h3>
      <ol className="mt-2 flex flex-col gap-2">
        {steps.map((s, i) => (
          <li key={s} className="flex gap-2.5 rounded-xl border bg-card px-3 py-2.5 text-[13px] leading-snug">
            <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground tabular-nums">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** A neutral stand-in for the browser's own prompt, clearly labelled as simulated. */
function SimulatedBrowserPrompt({ kind, origin, onChoose }: { kind: PermissionKind; origin: string; onChoose: (o: PermissionOutcome) => void }) {
  const copy = COPY[kind]
  const id = useId()
  const verb = kind === "notifications" ? "Show notifications" : kind === "location" ? "Know your location" : "Use your camera"
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-foreground/25 p-4 animate-fade-in">
      <FocusScope contain autoFocus restoreFocus>
        <div
          role="alertdialog"
          aria-modal
          aria-labelledby={id}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation()
              onChoose("dismissed")
            }
          }}
          className="w-full max-w-[250px] rounded-2xl border bg-background p-4 shadow-xl animate-zoom-in"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-dashed px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Simulated browser prompt</span>
            <Button size="icon-xs" variant="ghost" aria-label="Close without choosing" onPress={() => onChoose("dismissed")} className="rounded-full text-muted-foreground">
              <X aria-hidden />
            </Button>
          </div>
          <p id={id} className="mt-3 text-[13px] leading-snug">
            <span className="font-semibold">{origin}</span> wants to
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-[13px] text-muted-foreground">
            <copy.icon aria-hidden className="size-4" /> {verb}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" onPress={() => onChoose("denied")}>Block</Button>
            <Button size="sm" onPress={() => onChoose("granted")}>Allow</Button>
          </div>
        </div>
      </FocusScope>
    </div>
  )
}
`;export{e as default};