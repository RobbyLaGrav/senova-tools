var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { cn } from "@/lib/utils"

export type HapticPattern = "selection" | "light" | "medium" | "heavy" | "success" | "warning" | "error"

/** Vibration timings in ms (on, off, on, ...) for each named pattern, tuned to feel distinct on phones with a vibration motor. */
export const HAPTIC_PATTERNS: Record<HapticPattern, number[]> = {
  selection: [6],
  light: [12],
  medium: [22],
  heavy: [40],
  success: [14, 70, 26],
  warning: [28, 90, 28],
  error: [34, 55, 34, 55, 48],
}

export const HAPTIC_PATTERN_NAMES = Object.keys(HAPTIC_PATTERNS) as HapticPattern[]

/** Token colour each pattern's visual pulse uses. */
const TONE: Record<HapticPattern, string> = {
  selection: "var(--color-primary)",
  light: "var(--color-primary)",
  medium: "var(--color-primary)",
  heavy: "var(--color-primary)",
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  error: "var(--color-destructive)",
}
/** How strong the visual pulse is (scale dip and ring width). */
const STRENGTH: Record<HapticPattern, number> = { selection: 0.35, light: 0.55, medium: 0.8, heavy: 1, success: 0.8, warning: 0.85, error: 0.9 }

export interface HapticResult {
  pattern: HapticPattern
  /** The timings that were (or would have been) sent to the vibration motor. */
  timings: number[]
  /** True when the device actually vibrated. */
  vibrated: boolean
  /** Why it didn't vibrate, when it didn't. */
  reason?: "unsupported" | "disabled" | "reduced-motion"
}

export interface HapticsContextValue {
  /** The device has a vibration API (many phone browsers; missing on some phones and most desktops). */
  supported: boolean
  /** The user's setting. Persisted by HapticsProvider. */
  enabled: boolean
  setEnabled: (enabled: boolean) => void
  /** The OS asks for reduced motion: vibration is skipped and the visual pulse loses its movement. */
  reducedMotion: boolean
  /** Fire a pattern. Pass the element that was touched to also give it a visual pulse (always shown, even without vibration). */
  trigger: (pattern: HapticPattern, target?: Element | null) => HapticResult
}

const HapticsContext = React.createContext<HapticsContextValue | null>(null)

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const read = () => setReduced(mq.matches)
    read()
    mq.addEventListener("change", read)
    return () => mq.removeEventListener("change", read)
  }, [])
  return reduced
}

function readStored(key: string): boolean | null {
  try {
    const v = window.localStorage.getItem(key)
    return v === "on" ? true : v === "off" ? false : null
  } catch {
    return null
  }
}
function writeStored(key: string, on: boolean) {
  try {
    window.localStorage.setItem(key, on ? "on" : "off")
  } catch {
    // Private mode or blocked storage: the setting just won't survive a reload.
  }
}

