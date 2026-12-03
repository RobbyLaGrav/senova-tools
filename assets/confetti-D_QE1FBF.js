var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Button, type ButtonProps } from "@/components/ui/button"

export interface ConfettiOptions {
  /** Number of pieces. Default 120. */
  particleCount?: number
  /** Launch direction in degrees (90 is straight up). Default 90. */
  angle?: number
  /** Cone width in degrees. Default 70. */
  spread?: number
  /** Initial speed in px per frame. Default 42. */
  startVelocity?: number
  /** Velocity kept per frame, 0-1. Default 0.9. */
  decay?: number
  /** Gravity in px per frame². Default 1. */
  gravity?: number
  /** Horizontal wind. Default 0. */
  drift?: number
  /** Frames each piece lives. Default 200. */
  ticks?: number
  /** Launch point as a fraction of the viewport. Default { x: 0.5, y: 0.6 }. */
  origin?: { x: number; y: number }
  /** CSS colours or token vars ("var(--primary)"). Default: the theme's chart and brand tokens. */
  colors?: string[]
  /** Piece shapes. Default all three. */
  shapes?: ("square" | "circle" | "strip")[]
  /** Size multiplier. Default 1. */
  scalar?: number
  /** z-index of the overlay canvas. Default 100. */
  zIndex?: number
}

interface Particle {
  x: number; y: number; vx: number; vy: number; tilt: number; tiltSpeed: number; wobble: number; wobbleSpeed: number
  color: string; shape: "square" | "circle" | "strip"; tick: number; ticks: number; decay: number; gravity: number; drift: number; size: number
}

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let frame = 0
let waiters: (() => void)[] = []

function themeColors() {
  const cs = getComputedStyle(document.documentElement)
  const vars = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5", "--brand-from", "--brand-to"]
  const out = vars.map((v) => cs.getPropertyValue(v).trim()).filter(Boolean)
  return out.length ? out : ["currentColor"]
}

/** Resolve "var(--token)" to its computed colour so canvas can paint it. */
function resolveColor(c: string, cs: CSSStyleDeclaration) {
  const m = /^var\\((--[\\w-]+)\\)$/.exec(c.trim())
  return m ? cs.getPropertyValue(m[1]!).trim() || c : c
}

function ensureCanvas(zIndex: number) {
  if (canvas && ctx) return
  canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: String(zIndex) })
  document.body.appendChild(canvas)
  ctx = canvas.getContext("2d")
  resize()
  window.addEventListener("resize", resize)
}

