var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowDown, Check, Minus, Plus, RefreshCw, Smartphone } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { DeviceFrame } from "@/components/ui/device-frame"
import {
  HAPTIC_PATTERNS,
  HAPTIC_PATTERN_NAMES,
  HapticFeedback,
  HapticsProvider,
  useHaptics,
  type HapticPattern,
  type HapticResult,
} from "@/components/ui/haptics"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Haptics",
  description: "A useHaptics() hook with seven named patterns that vibrate where the device can and always pair it with a visual pulse or ripple, so phones without a vibration motor and desktops get feedback too. Off under reduced motion or when the user turns it off, with the setting remembered.",
  category: "Mobile",
  tags: ["mobile", "haptics", "vibration", "vibrate", "feedback", "tactile", "ripple", "pulse", "reduced motion", "settings", "stepper", "pull to refresh"],
  agent: "Wrap the app in <HapticsProvider> (persists the on/off choice under \`storageKey\`), then call \`const { trigger, supported, enabled, setEnabled } = useHaptics()\` and \`trigger(\\"success\\", element)\` from handlers: the element gets a visual pulse even when nothing vibrates. Patterns: selection (ticks, toggles), light/medium/heavy (presses, snapping past a threshold), success, warning (a limit), error. Use <HapticFeedback pattern> for a pressable surface with an ink ripple. Never rely on vibration alone: many phone browsers and all desktops can't vibrate.",
} satisfies Meta

const PATTERN_COPY: Record<HapticPattern, string> = {
  selection: "Picker ticks, toggles",
  light: "Small taps, chips",
  medium: "Snap past a threshold",
  heavy: "Big, deliberate moves",
  success: "Saved, paid, synced",
  warning: "Hit a limit",
  error: "Couldn't do it",
}
const PATTERN_TONE: Record<HapticPattern, string> = {
  selection: "bg-primary/60",
  light: "bg-primary/70",
  medium: "bg-primary/85",
  heavy: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
}

const SCALE_MS = 240

