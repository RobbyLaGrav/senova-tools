var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface MousePosition {
  /** Pointer x relative to the element (px). */
  x: number
  /** Pointer y relative to the element (px). */
  y: number
  /** x as a fraction of the element width, 0-1. */
  px: number
  /** y as a fraction of the element height, 0-1. */
  py: number
  /** Element size. */
  width: number
  height: number
  /** Whether the pointer is currently over the element. */
  inside: boolean
}

const EMPTY: MousePosition = { x: 0, y: 0, px: 0.5, py: 0.5, width: 0, height: 0, inside: false }

/**
 * Track the pointer relative to an element. Returns [ref, position]; updates are batched to animation frames.
 * Without attaching the ref, positions are relative to the viewport.
 */
export function useMousePosition<T extends HTMLElement = HTMLDivElement>() {
  const [node, setNode] = React.useState<T | null>(null)
  const [pos, setPos] = React.useState<MousePosition>(EMPTY)
  const ref = React.useCallback((el: T | null) => setNode(el), [])

  React.useEffect(() => {
    let frame = 0
    let last: PointerEvent | null = null
    const flush = () => {
      frame = 0
      if (!last) return
      const r = node ? node.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
      const x = last.clientX - r.left
      const y = last.clientY - r.top
      setPos({
        x, y, width: r.width, height: r.height,
        px: r.width ? Math.min(1, Math.max(0, x / r.width)) : 0.5,
        py: r.height ? Math.min(1, Math.max(0, y / r.height)) : 0.5,
        inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height,
      })
    }
    const onMove = (e: PointerEvent) => { last = e; if (!frame) frame = requestAnimationFrame(flush) }
    const onLeave = () => setPos((p) => ({ ...p, inside: false }))
    window.addEventListener("pointermove", onMove, { passive: true })
    node?.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      node?.removeEventListener("pointerleave", onLeave)
    }
  }, [node])

  return [ref, pos] as const
}
`;export{e as default};