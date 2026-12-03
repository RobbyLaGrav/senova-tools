var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface AnimatedListProps extends Omit<React.ComponentProps<"ul">, "children"> {
  /** The items, oldest first. Each new one enters at the top. */
  children: React.ReactNode
  /** Ms between items. Default 1600. */
  delay?: number
  /** Cycle through the items forever (a live feed). Default false. */
  loop?: boolean
  /** Maximum items visible; older ones leave from the bottom. Default: all. */
  max?: number
  /** Accessible label for the list. */
  "aria-label"?: string
}

/**
 * Items appear one by one at the top and the stack slides down smoothly, like notifications arriving.
 * Uses FLIP with the Web Animations API (no library). \`loop\` + \`max\` make a perpetual live feed. Honours reduced motion.
 */
export function AnimatedList({ children, delay = 1600, loop = false, max, className, ...props }: AnimatedListProps) {
  const items = React.Children.toArray(children)
  const [count, setCount] = React.useState(1)
  const listRef = React.useRef<HTMLUListElement>(null)
  const prevTops = React.useRef(new Map<string, number>())

  React.useEffect(() => {
    if (!loop && count >= items.length) return
    const t = setTimeout(() => setCount((c) => c + 1), delay)
    return () => clearTimeout(t)
  }, [count, delay, loop, items.length])

  // Sequence numbers keep keys unique when looping through the same items.
  const seq = Array.from({ length: Math.min(count, loop ? count : items.length) }, (_, i) => i)
  const visible = seq.reverse().slice(0, max ?? Infinity)

  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const next = new Map<string, number>()
    for (const el of Array.from(list.children) as HTMLElement[]) {
      const key = el.dataset.key!
      const top = el.offsetTop
      next.set(key, top)
      if (reduce || typeof el.animate !== "function") continue
      const before = prevTops.current.get(key)
      if (before === undefined) {
        el.animate(
          [{ opacity: 0, transform: "translateY(-16px) scale(0.92)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
          { duration: 600, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)", fill: "backwards" },
        )
      } else if (before !== top) {
        el.animate([{ transform: \`translateY(\${before - top}px)\` }, { transform: "none" }], { duration: 550, easing: "cubic-bezier(0.16, 1, 0.3, 1)" })
      }
    }
    prevTops.current = next
  }, [count])

  return (
    <ul ref={listRef} data-slot="animated-list" className={cn("flex flex-col gap-3", className)} {...props}>
      {visible.map((n) => (
        <li key={n} data-key={String(n)} className="list-none">
          {items[n % items.length]}
        </li>
      ))}
    </ul>
  )
}
`;export{e as default};