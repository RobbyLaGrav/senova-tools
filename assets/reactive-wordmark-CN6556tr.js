var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface ReactiveWordmarkProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The word to show. Default "Senova". */
  text?: string
  /** Font stack; use a variable font with weight (and ideally width) axes. Default the theme display font. */
  fontFamily?: string
  /** Weight at rest and with the cursor right on a letter. Default [800, 340]. */
  weight?: [number, number]
  /** Width axis (wdth) at rest and with the cursor on a letter. Default [100, 78]. Ignored by fonts without it. */
  width?: [number, number]
  /** Distance in px at which letters start reacting. Default 300. */
  radius?: number
  /** Gradient stops sliced across the letters, so the word reads as one sweep. Default the brand gradient. */
  gradient?: string[] | false
  /** Fade the word out toward its foot. Default false. */
  fade?: boolean
  /** Letters rise in on mount (CSS, runs before hydration). Default true. */
  rise?: boolean
}

const KEYFRAMES = "@keyframes senova-wordmark-rise{from{transform:translateY(105%)}}"
const DEFAULT_GRADIENT = ["var(--brand-from)", "var(--primary)", "var(--brand-to)"]

/**
 * A big wordmark whose letters thin and narrow as the cursor comes near, using a variable font's weight and width
 * axes with spring smoothing. One gradient is sliced across the letters. Screen readers get the plain text; touch
 * and reduced motion see the resting word. Size it with a text class, e.g. \`text-[12vw]\`.
 */
export function ReactiveWordmark({
  text = "Senova", fontFamily = "var(--font-display)", weight = [800, 340], width = [100, 78], radius = 300,
  gradient = DEFAULT_GRADIENT, fade = false, rise = true, className, style, ...props
}: ReactiveWordmarkProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const chars = Array.from(text)
  const [w0, w1] = weight
  const [d0, d1] = width

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const letters = Array.from(root.querySelectorAll<HTMLElement>("[data-letter]"))
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const n = letters.length
    const pos = new Float32Array(n), vel = new Float32Array(n), target = new Float32Array(n)
    let mx = -9999, my = -9999, frame = 0, last = 0

    const apply = (i: number) => {
      const t = Math.min(1, Math.max(0, pos[i]!))
      letters[i]!.style.fontVariationSettings = \`"wght" \${(w0 + (w1 - w0) * t).toFixed(1)}, "wdth" \${(d0 + (d1 - d0) * t).toFixed(1)}\`
      letters[i]!.style.fontWeight = String(Math.round(w0 + (w1 - w0) * t))
    }
    const measure = () => {
      for (let i = 0; i < n; i++) {
        if (mx < -1000) { target[i] = 0; continue }
        const r = letters[i]!.getBoundingClientRect()
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2))
        target[i] = Math.max(0, 1 - d / radius)
      }
    }
    const step = (now: number) => {
      frame = 0
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 1 / 60
      last = now
      measure()
      let moving = false
      // Critically-damped-ish spring (stiffness 180, damping 22), per letter.
      for (let i = 0; i < n; i++) {
        const a = 180 * (target[i]! - pos[i]!) - 22 * vel[i]!
        vel[i]! += a * dt
        pos[i]! += vel[i]! * dt
        if (Math.abs(target[i]! - pos[i]!) > 0.001 || Math.abs(vel[i]!) > 0.001) moving = true
        else { pos[i] = target[i]!; vel[i] = 0 }
        apply(i)
      }
      if (moving) frame = requestAnimationFrame(step)
      else last = 0
    }
    const kick = () => { if (!frame) frame = requestAnimationFrame(step) }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce.matches) return
      mx = e.clientX
      my = e.clientY
      kick()
    }
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget) { mx = my = -9999; kick() } }
    for (let i = 0; i < n; i++) apply(i)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("mouseout", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("mouseout", onLeave)
    }
  }, [text, w0, w1, d0, d1, radius])

  const stops = gradient ? gradient.join(", ") : ""
  const mask = fade ? "linear-gradient(to bottom, black 20%, transparent 105%)" : undefined

  return (
    <div
      ref={rootRef}
      data-slot="reactive-wordmark"
      className={cn("flex select-none justify-center overflow-hidden leading-[0.84] tracking-[-0.05em] text-[clamp(3.5rem,13vw,11rem)]", className)}
      style={{ fontFamily, maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    >
      {rise ? <style href="senova-wordmark" precedence="senova">{KEYFRAMES}</style> : null}
      <span className="sr-only">{text}</span>
      {chars.map((char, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block"
          style={rise ? { animation: \`senova-wordmark-rise 1.1s var(--ease-out-expo, cubic-bezier(0.16,1,0.3,1)) \${0.15 + i * 0.05}s both\` } : undefined}
        >
          <span
            data-letter
            className={cn("inline-block pb-[0.06em] whitespace-pre", gradient && "bg-clip-text text-transparent")}
            style={{
              fontWeight: w0,
              fontVariationSettings: \`"wght" \${w0}, "wdth" \${d0}\`,
              ...(gradient
                ? {
                    backgroundImage: \`linear-gradient(100deg, \${stops})\`,
                    backgroundSize: \`\${chars.length * 100}% 100%\`,
                    backgroundPosition: \`\${chars.length > 1 ? (i / (chars.length - 1)) * 100 : 50}% 50%\`,
                    WebkitBackgroundClip: "text",
                  }
                : null),
            }}
          >
            {char}
          </span>
        </span>
      ))}
    </div>
  )
}
`;export{e as default};