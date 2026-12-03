var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

/**
 * Scroll progress from 0 to 1. With no ref attached it tracks the window; attach the returned ref to a
 * scrollable element to track that element instead. Returns [ref, progress]. Updates once per frame.
 */
export function useScrollProgress<T extends HTMLElement = HTMLDivElement>() {
  const [node, setNode] = React.useState<T | null>(null)
  const [progress, setProgress] = React.useState(0)
  const ref = React.useCallback((el: T | null) => setNode(el), [])

  React.useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      let top: number, max: number
      if (node) { top = node.scrollTop; max = node.scrollHeight - node.clientHeight }
      else { const d = document.documentElement; top = window.scrollY; max = d.scrollHeight - window.innerHeight }
      setProgress(max > 0 ? Math.min(1, Math.max(0, top / max)) : 0)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    const target: HTMLElement | Window = node ?? window
    measure()
    target.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      target.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [node])

  return [ref, progress] as const
}
`;export{e as default};