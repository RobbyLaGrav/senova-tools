var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface TypewriterProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Phrases to type, delete and cycle through. */
  phrases: string[]
  /** Ms per typed character. Default 55. */
  typeSpeed?: number
  /** Ms per deleted character. Default 28. */
  deleteSpeed?: number
  /** Ms to hold a finished phrase. Default 1800. */
  pause?: number
  /** Loop forever; when false, stops on the last phrase. Default true. */
  loop?: boolean
  /** Caret shape, or "none". Default "bar". */
  caret?: "bar" | "block" | "underscore" | "none"
  /** Class for the caret (e.g. a colour). */
  caretClassName?: string
}

/**
 * Types and deletes phrases character by character with a blinking caret that stays solid while typing.
 * Slight timing jitter makes it feel human. Screen readers get the full phrase; reduced motion swaps phrases without typing.
 */
export function Typewriter({
  phrases, typeSpeed = 55, deleteSpeed = 28, pause = 1800, loop = true, caret = "bar", caretClassName, className, ...props
}: TypewriterProps) {
  const [index, setIndex] = React.useState(0)
  const [text, setText] = React.useState("")
  const [phase, setPhase] = React.useState<"typing" | "holding" | "deleting">("typing")
  const phrase = phrases[index % phrases.length] ?? ""

  React.useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let t: ReturnType<typeof setTimeout>
    if (reduce) {
      setText(phrase)
      if (!loop && index >= phrases.length - 1) return
      t = setTimeout(() => setIndex((i) => (i + 1) % phrases.length), pause + 1200)
      return () => clearTimeout(t)
    }
    if (phase === "typing") {
      if (text === phrase) { setPhase("holding"); return }
      const jitter = typeSpeed * (0.6 + Math.random() * 0.8)
      const extra = /[,.!?]/.test(text.slice(-1)) ? typeSpeed * 4 : 0
      t = setTimeout(() => setText(phrase.slice(0, text.length + 1)), jitter + extra)
    } else if (phase === "holding") {
      if (!loop && index >= phrases.length - 1) return
      t = setTimeout(() => setPhase("deleting"), pause)
    } else {
      if (text === "") { setIndex((i) => (i + 1) % phrases.length); setPhase("typing"); return }
      t = setTimeout(() => setText(text.slice(0, -1)), deleteSpeed)
    }
    return () => clearTimeout(t)
  }, [text, phase, phrase, index, phrases.length, typeSpeed, deleteSpeed, pause, loop])

  const typing = phase !== "holding"
  return (
    <span data-slot="typewriter" className={cn("whitespace-pre-wrap", className)} {...props}>
      <span className="sr-only">{phrase}</span>
      <span aria-hidden>
        {text}
        {caret !== "none" ? (
          <span
            className={cn(
              "relative ml-[0.06em] inline-block bg-primary align-baseline",
              caret === "bar" && "h-[1.05em] w-[0.08em] min-w-[2px] translate-y-[0.14em] rounded-full",
              caret === "block" && "h-[1.05em] w-[0.55em] translate-y-[0.14em] opacity-80",
              caret === "underscore" && "h-[0.1em] min-h-[2px] w-[0.6em]",
              !typing && "animate-blink",
              caretClassName,
            )}
          />
        ) : null}
      </span>
    </span>
  )
}
`;export{e as default};