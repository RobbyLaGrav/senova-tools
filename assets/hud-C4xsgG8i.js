var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export type HudKind = "loading" | "success" | "error" | "progress"

export interface HudOptions {
  kind?: HudKind
  /** Short status, e.g. "Saving…" or "Saved". */
  label: React.ReactNode
  /** Optional second line, e.g. "3 of 12 photos" or "Check your connection". */
  detail?: React.ReactNode
  /** 0-100, for kind "progress". */
  progress?: number
  /** Auto-dismiss after this many ms. Loading never auto-dismisses; progress counts from when it reaches 100. */
  duration?: number
  /** Plain-text version of the label for the live region when \`label\` is not a string. */
  announcement?: string
}

export interface HudState extends HudOptions {
  kind: HudKind
  /** Changes on every show() so the icon animation replays. */
  key: number
}

export interface UseHudOptions {
  /** Default auto-dismiss time in ms for success, error and finished progress. Default 1600 (error 2400). */
  duration?: number
  /** Buzz briefly on success and error where the device supports it (Android browsers). Off by default; reduced motion turns it off. */
  haptics?: boolean
}

export interface HudController {
  state: HudState | null
  /** Show a HUD (loading by default). Replaces whatever is showing. */
  show: (options: HudOptions) => void
  /** Change the HUD in place (label, detail, progress, kind) without replaying the entrance. */
  update: (patch: Partial<HudOptions>) => void
  /** Morph the current HUD (or a new one) into a success check, then auto-dismiss. */
  success: (label: React.ReactNode, options?: Omit<HudOptions, "label" | "kind">) => void
  /** Morph into an error cross, then auto-dismiss. */
  error: (label: React.ReactNode, options?: Omit<HudOptions, "label" | "kind">) => void
  dismiss: () => void
}

function buzz(enabled: boolean, pattern: number | number[]) {
  if (!enabled || typeof navigator === "undefined" || typeof window === "undefined") return
  if (!("vibrate" in navigator)) return
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
  try {
    navigator.vibrate(pattern)
  } catch {
    /* blocked by the browser */
  }
}

/**
 * Drives one HUD through its life: \`show({ label: "Saving…" })\`, then \`success("Saved")\` morphs the same HUD into a
 * check. Pass the returned controller to \`<Hud hud={...} />\`.
 */
export function useHud({ duration = 1600, haptics = false }: UseHudOptions = {}): HudController {
  const [state, setState] = React.useState<HudState | null>(null)
  const seq = React.useRef(0)
  const opts = React.useRef({ duration, haptics })
  opts.current = { duration, haptics }

  const show = React.useCallback((o: HudOptions) => setState({ kind: "loading", duration: opts.current.duration, ...o, key: ++seq.current }), [])
  const update = React.useCallback((patch: Partial<HudOptions>) => setState((s) => (s ? { ...s, ...patch } : s)), [])
  const finish = React.useCallback((kind: "success" | "error", label: React.ReactNode, o?: Omit<HudOptions, "label" | "kind">) => {
    buzz(opts.current.haptics, kind === "success" ? 12 : [18, 60, 18])
    setState((s) => ({
      ...(s ?? { key: ++seq.current }),
      progress: undefined,
      detail: undefined,
      ...o,
      kind,
      label,
      duration: o?.duration ?? (kind === "error" ? Math.round(opts.current.duration * 1.5) : opts.current.duration),
    }))
  }, [])
  const success = React.useCallback((label: React.ReactNode, o?: Omit<HudOptions, "label" | "kind">) => finish("success", label, o), [finish])
  const error = React.useCallback((label: React.ReactNode, o?: Omit<HudOptions, "label" | "kind">) => finish("error", label, o), [finish])
  const dismiss = React.useCallback(() => setState(null), [])

  return React.useMemo(() => ({ state, show, update, success, error, dismiss }), [state, show, update, success, error, dismiss])
}