function resize() {
  if (!canvas || !ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = window.innerWidth * dpr
  canvas.height = window.innerHeight * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function teardown() {
  cancelAnimationFrame(frame)
  frame = 0
  window.removeEventListener("resize", resize)
  canvas?.remove()
  canvas = null
  ctx = null
  particles = []
  const w = waiters
  waiters = []
  w.forEach((fn) => fn())
}

function loop() {
  if (!ctx || !canvas) return
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  particles = particles.filter((p) => p.tick < p.ticks)
  for (const p of particles) {
    p.x += p.vx + p.drift
    p.y += p.vy
    p.vx *= p.decay
    p.vy = p.vy * p.decay + p.gravity
    p.wobble += p.wobbleSpeed
    p.tilt += p.tiltSpeed
    p.tick++
    const progress = p.tick / p.ticks
    ctx.globalAlpha = progress > 0.75 ? 1 - (progress - 0.75) / 0.25 : 1
    ctx.fillStyle = p.color
    ctx.save()
    ctx.translate(p.x + Math.cos(p.wobble) * 4, p.y + Math.sin(p.wobble) * 2)
    ctx.rotate(p.tilt)
    const flip = Math.abs(Math.cos(p.wobble))
    if (p.shape === "circle") {
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size * 0.5, p.size * 0.5 * flip + 0.4, 0, 0, Math.PI * 2)
      ctx.fill()
    } else if (p.shape === "strip") {
      ctx.fillRect(-p.size * 0.15, -p.size, p.size * 0.3, p.size * 2 * flip + 0.6)
    } else {
      ctx.fillRect(-p.size / 2, (-p.size / 2) * flip, p.size, p.size * flip + 0.6)
    }
    ctx.restore()
  }
  if (particles.length) frame = requestAnimationFrame(loop)
  else teardown()
}

/**
 * Fire a confetti burst on a shared full-screen canvas. Resolves when every piece has landed.
 * Colours default to the theme tokens. Does nothing (resolves immediately) when the user prefers reduced motion.
 */
export function fire(options: ConfettiOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve()
  const {
    particleCount = 120, angle = 90, spread = 70, startVelocity = 42, decay = 0.9, gravity = 1, drift = 0, ticks = 200,
    origin = { x: 0.5, y: 0.6 }, colors = themeColors(), shapes = ["square", "circle", "strip"], scalar = 1, zIndex = 100,
  } = options
  ensureCanvas(zIndex)
  const cs = getComputedStyle(document.documentElement)
  const palette = colors.map((c) => resolveColor(c, cs))
  const x0 = origin.x * window.innerWidth
  const y0 = origin.y * window.innerHeight
  for (let i = 0; i < particleCount; i++) {
    const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180
    const v = startVelocity * (0.5 + Math.random() * 0.5)
    particles.push({
      x: x0, y: y0, vx: Math.cos(a) * v, vy: -Math.sin(a) * v,
      tilt: Math.random() * Math.PI, tiltSpeed: (Math.random() - 0.5) * 0.3,
      wobble: Math.random() * 10, wobbleSpeed: 0.05 + Math.random() * 0.1,
      color: palette[Math.floor(Math.random() * palette.length)]!, shape: shapes[Math.floor(Math.random() * shapes.length)]!,
      tick: 0, ticks: ticks * (0.8 + Math.random() * 0.4), decay, gravity: gravity * 0.6, drift, size: (6 + Math.random() * 5) * scalar,
    })
  }
  if (!frame) frame = requestAnimationFrame(loop)
  return new Promise((resolve) => waiters.push(resolve))
}

/** Fire from the centre of an element, e.g. the button that was pressed. */
export function fireFromElement(el: Element, options: ConfettiOptions = {}) {
  const r = el.getBoundingClientRect()
  return fire({ origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight }, spread: 80, startVelocity: 30, particleCount: 80, ...options })
}

/** Two cannons firing inward from the bottom corners. */
export function sideCannons(options: ConfettiOptions = {}) {
  return Promise.all([
    fire({ particleCount: 70, angle: 60, spread: 55, startVelocity: 55, origin: { x: 0, y: 0.75 }, ...options }),
    fire({ particleCount: 70, angle: 120, spread: 55, startVelocity: 55, origin: { x: 1, y: 0.75 }, ...options }),
  ]).then(() => undefined)
}

/** A short fireworks show: round bursts at random points for \`duration\` ms. */
export function fireworks(duration = 2400, options: ConfettiOptions = {}) {
  const end = Date.now() + duration
  const bursts: Promise<void>[] = []
  return new Promise<void>((resolve) => {
    const tick = () => {
      if (Date.now() > end) { Promise.all(bursts).then(() => resolve()); return }
      bursts.push(fire({ particleCount: 40, spread: 360, startVelocity: 22, gravity: 0.7, decay: 0.93, ticks: 120, shapes: ["circle", "square"], origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.35 }, ...options }))
      setTimeout(tick, 320)
    }
    tick()
  })
}

export interface ConfettiButtonProps extends ButtonProps {
  /** Options for the burst fired from the button. */
  confetti?: ConfettiOptions
}

/** A Button that fires confetti from itself when pressed. Use for genuine celebrations (first deploy, plan upgraded). */
export function ConfettiButton({ confetti, onPress, ...props }: ConfettiButtonProps) {
  return (
    <Button
      {...props}
      onPress={(e) => {
        fireFromElement(e.target, confetti)
        onPress?.(e)
      }}
    />
  )
}
`;export{e as default};