var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

const KEYFRAMES =
  "@keyframes senova-token-in{from{opacity:0;filter:blur(3px)}to{opacity:1;filter:blur(0)}}" +
  "@keyframes senova-caret-breathe{0%,100%{opacity:1}50%{opacity:.35}}" +
  "@media (prefers-reduced-motion:reduce){[data-slot=streaming-token]{animation:none!important}[data-slot=streaming-caret]{animation:none!important}}"

/** Split text into model-like tokens: short word pieces with their leading whitespace, punctuation on its own. */
export function tokenizeForStreaming(text: string): string[] {
  return text.match(/\\s*[\\p{L}\\p{N}]{1,5}|\\s*[^\\s\\p{L}\\p{N}]|\\s+/gu) ?? []
}

export interface UseStreamingTextOptions {
  /** Reveal progressively. When false and nothing has streamed yet, the full text shows at once. Default true. */
  active?: boolean
  /** Average tokens per second. Default 38. */
  speed?: number
  /** Pause between tokens (true) or freeze where it is. Default true. */
  playing?: boolean
  onComplete?: () => void
}

/**
 * Reveals \`text\` token by token at a natural, slightly uneven cadence with short holds after punctuation.
 * If \`text\` grows while streaming (a live model response) it keeps going from where it is; if it changes to
 * something new it restarts. Reduced motion shows the text immediately.
 */
export function useStreamingText(text: string, { active = true, speed = 38, playing = true, onComplete }: UseStreamingTextOptions = {}) {
  const tokens = React.useMemo(() => tokenizeForStreaming(text), [text])
  const [count, setCount] = React.useState(() => (active ? 0 : tokens.length))
  const started = React.useRef(active)
  const prevText = React.useRef(text)
  // Set once the text grows after mount: a live stream, where catching up matters more than cadence.
  const live = React.useRef(false)
  const done = count >= tokens.length
  const completeRef = React.useRef(onComplete)
  completeRef.current = onComplete

  if (active) started.current = true

  // A different message (not a continuation) starts over.
  React.useEffect(() => {
    const prev = prevText.current
    prevText.current = text
    if (prev === text) return
    if (!text.startsWith(prev.slice(0, Math.max(0, prev.length - 8)))) { live.current = false; setCount(active ? 0 : tokenizeForStreaming(text).length) }
    else live.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  React.useEffect(() => {
    if (!started.current) { setCount(tokens.length); return }
    if (done || !playing) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setCount(tokens.length); return }
    const last = tokens[count - 1] ?? ""
    const base = 1000 / speed
    // Catch up faster when far behind, so a live stream never lags far behind the model.
    const behind = tokens.length - count
    const hurry = !active ? 0.35 : live.current ? (behind > 60 ? 0.25 : behind > 25 ? 0.6 : 1) : 1
    const hold = /[.!?]$/.test(last) ? base * 5 : /[,;:]$/.test(last) ? base * 2.2 : /\\n$/.test(last) ? base * 3 : 0
    const delay = (base * (0.55 + Math.random() * 0.9) + hold) * hurry
    const step = live.current || !active ? (behind > 40 ? 3 : behind > 12 ? 2 : 1) : 1
    const t = setTimeout(() => setCount((c) => Math.min(tokens.length, c + step)), delay)
    return () => clearTimeout(t)
  }, [count, tokens, done, playing, speed, active])

  React.useEffect(() => {
    if (done && started.current && tokens.length) completeRef.current?.()
  }, [done, tokens.length])

  const visible = tokens.slice(0, count).join("")
  return { text: visible, tokens, count, done, isStreaming: started.current && (!done || active) }
}

export interface StreamingTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The full text (or the text so far, for a live stream). */
  text: string
  /** Animate the reveal. Set false to show text instantly. Default true. */
  streaming?: boolean
  /** Tokens per second. Default 38. */
  speed?: number
  /** Pause and resume the reveal. Default true. */
  playing?: boolean
  /** Show the soft caret while streaming. Default true. */
  caret?: boolean
  /** Keep the caret after finishing (e.g. while the model is still connected). */
  holdCaret?: boolean
  onComplete?: () => void
}

/** The soft, breathing caret used at the end of streaming text. Exported for other AI surfaces. */
export function StreamingCaret({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="streaming-caret"
      aria-hidden
      className={cn("ml-0.5 inline-block h-[1.05em] w-[0.42em] translate-y-[0.16em] rounded-[3px] bg-gradient-to-b from-primary to-primary/50 shadow-[0_0_10px_var(--primary)]", className)}
      style={{ animation: "senova-caret-breathe 1.1s ease-in-out infinite" }}
      {...props}
    >
      <style href="senova-streaming-text" precedence="senova">{KEYFRAMES}</style>
    </span>
  )
}

/**
 * Text that streams in token by token like a model reply, with fresh tokens fading up from a soft blur and a breathing caret.
 * Controlled by \`streaming\`, \`playing\` and \`speed\`; grows smoothly if \`text\` is appended to. Screen readers get the full text once.
 */
export function StreamingText({ text, streaming = true, speed, playing, caret = true, holdCaret, onComplete, className, ...props }: StreamingTextProps) {
  const s = useStreamingText(text, { active: streaming, speed, playing, onComplete })
  const FRESH = 4
  const settled = s.tokens.slice(0, Math.max(0, s.count - FRESH)).join("")
  const freshStart = Math.max(0, s.count - FRESH)
  const fresh = s.tokens.slice(freshStart, s.count)
  let offset = settled.length
  const showCaret = caret && ((!s.done && s.isStreaming) || holdCaret)
  return (
    <span data-slot="streaming-text" data-streaming={!s.done || undefined} className={cn("whitespace-pre-wrap", className)} {...props}>
      <style href="senova-streaming-text" precedence="senova">{KEYFRAMES}</style>
      <span className="sr-only">{s.done ? text : ""}</span>
      <span aria-hidden>
        {settled}
        {fresh.map((tok) => {
          const key = offset
          offset += tok.length
          return (
            <span key={key} data-slot="streaming-token" style={{ animation: "senova-token-in 360ms cubic-bezier(0.16,1,0.3,1) both" }}>
              {tok}
            </span>
          )
        })}
        {showCaret ? <StreamingCaret /> : null}
      </span>
    </span>
  )
}
`;export{e as default};