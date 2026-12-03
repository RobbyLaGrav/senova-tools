var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "p" | "div"

export interface WordRiseProps extends Omit<React.ComponentProps<"h1">, "children"> {
  /** The plain part of the headline. */
  text: string
  /** Optional phrase shown in the gradient, after \`text\` (or before it with \`accentFirst\`). */
  accent?: string
  /** Plain text after the accent phrase. */
  after?: string
  /** Put the accent phrase first. */
  accentFirst?: boolean
  /** Element to render. Default "h1". */
  as?: HeadingTag
  /** Delay before the first word, in ms. Default 80. */
  delay?: number
  /** Gap between words, in ms. Default 55. */
  stagger?: number
  /** Seconds each word takes to rise. Default 0.9. */
  duration?: number
  /** Gradient stops for the accent phrase. Default the brand gradient. */
  gradient?: string[]
  /** Class for the accent words. */
  accentClassName?: string
}

const KEYFRAMES =
  "@keyframes senova-word-rise{from{opacity:0;transform:translateY(0.45em) rotate(2deg);filter:blur(8px)}}" +
  "@media (prefers-reduced-motion: reduce){[data-slot=word-rise] [data-word]{animation:none!important}}"
const DEFAULT_GRADIENT = ["var(--brand-from)", "var(--primary)", "var(--brand-to)"]

const words = (s?: string) => (s ? s.trim().split(/\\s+/).filter(Boolean) : [])

/**
 * A headline that rises in word by word, with an optional gradient accent phrase whose words each show their slice
 * of one gradient. Pure CSS (no JS, no hydration wait), so it is safe for the page's largest headline. Re-run it by
 * changing its \`key\`.
 */
export function WordRise({
  text, accent, after, accentFirst, as = "h1", delay = 80, stagger = 55, duration = 0.9, gradient = DEFAULT_GRADIENT,
  accentClassName, className, ...props
}: WordRiseProps) {
  const Tag = as as React.ElementType
  const lead = words(text)
  const acc = words(accent)
  const tail = words(after)
  const accLen = acc.join(" ").length
  type Piece = { w: string; accentIndex?: number; offset?: number }
  const accentPieces: Piece[] = []
  let off = 0
  acc.forEach((w, i) => { accentPieces.push({ w, accentIndex: i, offset: off }); off += w.length + 1 })
  const plain = (list: string[]): Piece[] => list.map((w) => ({ w }))
  const pieces = accentFirst ? [...accentPieces, ...plain(lead), ...plain(tail)] : [...plain(lead), ...accentPieces, ...plain(tail)]
  const ease = "var(--ease-out-expo, cubic-bezier(0.16,1,0.3,1))"

  return (
    <Tag data-slot="word-rise" className={cn("text-balance", className)} {...props}>
      <style href="senova-word-rise" precedence="senova">{KEYFRAMES}</style>
      {pieces.map((p, i) => {
        const isAccent = p.accentIndex !== undefined
        // Slice one gradient across the accent words by character offset, so it reads as one continuous sweep.
        const slice: React.CSSProperties | undefined = isAccent
          ? {
              backgroundImage: \`linear-gradient(100deg, \${gradient.join(", ")})\`,
              backgroundSize: \`\${(accLen / p.w.length) * 100}% 100%\`,
              backgroundPosition: \`\${accLen > p.w.length ? (p.offset! / (accLen - p.w.length)) * 100 : 50}% 50%\`,
              WebkitBackgroundClip: "text",
            }
          : undefined
        return (
          <React.Fragment key={i}>
            {i > 0 ? " " : null}
            <span
              data-word
              className={cn("inline-block", isAccent && "bg-clip-text pr-[0.04em] text-transparent", isAccent && accentClassName)}
              style={{ animation: \`senova-word-rise \${duration}s \${ease} \${delay + i * stagger}ms both\`, ...slice }}
            >
              {p.w}
            </span>
          </React.Fragment>
        )
      })}
    </Tag>
  )
}
`;export{e as default};