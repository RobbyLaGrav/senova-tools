var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, TextField } from "react-aria-components"
import { Eraser, Keyboard, Pencil as PenLine, Undo2 } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

type Point = { x: number; y: number; p: number }
type Stroke = Point[]

export interface SignaturePadProps {
  /** Called with a PNG data URL after each change, or null when cleared. */
  onChange?: (dataUrl: string | null) => void
  /** Heading above the pad. */
  label?: React.ReactNode
  /** Height in px (width fills the container). */
  height?: number
  /** Pen width in px at normal pressure. */
  penWidth?: number
  /** Offer a "Type instead" mode, the accessible alternative to drawing. */
  allowTyped?: boolean
  isDisabled?: boolean
  className?: string
}

/**
 * A signature canvas: smooth pressure-aware strokes with mouse, touch or stylus, undo and clear, exported as a PNG data URL.
 * Ink follows the text colour (works in dark mode). \`allowTyped\` adds a keyboard-friendly typed signature.
 */
export function SignaturePad({ onChange, label = "Signature", height = 180, penWidth = 2.4, allowTyped = true, isDisabled, className }: SignaturePadProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const strokes = React.useRef<Stroke[]>([])
  const current = React.useRef<Stroke | null>(null)
  const [count, setCount] = React.useState(0)
  const [mode, setMode] = React.useState<"draw" | "type">("draw")
  const [typed, setTyped] = React.useState("")
  const labelId = React.useId()

  const ink = () => (canvasRef.current ? getComputedStyle(canvasRef.current).color : "black")

  const drawStroke = (ctx: CanvasRenderingContext2D, s: Stroke) => {
    if (!s.length) return
    ctx.strokeStyle = ink()
    ctx.fillStyle = ink()
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    if (s.length === 1) {
      ctx.beginPath()
      ctx.arc(s[0].x, s[0].y, (penWidth * (0.6 + s[0].p)) / 2, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1]
      const b = s[i]
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      ctx.lineWidth = penWidth * (0.6 + b.p)
      ctx.beginPath()
      if (i === 1) ctx.moveTo(a.x, a.y)
      else {
        const prev = s[i - 2]
        ctx.moveTo((prev.x + a.x) / 2, (prev.y + a.y) / 2)
      }
      ctx.quadraticCurveTo(a.x, a.y, mid.x, mid.y)
      ctx.stroke()
    }
  }

  const redraw = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    const { width, height: h } = canvas.getBoundingClientRect()
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, h)
    if (mode === "type") {
      if (typed) {
        ctx.fillStyle = ink()
        ctx.textBaseline = "middle"
        let fontSize = Math.min(56, h * 0.42)
        ctx.font = \`italic \${fontSize}px "Instrument Serif", Georgia, serif\`
        while (ctx.measureText(typed).width > width - 48 && fontSize > 16) {
          fontSize -= 2
          ctx.font = \`italic \${fontSize}px "Instrument Serif", Georgia, serif\`
        }
        ctx.fillText(typed, 24, h * 0.52)
      }
      return
    }
    for (const s of strokes.current) drawStroke(ctx, s)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, typed, penWidth])

  React.useEffect(() => {
    if (mode !== "type") return
    redraw()
    onChange?.(typed ? canvasRef.current?.toDataURL("image/png") ?? null : null)
    // Emit after the typed signature is painted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed])

  React.useEffect(() => {
    redraw()
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(() => redraw())
    ro.observe(canvas)
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const mo = new MutationObserver(() => redraw())
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    mq.addEventListener("change", redraw)
    return () => { ro.disconnect(); mo.disconnect(); mq.removeEventListener("change", redraw) }
  }, [redraw])

  const emit = (empty: boolean) => onChange?.(empty ? null : canvasRef.current?.toDataURL("image/png") ?? null)

  const point = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect()
    const p = e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.5
    return { x: e.clientX - r.left, y: e.clientY - r.top, p }
  }
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDisabled || mode !== "draw") return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    current.current = [point(e)]
    strokes.current.push(current.current)
    redraw()
  }
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!current.current) return
    const events = "getCoalescedEvents" in e.nativeEvent ? e.nativeEvent.getCoalescedEvents() : []
    if (events.length) {
      const r = e.currentTarget.getBoundingClientRect()
      for (const ev of events) current.current.push({ x: ev.clientX - r.left, y: ev.clientY - r.top, p: ev.pointerType === "pen" && ev.pressure > 0 ? ev.pressure : 0.5 })
    } else current.current.push(point(e))
    redraw()
  }
  const onUp = () => {
    if (!current.current) return
    current.current = null
    setCount(strokes.current.length)
    emit(false)
  }

  const undo = () => {
    strokes.current.pop()
    setCount(strokes.current.length)
    redraw()
    emit(strokes.current.length === 0)
  }
  const clear = () => {
    strokes.current = []
    setCount(0)
    setTyped("")
    redraw()
    emit(true)
  }

  const empty = mode === "draw" ? count === 0 : !typed
  const small = cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-muted-foreground")

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span id={labelId} className="text-sm font-medium">{label}</span>
        <div className="ml-auto flex items-center gap-0.5">
          {allowTyped ? (
            <AriaButton className={small} onPress={() => { setMode((m) => (m === "draw" ? "type" : "draw")); strokes.current = []; setCount(0); setTyped(""); onChange?.(null) }}>
              {mode === "draw" ? <><Keyboard aria-hidden /> Type instead</> : <><PenLine aria-hidden /> Draw instead</>}
            </AriaButton>
          ) : null}
          {mode === "draw" ? (
            <AriaButton className={small} onPress={undo} isDisabled={count === 0 || isDisabled}><Undo2 aria-hidden /> Undo</AriaButton>
          ) : null}
          <AriaButton className={small} onPress={clear} isDisabled={empty || isDisabled}><Eraser aria-hidden /> Clear</AriaButton>
        </div>
      </div>
      <div className={cn("relative overflow-hidden rounded-xl border bg-card shadow-xs transition-[border-color,box-shadow]", !isDisabled && mode === "draw" && "hover:border-foreground/25", isDisabled && "opacity-50")}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={empty ? "Signature pad, empty" : "Signature pad, signed"}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className={cn("block w-full touch-none text-foreground", mode === "draw" && !isDisabled ? "cursor-crosshair" : "cursor-default")}
          style={{ height }}
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-9 flex items-end gap-2 border-b border-dashed border-foreground/20 pb-1">
          <span className="text-lg leading-none text-muted-foreground/60">×</span>
        </div>
        {empty && mode === "draw" ? (
          <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-muted-foreground/70">Sign here with your mouse, finger or stylus</span>
        ) : null}
        {mode === "type" ? (
          <div className="absolute inset-x-3 top-3">
            <TextField aria-label="Type your full name" value={typed} onChange={setTyped} autoFocus isDisabled={isDisabled}>
              <Input placeholder="Type your full name" className="h-8 w-full rounded-md border border-input bg-background/80 px-2.5 text-sm outline-none backdrop-blur data-[focused]:border-ring data-[focused]:ring-[3px] data-[focused]:ring-ring/40" />
            </TextField>
          </div>
        ) : null}
      </div>
    </div>
  )
}
`;export{e as default};