var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { cn } from "@/lib/utils"

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking"

const CSS = \`
@keyframes senova-orb-morph{0%,100%{border-radius:58% 42% 51% 49%/47% 56% 44% 53%}33%{border-radius:44% 56% 39% 61%/58% 41% 59% 42%}66%{border-radius:53% 47% 62% 38%/40% 60% 40% 60%}}
@keyframes senova-orb-spin{to{transform:rotate(360deg)}}
@keyframes senova-orb-breathe{0%,100%{transform:scale(.94)}50%{transform:scale(1)}}
@keyframes senova-orb-ripple{from{transform:scale(1);opacity:.5}to{transform:scale(1.7);opacity:0}}
[data-slot=voice-orb] .orb-blob{animation:senova-orb-morph var(--orb-morph,9s) ease-in-out infinite,senova-orb-spin var(--orb-spin,14s) linear infinite}
[data-slot=voice-orb] .orb-blob.b2{animation-direction:reverse;animation-duration:calc(var(--orb-morph,9s)*1.3),calc(var(--orb-spin,14s)*.8)}
[data-slot=voice-orb] .orb-blob.b3{animation-duration:calc(var(--orb-morph,9s)*.8),calc(var(--orb-spin,14s)*1.5)}
[data-slot=voice-orb][data-state=idle] .orb-core{animation:senova-orb-breathe 4.5s ease-in-out infinite}
[data-slot=voice-orb][data-state=thinking]{--orb-spin:2.6s;--orb-morph:4s}
[data-slot=voice-orb][data-state=speaking]{--orb-morph:3s;--orb-spin:9s}
[data-slot=voice-orb][data-state=listening]{--orb-morph:6s}
[data-slot=voice-orb] .orb-ripple{animation:senova-orb-ripple 2.4s cubic-bezier(.2,.6,.3,1) infinite}
@media (prefers-reduced-motion:reduce){[data-slot=voice-orb] *{animation:none!important}}
\`

export interface VoiceOrbProps extends Omit<React.ComponentProps<"div">, "children" | "onClick"> {
  state?: VoiceOrbState
  /** Live audio level from 0 to 1 (mic input while listening, output while speaking). Smoothed internally. */
  level?: number
  /** Diameter in px. Default 160. */
  size?: number
  /** Makes the orb a button (e.g. tap to talk / interrupt). */
  onPress?: () => void
  /** Accessible label; defaults to the state. */
  label?: string
  /** Show the state caption under the orb. Default false. */
  showCaption?: boolean
}

const captions: Record<VoiceOrbState, string> = { idle: "Tap to talk", listening: "Listening", thinking: "Thinking", speaking: "Speaking" }

/**
 * An animated voice-assistant orb: soft brand-coloured blobs that breathe when idle, swell with the mic level while
 * listening, swirl while thinking and pulse with the voice while speaking. Pure CSS, driven by \`state\` and \`level\`;
 * level smoothing runs in requestAnimationFrame without re-rendering. Pass \`onPress\` to make it a button.
 */
export function VoiceOrb({ state = "idle", level = 0, size = 160, onPress, label, showCaption, className, style, ...props }: VoiceOrbProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const target = React.useRef(level)
  target.current = state === "listening" || state === "speaking" ? Math.max(0, Math.min(1, level)) : 0

  React.useEffect(() => {
    let raf = 0
    let v = 0
    const tick = () => {
      // Fast attack, slow release, like a VU meter.
      const t = target.current
      v += (t - v) * (t > v ? 0.35 : 0.08)
      ref.current?.style.setProperty("--lvl", v.toFixed(3))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const orb = (
    <span className="relative block" style={{ width: size, height: size }}>
      {/* glow */}
      <span
        aria-hidden
        className="absolute inset-[-18%] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-to)_45%,transparent),transparent_65%)] blur-xl transition-opacity duration-700"
        style={{ opacity: "calc(0.35 + var(--lvl, 0) * 0.65)", transform: "scale(calc(0.9 + var(--lvl, 0) * 0.35))" }}
      />
      {/* ripples while listening */}
      {state === "listening" ? (
        <>
          <span aria-hidden className="orb-ripple absolute inset-0 rounded-full border border-brand-to/40" />
          <span aria-hidden className="orb-ripple absolute inset-0 rounded-full border border-brand-to/30 [animation-delay:1.2s]" />
        </>
      ) : null}
      <span
        aria-hidden
        className="orb-core absolute inset-0 overflow-hidden rounded-full bg-gradient-to-br from-brand-from to-brand-to shadow-[inset_0_-12px_30px_color-mix(in_oklch,black_25%,transparent),0_18px_40px_-12px_var(--brand-to)] transition-transform duration-150 ease-out"
        style={{ transform: state === "idle" ? undefined : \`scale(calc(\${state === "thinking" ? 0.88 : 0.92} + var(--lvl, 0) * 0.16))\` }}
      >
        <span className="orb-blob absolute -left-[10%] -top-[15%] h-[85%] w-[85%] bg-[radial-gradient(circle_at_40%_40%,var(--chart-5),transparent_70%)] opacity-80 mix-blend-screen blur-md" />
        <span className="orb-blob b2 absolute -bottom-[20%] -right-[5%] h-[80%] w-[80%] bg-[radial-gradient(circle_at_50%_50%,var(--chart-4),transparent_68%)] opacity-60 mix-blend-screen blur-md" />
        <span
          className="orb-blob b3 absolute left-[15%] top-[20%] h-[65%] w-[65%] bg-[radial-gradient(circle,color-mix(in_oklch,white_90%,transparent),transparent_65%)] mix-blend-overlay blur-sm"
          style={{ opacity: "calc(0.35 + var(--lvl, 0) * 0.6)" }}
        />
        {state === "thinking" ? (
          <span className="orb-blob absolute inset-[8%] rounded-full bg-[conic-gradient(from_0deg,transparent,color-mix(in_oklch,white_55%,transparent),transparent_40%)] opacity-70 mix-blend-overlay [--orb-morph:3s]" />
        ) : null}
        {/* glass highlight */}
        <span className="absolute left-[18%] top-[9%] h-[28%] w-[45%] rounded-full bg-[radial-gradient(ellipse,color-mix(in_oklch,white_55%,transparent),transparent_70%)]" />
      </span>
    </span>
  )

  const text = label ?? captions[state]
  return (
    <div
      ref={ref}
      data-slot="voice-orb"
      data-state={state}
      className={cn("inline-flex flex-col items-center gap-4", className)}
      style={style}
      {...props}
    >
      <style href="senova-voice-orb" precedence="senova">{CSS}</style>
      {onPress ? (
        <AriaButton
          aria-label={text}
          onPress={onPress}
          className="cursor-pointer rounded-full outline-none transition-transform duration-200 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-4 data-[focus-visible]:ring-offset-background"
        >
          {orb}
        </AriaButton>
      ) : (
        <span role="img" aria-label={text}>{orb}</span>
      )}
      {showCaption ? (
        <span aria-live="polite" className="text-sm font-medium text-muted-foreground">{captions[state]}</span>
      ) : null}
    </div>
  )
}
`;export{e as default};