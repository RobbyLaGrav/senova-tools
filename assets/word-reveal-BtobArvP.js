var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

export interface WordRevealProps extends Omit<React.ComponentProps<"p">, "children"> {
  /** The text to reveal. */
  children: string
  /**
   * "view": words blur and rise in one after another when the text enters view.
   * "scroll": each word brightens as you scroll through it (scroll-linked, works inside scroll containers).
   */
  mode?: "view" | "scroll"
  /** Ms between words in "view" mode. Default 60. */
  stagger?: number
  /** Opacity of not-yet-revealed words in "scroll" mode. Default 0.15. */
  dimOpacity?: number
}

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  let p = el?.parentElement ?? null
  while (p && p !== document.body) {
    const oy = getComputedStyle(p).overflowY
    if ((oy === "auto" || oy === "scroll" || oy === "overlay") && p.scrollHeight > p.clientHeight) return p
    p = p.parentElement
  }
  return null
}

/**
 * Reveals a paragraph word by word: on entering view, or linked to scroll position for long-form storytelling.
 * The full sentence is always in the DOM for screen readers and search. Reduced motion shows it immediately.
 */
export function WordReveal({ children, mode = "view", stagger = 60, dimOpacity = 0.15, className, ...props }: WordRevealProps) {
  const words = React.useMemo(() => children.split(/(\\s+)/).filter((w) => w.length), [children])
  const [inViewRef, inView] = useInView<HTMLParagraphElement>({ once: true, amount: 0.4 })
  const el = React.useRef<HTMLParagraphElement | null>(null)
  const [progress, setProgress] = React.useState(0)
  const [reduce, setReduce] = React.useState(false)

  React.useEffect(() => { setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches) }, [])

  React.useEffect(() => {
    if (mode !== "scroll" || !el.current) return
    const node = el.current
    let frame = 0
    const measure = () => {
      frame = 0
      const root = scrollParent(node)
      const rr = root ? root.getBoundingClientRect() : { top: 0, height: window.innerHeight }
      const r = node.getBoundingClientRect()
      const start = rr.top + rr.height * 0.9
      const end = rr.top + rr.height * 0.4 - r.height
      setProgress(Math.min(1, Math.max(0, (start - r.top) / (start - end))))
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("resize", onScroll)
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll, { capture: true }); window.removeEventListener("resize", onScroll) }
  }, [mode])

  const setRef = (node: HTMLParagraphElement | null) => { el.current = node; inViewRef(node) }
  const wordCount = words.filter((w) => w.trim()).length
  let wi = -1

  return (
    <p ref={setRef} data-slot="word-reveal" className={cn("text-pretty", className)} {...props}>
      <span className="sr-only">{children}</span>
      {words.map((w, i) => {
        if (!w.trim()) return w
        wi++
        if (mode === "scroll") {
          const local = Math.min(1, Math.max(0, progress * wordCount - wi))
          const o = reduce ? 1 : dimOpacity + (1 - dimOpacity) * local
          return <span key={i} aria-hidden className="transition-opacity duration-150" style={{ opacity: o }}>{w}</span>
        }
        const shown = inView || reduce
        return (
          <span
            key={i}
            aria-hidden
            className="inline-block transition-[opacity,transform,filter] duration-700 ease-out-expo"
            style={{
              opacity: shown ? 1 : 0,
              transform: shown ? "none" : "translateY(0.35em)",
              filter: shown ? "blur(0)" : "blur(6px)",
              transitionDelay: \`\${wi * stagger}ms\`,
            }}
          >
            {w}
          </span>
        )
      })}
    </p>
  )
}
`;export{e as default};