// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/binary-field.tsx).

import * as React from "react"
import { useMotionValue, useReducedMotion, type MotionValue } from "motion/react"

import { cn } from "@/lib/utils"

// The binary trail as a fixed layer behind the whole page, following the mouse
// anywhere in the window. Touch devices never get pointer moves of type
// "mouse", so they see a clean page.
/** Surfaces the trail only ghosts across (cards, previews, code). Add `data-no-trail` to mark anything else. */
const SURFACES = "[data-no-trail], iframe, pre, .bg-dots, .bg-card, .bg-background, .bg-popover, [class~='border'][class*='rounded-']"

export function SiteBinaryField() {
  const x = useMotionValue(-9999)
  const y = useMotionValue(-9999)

  React.useEffect(() => {
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return
      x.set(event.clientX)
      y.set(event.clientY)
    }
    function leave(event: MouseEvent) {
      // relatedTarget is null when the mouse leaves the window itself.
      if (!event.relatedTarget) {
        x.set(-9999)
        y.set(-9999)
      }
    }
    window.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("mouseout", leave)
    return () => {
      window.removeEventListener("pointermove", move)
      document.removeEventListener("mouseout", leave)
    }
  }, [x, y])

  // Drawn above the content (pointer-events: none) so it can pass over components, but faint: barely-there on the
  // page and a ghost over cards and previews. Below the header (z-50), menus and dialogs.
  return <BinaryField x={x} y={y} opacity={0.42} surfaces={SURFACES} surfaceOpacity={0.12} className="fixed inset-0 z-40" />
}