export interface HudProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The controller from \`useHud()\`. */
  hud: HudController
  /** Block taps and clicks on what's behind while the HUD shows (adds a light scrim). Default false. */
  blocking?: boolean
  /** Position inside the nearest positioned parent (a phone frame, a card) instead of the viewport. */
  contained?: boolean
}

function StatusMark({ kind, progress, k }: { kind: HudKind; progress?: number; k: number }) {
  if (kind === "loading") return <Spinner size={30} className="text-foreground/80" />
  if (kind === "progress") {
    const p = Math.max(0, Math.min(100, progress ?? 0))
    const r = 19
    const c = 2 * Math.PI * r
    return (
      <span className="relative flex size-11 items-center justify-center">
        <svg viewBox="0 0 44 44" aria-hidden className="absolute inset-0 -rotate-90">
          <circle cx="22" cy="22" r={r} fill="none" strokeWidth="3.5" className="stroke-foreground/12" />
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - p / 100)}
            className={cn("transition-[stroke-dashoffset] duration-300 ease-out", p >= 100 ? "stroke-success" : "stroke-primary")}
          />
        </svg>
        <span className="text-[12px] font-semibold tabular-nums">{Math.round(p)}%</span>
      </span>
    )
  }
  const ok = kind === "success"
  // pathLength + data-anim="draw" uses the shared icon draw animation (and its reduced-motion handling).
  return (
    <svg
      key={\`\${kind}-\${k}\`}
      viewBox="0 0 44 44"
      aria-hidden
      data-anim="draw"
      data-trigger="mount"
      style={{ ["--icon-dur" as string]: "0.55s" }}
      className={cn("size-11 animate-[zoom-in_0.35s_var(--ease-spring)_both]", ok ? "text-success" : "text-destructive")}
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="22" cy="22" r="19" pathLength={1} className="opacity-30" />
      {ok ? <path d="m13.5 22.5 5.8 5.8L30.5 16.5" pathLength={1} /> : <path d="M15.5 15.5 28.5 28.5M28.5 15.5 15.5 28.5" pathLength={1} />}
    </svg>
  )
}

function plain(node: React.ReactNode): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

/**
 * A heads-up overlay in the middle of the screen for quick status: loading (spinner), success (drawn check), error
 * (drawn cross) and progress (ring with %). Drive it with \`useHud()\`; it auto-dismisses except while loading, never
 * takes focus or blocks input unless \`blocking\`, and announces changes in a polite live region. Use for short
 * confirmations of an action the person just took; use a toast when there's an Undo or more to read.
 */
export function Hud({ hud, blocking = false, contained = false, className, ...props }: HudProps) {
  const { state, dismiss } = hud
  // Keep the last state on screen while it fades out.
  const [shown, setShown] = React.useState<HudState | null>(state)
  const [leaving, setLeaving] = React.useState(false)
  React.useEffect(() => {
    if (state) {
      setShown(state)
      setLeaving(false)
      return
    }
    setLeaving(true)
    const t = setTimeout(() => {
      setShown(null)
      setLeaving(false)
    }, 180)
    return () => clearTimeout(t)
  }, [state])

  // Auto-dismiss: success, error and finished progress.
  const done = state && (state.kind === "success" || state.kind === "error" || (state.kind === "progress" && (state.progress ?? 0) >= 100))
  React.useEffect(() => {
    if (!state || !done) return
    const t = setTimeout(dismiss, state.duration ?? 1600)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.key, state?.kind, done, state?.duration, dismiss])

  // Announce politely; progress only in 25% steps so screen readers aren't flooded.
  const [said, setSaid] = React.useState("")
  const step = state?.kind === "progress" ? Math.floor((state.progress ?? 0) / 25) : -1
  React.useEffect(() => {
    if (!state) return
    const text = state.announcement ?? plain(state.label)
    const extra = state.kind === "progress" ? \` \${Math.round(state.progress ?? 0)}%\` : state.detail && plain(state.detail) ? \`. \${plain(state.detail)}\` : ""
    setSaid(\`\${text}\${extra}\`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.key, state?.kind, plain(state?.label), step])

  const s = shown
  return (
    <div
      {...props}
      data-slot="hud"
      aria-busy={blocking && !!state ? true : undefined}
      className={cn(
        "inset-0 z-50 flex items-center justify-center",
        contained ? "absolute" : "fixed",
        blocking && state ? "pointer-events-auto" : "pointer-events-none",
        className,
      )}
    >
      <span role="status" aria-live="polite" aria-atomic className="sr-only">
        {said}
      </span>
      {blocking && s ? (
        <div aria-hidden className={cn("absolute inset-0 bg-background/30 transition-opacity duration-200", leaving ? "opacity-0" : "opacity-100")} />
      ) : null}
      {s ? (
        <div
          aria-hidden
          data-kind={s.kind}
          key={s.key}
          className={cn(
            "relative flex min-h-[132px] w-max min-w-[148px] max-w-[min(212px,calc(100%-48px))] flex-col items-center justify-center gap-2.5 rounded-[26px] px-4 py-5 text-center",
            "border border-foreground/8 bg-popover/90 text-popover-foreground shadow-xl backdrop-blur-xl backdrop-saturate-150",
            leaving ? "animate-[zoom-out_0.18s_ease-in_both]" : "animate-[zoom-in_0.3s_var(--ease-spring)_both]",
          )}
        >
          <StatusMark kind={s.kind} progress={s.progress} k={s.key} />
          <span className="flex flex-col gap-0.5">
            <span className="text-[14px] font-semibold leading-tight tracking-tight">{s.label}</span>
            {s.detail ? <span className="text-[12px] leading-snug text-muted-foreground">{s.detail}</span> : null}
          </span>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};