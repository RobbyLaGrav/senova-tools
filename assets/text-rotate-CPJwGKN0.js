var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface TextRotateProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Words or short phrases to cycle through. */
  words: string[]
  /** Time each word stays, in ms. Default 2400. */
  interval?: number
  /** Transition style. Default "slide". */
  transition?: "slide" | "blur" | "drop"
  /** Animate letter by letter. Default true. */
  stagger?: boolean
  /** Pause cycling. */
  paused?: boolean
  /** Class for the word itself (colour, gradient, weight). */
  wordClassName?: string
}

const STATES = {
  slide: { idle: "translate-y-[0.7em] opacity-0", exit: "-translate-y-[0.7em] opacity-0", active: "translate-y-0 opacity-100" },
  blur: { idle: "translate-y-[0.25em] opacity-0 blur-[6px]", exit: "-translate-y-[0.15em] opacity-0 blur-[6px]", active: "translate-y-0 opacity-100 blur-0" },
  drop: { idle: "-translate-y-[0.6em] rotate-x-90 opacity-0", exit: "translate-y-[0.6em] -rotate-x-90 opacity-0", active: "translate-y-0 rotate-x-0 opacity-100" },
}

/**
 * Cycles through words in place with a per-letter slide, blur or drop transition, smoothly resizing to each word.
 * Put it inline in a headline: "Ship <TextRotate words={[...]} /> faster". The current word is exposed to screen readers.
 */
export function TextRotate({ words, interval = 2400, transition = "slide", stagger = true, paused, wordClassName, className, ...props }: TextRotateProps) {
  const [index, setIndex] = React.useState(0)
  const [prev, setPrev] = React.useState<number | null>(null)
  const [width, setWidth] = React.useState<number | undefined>(undefined)
  const refs = React.useRef<(HTMLSpanElement | null)[]>([])

  React.useEffect(() => {
    if (paused || words.length < 2) return
    const id = setInterval(() => {
      setIndex((i) => { setPrev(i); return (i + 1) % words.length })
    }, interval)
    return () => clearInterval(id)
  }, [paused, interval, words.length])

  React.useLayoutEffect(() => {
    const el = refs.current[index]
    if (!el) return
    const measure = () => setWidth(el.offsetWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [index, words])

  const s = STATES[transition]
  return (
    <span
      data-slot="text-rotate"
      className={cn("relative inline-grid justify-items-start whitespace-nowrap align-bottom transition-[width] duration-500 ease-out-expo [perspective:600px]", className)}
      style={{ width }}
      {...props}
    >
      <span className="sr-only">{words[index]}</span>
      {words.map((word, wi) => {
        const state = wi === index ? "active" : wi === prev ? "exit" : "idle"
        const chars = stagger ? Array.from(word) : [word]
        return (
          <span
            key={wi}
            aria-hidden
            ref={(el) => { refs.current[wi] = el }}
            className={cn("col-start-1 row-start-1 inline-flex", state === "idle" && "pointer-events-none", wordClassName)}
          >
            {chars.map((ch, ci) => (
              <span
                key={ci}
                className={cn("inline-block whitespace-pre transition-[transform,opacity,filter] duration-500 ease-out-expo will-change-transform", s[state])}
                style={{ transitionDelay: \`\${state === "idle" ? 0 : ci * (state === "exit" ? 18 : 28)}ms\`, transitionDuration: state === "idle" ? "0ms" : undefined }}
              >
                {ch}
              </span>
            ))}
          </span>
        )
      })}
    </span>
  )
}
`;export{e as default};