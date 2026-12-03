var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface BinaryFieldProps extends Omit<React.ComponentProps<"canvas">, "color"> {
  /** Spacing between characters in px; smaller is denser. Default 11. */
  cell?: number
  /** How far around the cursor characters light up, in px. Default 70. */
  radius?: number
  /** Brightness a character keeps each frame, 0.8-0.98 (higher leaves a longer trail). Default 0.93. */
  fade?: number
  /** Colour of the trail; any CSS colour or token var. Default \`var(--muted-foreground)\`. */
  color?: string
  /** Colour of the freshest characters right under the cursor. Default \`var(--primary)\`. */
  accentColor?: string
  /** Characters to draw. Default "01". */
  characters?: string
  /** Random characters that wake up on their own each frame, 0-1, so the field shimmers without a cursor. Default 0. */
  ambient?: number
  /** Cover the whole viewport (position fixed) instead of the nearest positioned parent. */
  fixed?: boolean
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * A field of 0s and 1s that light up where the cursor passes and fade behind it, leaving a trail. Drawn on one
 * canvas (thousands of characters stay cheap), pointer-events none, so put it inside any \`relative\` element or set
 * \`fixed\` for the whole page. Mouse and pen only: touch screens see a clean surface.
 */
export function BinaryField({
  cell = 11, radius = 70, fade = 0.93, color = "var(--muted-foreground)", accentColor = "var(--primary)",
  characters = "01", ambient = 0, fixed, className, style, ...props
}: BinaryFieldProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduce = prefersReducedMotion()
    const chars = characters.length ? characters : "01"

    let cols = 0, rows = 0, width = 0, height = 0
    let glyphs = new Uint8Array(0)
    let energy = new Float32Array(0)
    let frame = 0
    let px = -9999, py = -9999, lastX = -9999, lastY = -9999
    let visible = true
    let ink = "", accent = "", font = ""

    const readStyle = () => {
      const cs = getComputedStyle(canvas)
      ink = cs.color
      accent = cs.caretColor || ink
      font = \`500 \${Math.round(cell * 0.86)}px \${cs.fontFamily}\`
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / cell)
      rows = Math.ceil(height / cell)
      glyphs = Uint8Array.from({ length: cols * rows }, () => Math.floor(Math.random() * chars.length))
      energy = new Float32Array(cols * rows)
    }

    const stamp = (x: number, y: number) => {
      const c0 = Math.max(0, Math.floor((x - radius) / cell)), c1 = Math.min(cols - 1, Math.ceil((x + radius) / cell))
      const r0 = Math.max(0, Math.floor((y - radius) / cell)), r1 = Math.min(rows - 1, Math.ceil((y + radius) / cell))
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const d = Math.hypot(c * cell + cell / 2 - x, r * cell + cell / 2 - y)
          if (d > radius) continue
          const i = r * cols + c
          energy[i] = Math.max(energy[i]!, 1 - d / radius)
        }
      }
    }

    const kick = () => { if (!frame && visible) frame = requestAnimationFrame(draw) }

    function draw() {
      frame = 0
      const inside = px > -1000
      if (inside && (px !== lastX || py !== lastY)) {
        // Stamp along the path since the last frame so fast moves leave an unbroken trail.
        if (lastX < -1000) stamp(px, py)
        else {
          const steps = Math.max(1, Math.ceil(Math.hypot(px - lastX, py - lastY) / (cell / 2)))
          for (let s = 1; s <= steps; s++) stamp(lastX + ((px - lastX) * s) / steps, lastY + ((py - lastY) * s) / steps)
        }
        lastX = px
        lastY = py
      } else if (!inside) {
        lastX = lastY = -9999
      }
      if (ambient > 0 && !reduce) {
        const quota = (ambient * energy.length) / 600
        const n = Math.floor(quota) + (Math.random() < quota % 1 ? 1 : 0)
        for (let k = 0; k < n; k++) {
          const i = Math.floor(Math.random() * energy.length)
          energy[i] = Math.max(energy[i]!, 0.35 + Math.random() * 0.45)
        }
      }

      ctx!.clearRect(0, 0, width, height)
      ctx!.font = font
      ctx!.textAlign = "center"
      ctx!.textBaseline = "middle"
      let any = false
      for (let i = 0; i < energy.length; i++) {
        const e = energy[i]!
        if (e === 0) continue
        if (e < 0.02) { energy[i] = 0; continue }
        any = true
        if (!reduce && Math.random() < e * e * 0.1) glyphs[i] = Math.floor(Math.random() * chars.length)
        ctx!.fillStyle = e > 0.55 ? accent : ink
        ctx!.globalAlpha = Math.min(1, e ** 1.1 * 1.05)
        ctx!.fillText(chars[glyphs[i]!] ?? "0", (i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2)
        energy[i] = e * fade
      }
      ctx!.globalAlpha = 1
      // Keep running while a trail is fading (or ambient sparkles); stop once the field is still.
      if (any || (ambient > 0 && !reduce)) kick()
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left, y = e.clientY - rect.top
      const inside = x >= -radius && y >= -radius && x <= rect.width + radius && y <= rect.height + radius
      px = inside ? x : -9999
      py = inside ? y : -9999
      kick()
    }
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget) { px = py = -9999; kick() } }

    readStyle()
    resize()
    const ro = new ResizeObserver(() => { resize(); kick() })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; if (visible) kick() })
    io.observe(canvas)
    const themeObserver = new MutationObserver(readStyle)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("mouseout", onLeave)
    kick()
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      themeObserver.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("mouseout", onLeave)
    }
  }, [cell, radius, fade, characters, ambient])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="binary-field"
      className={cn("pointer-events-none inset-0 size-full select-none font-mono", fixed ? "fixed z-0" : "absolute", className)}
      style={{ color, caretColor: accentColor, ...style }}
      {...props}
    />
  )
}
`;export{e as default};