/** Draws a pattern's on/off timings along a time track, so you can see the rhythm you'd feel. */
function Waveform({ pattern, className }: { pattern: HapticPattern; className?: string }) {
  let at = 0
  const bars: { left: number; width: number }[] = []
  HAPTIC_PATTERNS[pattern].forEach((ms, i) => {
    if (i % 2 === 0) bars.push({ left: at, width: ms })
    at += ms
  })
  return (
    <span aria-hidden className={cn("relative block h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      {bars.map((b, i) => (
        <span key={i} style={{ left: \`\${(b.left / SCALE_MS) * 100}%\`, width: \`max(4px, \${(b.width / SCALE_MS) * 100}%)\` }} className={cn("absolute inset-y-0 rounded-full", PATTERN_TONE[pattern])} />
      ))}
    </span>
  )
}

const totalMs = (p: HapticPattern) => HAPTIC_PATTERNS[p].reduce((a, b) => a + b, 0)

function describe(r: HapticResult | null) {
  if (!r) return "Tap a pattern to feel it"
  const total = r.timings.reduce((a, b) => a + b, 0)
  if (r.vibrated) return \`\${r.pattern} · vibrated \${total} ms\`
  if (r.reason === "disabled") return \`\${r.pattern} · haptics off, visual only\`
  if (r.reason === "reduced-motion") return \`\${r.pattern} · reduced motion, visual only\`
  return \`\${r.pattern} · visual only (no vibration here)\`
}

function Screen({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <div className="flex size-full flex-col bg-muted/40 px-3.5 pb-4 pt-11">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{eyebrow}</p>
      <h3 className="mb-3 text-[22px] font-semibold tracking-tight">{title}</h3>
      {children}
    </div>
  )
}

function PatternsPhone({ last, onResult }: { last: HapticResult | null; onResult: (r: HapticResult) => void }) {
  const { supported, enabled, setEnabled, reducedMotion, trigger } = useHaptics()
  const switchRow = React.useRef<HTMLDivElement>(null)
  return (
    <Screen eyebrow="Settings" title="Haptics">
      <div ref={switchRow} className="rounded-2xl bg-background px-3.5 py-3 shadow-xs">
        <Switch
          labelPosition="start"
          isSelected={enabled}
          onChange={(on) => {
            setEnabled(on)
            if (on) onResult(trigger("selection", switchRow.current))
          }}
          description={supported ? "Vibrates on this device" : "Visual feedback only here"}
        >
          Haptic feedback
        </Switch>
      </div>
      <p className="mb-1.5 mt-4 px-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Patterns</p>
      <div className="grid grid-cols-2 gap-2">
        {HAPTIC_PATTERN_NAMES.map((p) => (
          <HapticFeedback
            key={p}
            pattern={p}
            onHaptic={onResult}
            aria-label={\`\${p}: \${PATTERN_COPY[p]}\`}
            className={cn(
              "flex flex-col items-start gap-1.5 rounded-2xl bg-background p-2.5 text-left shadow-xs transition-colors data-[hovered]:bg-background/70",
              p === "error" && "col-span-2",
              last?.pattern === p && "ring-1 ring-primary/30",
            )}
          >
            <span className="flex w-full items-baseline justify-between gap-2">
              <span className="text-[13px] font-semibold capitalize">{p}</span>
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground">{totalMs(p)} ms</span>
            </span>
            <span className="text-[11px] leading-tight text-muted-foreground">{PATTERN_COPY[p]}</span>
            <Waveform pattern={p} className="mt-0.5" />
          </HapticFeedback>
        ))}
      </div>
      <p role="status" className="mt-auto flex items-center justify-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-center text-[11px] text-muted-foreground shadow-xs">
        <span className={cn("size-1.5 shrink-0 rounded-full", last?.vibrated ? "bg-success" : last ? "bg-info" : "bg-muted-foreground/40")} />
        <span className="truncate">{reducedMotion && !last ? "Reduced motion is on: visual only" : describe(last)}</span>
      </p>
    </Screen>
  )
}

const MIN_GUESTS = 1
const MAX_GUESTS = 6
const PULL_AT = 64

function Stepper({ onResult }: { onResult: (r: HapticResult) => void }) {
  const { trigger } = useHaptics()
  const [guests, setGuests] = React.useState(2)
  const [limit, setLimit] = React.useState<string | null>(null)
  const valueRef = React.useRef<HTMLSpanElement>(null)
  const step = (d: 1 | -1, el: Element | null) => {
    const next = guests + d
    if (next < MIN_GUESTS || next > MAX_GUESTS) {
      setLimit(next > MAX_GUESTS ? \`Tables seat up to \${MAX_GUESTS}\` : "At least 1 guest")
      onResult(trigger("warning", valueRef.current))
      return
    }
    setLimit(null)
    setGuests(next)
    onResult(trigger("selection", el))
  }
  const btn = "flex size-8 items-center justify-center rounded-full bg-muted text-foreground outline-none data-[pressed]:scale-90 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring transition-transform [&_svg]:size-4"
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium">Guests</p>
        <p className={cn("truncate text-[12px]", limit ? "text-warning" : "text-muted-foreground")} aria-live="polite">{limit ?? "Saturday, 7:30 pm"}</p>
      </div>
      <div role="group" aria-label="Guests" className="flex items-center gap-2">
        <AriaButton aria-label="Fewer guests" onPress={(e) => step(-1, e.target)} className={btn}><Minus /></AriaButton>
        <span ref={valueRef} aria-live="polite" className="w-6 rounded-md text-center text-[16px] font-semibold tabular-nums">{guests}</span>
        <AriaButton aria-label="More guests" onPress={(e) => step(1, e.target)} className={btn}><Plus /></AriaButton>
      </div>
    </div>
  )
}

function PullToSync({ onResult }: { onResult: (r: HapticResult) => void }) {
  const { trigger } = useHaptics()
  const [pull, setPull] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const [syncing, setSyncing] = React.useState(false)
  const [syncedAt, setSyncedAt] = React.useState<string | null>(null)
  const knob = React.useRef<HTMLButtonElement>(null)
  const dragged = React.useRef(false)
  const armed = pull >= PULL_AT

  const sync = () => {
    setSyncing(true)
    setPull(0)
    setTimeout(() => {
      setSyncing(false)
      setSyncedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }))
      onResult(trigger("success", knob.current))
    }, 900)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || syncing) return
    dragged.current = false
    const startY = e.clientY
    let wasArmed = false
    let current = 0
    setDragging(true)
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      const dy = Math.max(0, ev.clientY - startY)
      if (dy > 4) dragged.current = true
      // Resists more the further you pull, like a spring.
      current = dy < PULL_AT ? dy : Math.min(PULL_AT + 16, PULL_AT + Math.sqrt(dy - PULL_AT) * 3)
      setPull(current)
      const nowArmed = current >= PULL_AT
      if (nowArmed !== wasArmed) {
        wasArmed = nowArmed
        onResult(trigger(nowArmed ? "medium" : "selection", knob.current))
      }
    }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      setDragging(false)
      if (current >= PULL_AT && ev.type === "pointerup") sync()
      else setPull(0)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <p className="text-[14px] font-medium">Pull to sync</p>
        <p className="text-[11px] text-muted-foreground" aria-live="polite">{syncing ? "Syncing…" : syncedAt ? \`Synced \${syncedAt}\` : "Not synced today"}</p>
      </div>
      <div onPointerDownCapture={onPointerDown} className="relative h-[116px] touch-none overflow-hidden rounded-xl bg-muted/70">
        <div aria-hidden className="absolute inset-x-6 top-[22px] border-t border-dashed border-muted-foreground/30" />
        <div aria-hidden style={{ top: 22 + PULL_AT }} className={cn("absolute inset-x-6 border-t-2 transition-colors", armed ? "border-primary" : "border-muted-foreground/30")} />
        <span aria-hidden style={{ top: 26 + PULL_AT }} className={cn("absolute right-6 text-[10px] font-medium transition-colors", armed ? "text-primary" : "text-muted-foreground")}>{armed ? "Release to sync" : "Pull past the line"}</span>
        <AriaButton
          ref={knob}
          aria-label={syncing ? "Syncing" : "Sync now (or drag down past the line)"}
          onPress={(e) => {
            // A drag ends with a press on the knob too: only a plain tap or a key press syncs from here.
            if (dragged.current && e.pointerType !== "keyboard" && e.pointerType !== "virtual") return
            if (!syncing) sync()
          }}
          style={{ transform: \`translate(-50%, \${pull}px)\`, transition: dragging ? "none" : "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
          className={cn(
            "absolute left-1/2 top-2 flex size-7 cursor-grab touch-none items-center justify-center rounded-full shadow-md outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-3.5",
            armed || syncing ? "bg-primary text-primary-foreground" : "bg-background text-foreground",
          )}
        >
          {syncing ? <RefreshCw className="animate-spin" /> : syncedAt && !pull ? <Check /> : <ArrowDown style={{ transform: \`rotate(\${armed ? 180 : 0}deg)\` }} className="transition-transform duration-200" />}
        </AriaButton>
      </div>
    </div>
  )
}

const TIPS = [0, 10, 15, 20, 25]

function TipSlider({ onResult }: { onResult: (r: HapticResult) => void }) {
  const { trigger } = useHaptics()
  const [tip, setTip] = React.useState(15)
  const wrap = React.useRef<HTMLDivElement>(null)
  return (
    <div ref={wrap} className="-m-1.5 rounded-xl p-1.5">
      <Slider
        label="Tip for Maya"
        value={tip}
        minValue={0}
        maxValue={25}
        step={5}
        marks={TIPS}
        formatValue={(v) => (v ? \`\${v}% · $\${((v / 100) * 96).toFixed(2)}\` : "No tip")}
        onChange={(v) => {
          const next = Array.isArray(v) ? v[0]! : v
          if (next === tip) return
          setTip(next)
          // Each detent ticks; the suggested 20% gets a firmer one.
          onResult(trigger(next === 20 ? "light" : "selection", wrap.current))
        }}
      />
    </div>
  )
}

function InUsePhone({ last, onResult }: { last: HapticResult | null; onResult: (r: HapticResult) => void }) {
  const { trigger } = useHaptics()
  const [quiet, setQuiet] = React.useState(true)
  const row = React.useRef<HTMLDivElement>(null)
  return (
    <Screen eyebrow="Fieldnote · Booking" title="In use">
      <div className="flex flex-col divide-y rounded-2xl bg-background px-3.5 shadow-xs">
        <div ref={row} className="-mx-3.5 rounded-t-2xl px-3.5 py-3">
          <Switch
            labelPosition="start"
            isSelected={quiet}
            onChange={(on) => {
              setQuiet(on)
              onResult(trigger(on ? "light" : "selection", row.current))
            }}
            description={quiet ? "Texts held until 8 am" : "Texts arrive any time"}
          >
            Quiet hours
          </Switch>
        </div>
        <div className="py-3">
          <Stepper onResult={onResult} />
        </div>
      </div>
      <div className="mt-3 rounded-2xl bg-background p-3.5 shadow-xs">
        <TipSlider onResult={onResult} />
      </div>
      <div className="mt-3 rounded-2xl bg-background p-3.5 shadow-xs">
        <PullToSync onResult={onResult} />
      </div>
      <p className="mt-auto px-1 text-center text-[11px] leading-snug text-muted-foreground">
        {last ? describe(last) : "Toggle, step past 6 guests, or drag the knob down"}
      </p>
    </Screen>
  )
}

function Panel({ count }: { count: number }) {
  const { supported, enabled, reducedMotion } = useHaptics()
  return (
    <aside aria-label="About haptics" className="flex w-full max-w-[300px] flex-col gap-4 text-[13px] text-muted-foreground @[1000px]:w-60">
      <div className="flex flex-col gap-2 rounded-xl border p-3">
        <p className="flex items-center gap-2 text-sm font-medium text-foreground"><Smartphone className="size-4" /> This device</p>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={supported ? "success" : "secondary"} dot>{supported ? "Vibration API available" : "No vibration API"}</Badge>
          <Badge variant={enabled ? "info" : "secondary"} dot>{enabled ? "Haptics on" : "Haptics off"}</Badge>
          {reducedMotion ? <Badge variant="warning" dot>Reduced motion</Badge> : null}
        </div>
        <p className="text-xs">{count ? \`\${count} \${count === 1 ? "pattern" : "patterns"} fired\` : "Nothing fired yet"}</p>
      </div>
      <ul className="flex flex-col gap-2">
        <li><span className="font-medium text-foreground">Always visible:</span> every pattern also pulses or ripples the control, because many phone browsers and desktops can't vibrate.</li>
        <li><span className="font-medium text-foreground">Respectful:</span> nothing vibrates under reduced motion or with the switch off, and the choice is remembered.</li>
        <li><span className="font-medium text-foreground">Meaningful:</span> selection for ticks, medium when you cross a threshold, warning at a limit, success when it's done.</li>
      </ul>
    </aside>
  )
}

export default function Example() {
  const [last, setLast] = React.useState<HapticResult | null>(null)
  const [count, setCount] = React.useState(0)
  const onResult = React.useCallback((r: HapticResult) => {
    setLast(r)
    setCount((c) => c + 1)
  }, [])
  return (
    <HapticsProvider storageKey="senova-haptics-demo">
      <div className="@container w-full">
        <div className="flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-6">
          <div className="w-[300px] max-w-full shrink-0">
            <DeviceFrame width={300}>
              <PatternsPhone last={last} onResult={onResult} />
            </DeviceFrame>
          </div>
          <div className="w-[300px] max-w-full shrink-0">
            <DeviceFrame width={300}>
              <InUsePhone last={last} onResult={onResult} />
            </DeviceFrame>
          </div>
          <Panel count={count} />
        </div>
      </div>
    </HapticsProvider>
  )
}
`;export{e as default};