/** Plays the visual half of a haptic: a brief press-in and ring on the element, or just a colour flash under reduced motion. */
export function pulseElement(target: Element | null | undefined, pattern: HapticPattern, reducedMotion: boolean) {
  if (!target || typeof (target as HTMLElement).animate !== "function") return
  const el = target as HTMLElement
  const s = STRENGTH[pattern]
  const ring = (w: number, a: number) => \`0 0 0 \${w}px color-mix(in oklab, \${TONE[pattern]} \${a}%, transparent)\`
  if (reducedMotion) {
    el.animate([{ boxShadow: ring(3, 55) }, { boxShadow: ring(3, 0) }], { duration: 420, easing: "ease-out" })
    return
  }
  if (pattern === "error" || pattern === "warning") {
    const d = pattern === "error" ? 4 : 2.5
    el.animate(
      [
        { transform: "translateX(0)", boxShadow: ring(0, 60) },
        { transform: \`translateX(-\${d}px)\`, boxShadow: ring(4, 45), offset: 0.2 },
        { transform: \`translateX(\${d}px)\`, offset: 0.45 },
        { transform: \`translateX(-\${d / 2}px)\`, offset: 0.7 },
        { transform: "translateX(0)", boxShadow: ring(8, 0) },
      ],
      // "add" layers the shake on top of the element's own transform (centring, drag offsets) instead of replacing it.
      { duration: pattern === "error" ? 420 : 340, easing: "ease-out", composite: "add" },
    )
    return
  }
  el.animate(
    [
      { transform: "scale(1)", boxShadow: ring(0, 55) },
      { transform: \`scale(\${1 - 0.05 * s})\`, boxShadow: ring(2 + 3 * s, 40), offset: 0.3 },
      { transform: "scale(1)", boxShadow: ring(6 + 8 * s, 0) },
    ],
    { duration: 260 + 220 * s, easing: "cubic-bezier(0.16, 1, 0.3, 1)", composite: "add" },
  )
}

function useHapticsState(defaultEnabled: boolean, storageKey: string | null): HapticsContextValue {
  const [supported, setSupported] = React.useState(false)
  const [enabled, setEnabledState] = React.useState(defaultEnabled)
  const reducedMotion = useReducedMotion()
  React.useEffect(() => {
    setSupported(typeof navigator !== "undefined" && typeof navigator.vibrate === "function")
    if (storageKey) {
      const stored = readStored(storageKey)
      if (stored !== null) setEnabledState(stored)
    }
  }, [storageKey])
  const setEnabled = React.useCallback(
    (on: boolean) => {
      setEnabledState(on)
      if (storageKey) writeStored(storageKey, on)
      if (!on && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(0)
    },
    [storageKey],
  )
  const trigger = React.useCallback(
    (pattern: HapticPattern, target?: Element | null): HapticResult => {
      const timings = HAPTIC_PATTERNS[pattern]
      pulseElement(target, pattern, reducedMotion)
      if (!supported) return { pattern, timings, vibrated: false, reason: "unsupported" }
      if (!enabled) return { pattern, timings, vibrated: false, reason: "disabled" }
      if (reducedMotion) return { pattern, timings, vibrated: false, reason: "reduced-motion" }
      let vibrated = false
      try {
        vibrated = navigator.vibrate(timings)
      } catch {
        vibrated = false
      }
      return { pattern, timings, vibrated, reason: vibrated ? undefined : "unsupported" }
    },
    [supported, enabled, reducedMotion],
  )
  return React.useMemo(() => ({ supported, enabled, setEnabled, reducedMotion, trigger }), [supported, enabled, setEnabled, reducedMotion, trigger])
}

export interface HapticsProviderProps {
  children?: React.ReactNode
  /** Starting value before a stored choice is read. Default true. */
  defaultEnabled?: boolean
  /** localStorage key for the user's on/off choice; null to not persist. Default "senova-haptics". */
  storageKey?: string | null
}

/** Holds the app-wide haptics setting (persisted to localStorage, safely) and shares it with every useHaptics() below. */
export function HapticsProvider({ children, defaultEnabled = true, storageKey = "senova-haptics" }: HapticsProviderProps) {
  const value = useHapticsState(defaultEnabled, storageKey)
  return <HapticsContext.Provider value={value}>{children}</HapticsContext.Provider>
}

/**
 * Named haptic patterns (selection, light, medium, heavy, success, warning, error) with a visual pulse on the touched
 * element every time. Vibrates only where \`navigator.vibrate\` exists, haptics are on and reduced motion is off; read
 * \`supported\` to show it. Works without a provider (not persisted); wrap the app in HapticsProvider to share the setting.
 */
export function useHaptics(): HapticsContextValue {
  const ctx = React.useContext(HapticsContext)
  const local = useHapticsState(true, null)
  return ctx ?? local
}

type Ripple = { id: number; x: number; y: number; size: number }

export interface HapticFeedbackProps extends AriaButtonProps {
  /** Pattern fired on press. Default "light". */
  pattern?: HapticPattern
  /** Called after the pattern fires, with what happened (vibrated or visual only). */
  onHaptic?: (result: HapticResult) => void
  /** Show the ink ripple from the press point. Default true. */
  ripple?: boolean
}

/**
 * A pressable surface that fires a haptic pattern with an ink ripple from the press point and a pulse, so people on
 * devices that can't vibrate (and on desktops) get the same feedback. Style it like any button; use useHaptics() for other controls.
 */
export function HapticFeedback({ pattern = "light", onHaptic, ripple = true, onPress, onPressStart, className, children, ...props }: HapticFeedbackProps) {
  const { trigger, reducedMotion } = useHaptics()
  const [ripples, setRipples] = React.useState<Ripple[]>([])
  const nextId = React.useRef(0)
  const ref = React.useRef<HTMLButtonElement>(null)
  return (
    <AriaButton
      {...props}
      ref={ref}
      data-haptic={pattern}
      onPressStart={(e) => {
        onPressStart?.(e)
        const el = ref.current
        if (!ripple || !el || reducedMotion) return
        const r = el.getBoundingClientRect()
        const keyboard = e.pointerType === "keyboard" || e.pointerType === "virtual"
        const x = keyboard ? r.width / 2 : e.x
        const y = keyboard ? r.height / 2 : e.y
        const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))
        const id = nextId.current++
        setRipples((list) => [...list.slice(-3), { id, x, y, size }])
        setTimeout(() => setRipples((list) => list.filter((p) => p.id !== id)), 650)
      }}
      onPress={(e) => {
        const result = trigger(pattern, ref.current)
        onHaptic?.(result)
        onPress?.(e)
      }}
      className={composeRenderProps(className, (c) =>
        cn("relative isolate cursor-default overflow-hidden outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring", c),
      )}
    >
      {composeRenderProps(children, (kids) => (
        <>
          {kids}
          {ripples.map((p) => (
            <span
              key={p.id}
              aria-hidden
              style={{ left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size, background: \`color-mix(in oklab, \${TONE[pattern]} 22%, transparent)\` }}
              className="pointer-events-none absolute -z-10 animate-[senova-haptic-ripple_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards] rounded-full"
            />
          ))}
          <style href="senova-haptic-css" precedence="default">{\`@keyframes senova-haptic-ripple{from{transform:scale(0);opacity:1}to{transform:scale(1);opacity:0}}\`}</style>
        </>
      ))}
    </AriaButton>
  )
}
`;export{e as default};