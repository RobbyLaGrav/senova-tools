var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface UseInViewOptions {
  /** Stop observing after the element first enters view. Default false. */
  once?: boolean
  /** Fraction of the element that must be visible (0-1). Default 0. */
  amount?: number
  /** IntersectionObserver rootMargin, e.g. "0px 0px -10% 0px". */
  rootMargin?: string
  /** Scroll container to observe against. Default: the viewport. */
  root?: React.RefObject<Element | null>
  /** Value before the observer reports (and during SSR). Default false. */
  initial?: boolean
}

/**
 * Track whether an element is in the viewport with IntersectionObserver.
 * Returns [ref, inView]. Use \`once\` for enter-only animations.
 */
export function useInView<T extends Element = HTMLDivElement>({ once = false, amount = 0, rootMargin, root, initial = false }: UseInViewOptions = {}) {
  const [node, setNode] = React.useState<T | null>(null)
  const [inView, setInView] = React.useState(initial)
  const ref = React.useCallback((el: T | null) => setNode(el), [])

  React.useEffect(() => {
    if (!node) return
    if (typeof IntersectionObserver === "undefined") { setInView(true); return }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        const visible = entry.isIntersecting && entry.intersectionRatio >= amount * 0.999
        if (visible) { setInView(true); if (once) io.disconnect() }
        else if (!once) setInView(false)
      },
      { threshold: amount > 0 ? [0, amount] : 0, rootMargin, root: root?.current ?? null },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [node, once, amount, rootMargin, root])

  return [ref, inView] as const
}
`;export{e as default};