// A grid of 0s and 1s that lights up where the cursor passes and fades out
// behind it, leaving a trail. Drawn on a canvas so thousands of characters stay
// cheap. `x` and `y` are the pointer position inside the parent, or -9999 when
// it's outside.
export function BinaryField({
  x,
  y,
  cell = 10,
  radius = 70,
  fade = 0.93,
  opacity = 0.9,
  surfaces,
  surfaceOpacity = 0.15,
  className,
}: {
  className?: string
  /** Brightest a character gets (0-1). */
  opacity?: number
  /** Selector for surfaces the trail only ghosts across (drawn at `surfaceOpacity` of `opacity`). */
  surfaces?: string
  surfaceOpacity?: number
  x: MotionValue<number>
  y: MotionValue<number>
  /** Spacing between characters in px. */
  cell?: number
  /** How far around the cursor characters light up, in px. */
  radius?: number
  /** How much of its brightness a character keeps each frame (higher = longer trail). */
  fade?: number
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  React.useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    let cols = 0
    let rows = 0
    let width = 0
    let height = 0
    let bits = new Uint8Array(0)
    let energy = new Float32Array(0)
    let frame = 0
    let lastX = -9999
    let lastY = -9999
    let active = false
    // 1 where a cell sits on a surface. Surface rects are kept in page coordinates, so scrolling only shifts them;
    // the DOM is re-read at most once a second while the trail is drawing.
    let mask = new Uint8Array(0)
    let rects: { l: number; t: number; r: number; b: number }[] = []
    let rectsAt = -Infinity
    let maskKey = ""
    function readSurfaces() {
      rectsAt = performance.now()
      if (!surfaces) return
      const out: typeof rects = []
      for (const el of document.querySelectorAll(surfaces)) {
        if (el.parentElement?.closest(surfaces)) continue // the outermost surface covers its children
        const b = el.getBoundingClientRect()
        if (b.width && b.height) out.push({ l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY })
      }
      rects = out
      maskKey = ""
    }
    function updateMask() {
      if (!surfaces) return
      if (performance.now() - rectsAt > 1000) readSurfaces()
      const key = `${scrollX},${scrollY},${cols},${rows},${rects.length}`
      if (key === maskKey) return
      maskKey = key
      mask = new Uint8Array(cols * rows)
      for (const q of rects) {
        const c0 = Math.max(0, Math.floor((q.l - scrollX) / cell)), c1 = Math.min(cols - 1, Math.floor((q.r - scrollX) / cell))
        const r0 = Math.max(0, Math.floor((q.t - scrollY) / cell)), r1 = Math.min(rows - 1, Math.floor((q.b - scrollY) / cell))
        for (let r = r0; r <= r1; r++) mask.fill(1, r * cols + c0, r * cols + c1 + 1)
      }
    }

    function resize() {
      // Capped: 3x phones would otherwise triple the pixels for no visible gain.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / cell)
      rows = Math.ceil(height / cell)
      bits = Uint8Array.from({ length: cols * rows }, () => (Math.random() < 0.5 ? 0 : 1))
      energy = new Float32Array(cols * rows)
      maskKey = ""
    }

    // Light up every cell near the point (px, py).
    function stamp(px: number, py: number) {
      const c0 = Math.max(0, Math.floor((px - radius) / cell))
      const c1 = Math.min(cols - 1, Math.ceil((px + radius) / cell))
      const r0 = Math.max(0, Math.floor((py - radius) / cell))
      const r1 = Math.min(rows - 1, Math.ceil((py + radius) / cell))
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const d = Math.hypot(c * cell + cell / 2 - px, r * cell + cell / 2 - py)
          if (d > radius) continue
          const i = r * cols + c
          energy[i] = Math.max(energy[i], 1 - d / radius)
        }
      }
    }

    // Colour and font, re-read only when the theme changes (not every frame).
    let ink = ""
    let accent = ""
    let font = ""
    function readStyle() {
      const style = getComputedStyle(canvas!)
      ink = style.color
      // The freshest part of the trail picks up the brand gradient's accent
      // (electric blue on light, ice on dark).
      accent =
        style.getPropertyValue("--trail-accent").trim() ||
        style.getPropertyValue("--brand-blue").trim() ||
        ink
      font = `500 ${Math.round(cell * 0.85)}px ${style.fontFamily}`
    }
    readStyle()
    const themeObserver = new MutationObserver(readStyle)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] })

    // The loop only runs while there is a trail to draw; pointer moves restart it.
    function kick() {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function draw() {
      frame = 0
      const px = x.get()
      const py = y.get()
      const inside = px > -1000

      if (inside && (px !== lastX || py !== lastY)) {
        // Stamp along the whole path since last frame so fast moves leave an
        // unbroken trail instead of dotted blobs.
        if (lastX < -1000) stamp(px, py)
        else {
          const steps = Math.max(1, Math.ceil(Math.hypot(px - lastX, py - lastY) / (cell / 2)))
          for (let s = 1; s <= steps; s++) stamp(lastX + ((px - lastX) * s) / steps, lastY + ((py - lastY) * s) / steps)
        }
        lastX = px
        lastY = py
        active = true
      } else if (!inside) {
        lastX = -9999
        lastY = -9999
      }

      if (!active) return

      updateMask()
      ctx!.clearRect(0, 0, width, height)
      ctx!.font = font
      ctx!.textAlign = "center"
      ctx!.textBaseline = "middle"

      let any = false
      for (let i = 0; i < energy.length; i++) {
        const e = energy[i]
        if (e === 0) continue
        if (e < 0.02) {
          energy[i] = 0
          continue
        }
        any = true
        if (!reduce && Math.random() < e * e * 0.1) bits[i] ^= 1
        ctx!.fillStyle = e > 0.65 ? accent : ink
        ctx!.globalAlpha = e ** 1.2 * opacity * (mask[i] ? surfaceOpacity : 1)
        ctx!.fillText(bits[i] ? "1" : "0", (i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2)
        energy[i] = e * fade
      }
      ctx!.globalAlpha = 1
      // Keep going while the trail is still fading; stop once it's gone.
      if (any) frame = requestAnimationFrame(draw)
      else active = false
    }

    resize()
    const observer = new ResizeObserver(() => {
      resize()
      kick()
    })
    observer.observe(canvas)
    const unsubscribe = [x.on("change", kick), y.on("change", kick)]
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      themeObserver.disconnect()
      unsubscribe.forEach((stop) => stop())
    }
  }, [x, y, cell, radius, fade, reduce, opacity, surfaces, surfaceOpacity])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full font-mono text-ink-muted", className)}
    />
  )
}
