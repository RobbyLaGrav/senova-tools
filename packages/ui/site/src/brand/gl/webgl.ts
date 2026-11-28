// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Ported from the Senova Systems site (the 3D chapter toolkit), unchanged except imports.
import { watchActivity } from "@site/brand/gl/activity"
import type { RGB } from "@site/brand/gl/colors"

// The catalog's thumbnail mode (?static) keeps the drawing buffer so frozen frames can be copied.
const isThumbnailRender = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("static")

// A small WebGL 1 toolkit for this chapter: compile/link with readable errors,
// type-aware uniform setters, a full-screen triangle scene, and a renderer
// that owns the canvas lifecycle (DPR-aware resize, pointer, pausing when
// off-screen or hidden, context loss and release on unmount).

export type UniformValue = number | boolean | Float32Array | readonly number[]
export type SetUniform = (name: string, value: UniformValue) => void

export type PointerState = {
  /** Smoothed position in drawing-buffer pixels, origin bottom-left (like gl_FragCoord). */
  x: number
  y: number
  /** 0 when the pointer is away, eases to 1 while it is over the canvas. */
  active: number
  down: boolean
  /** Last press position and the (scaled) time it happened. */
  tapX: number
  tapY: number
  tapTime: number
}

export type FrameInfo = {
  gl: WebGLRenderingContext
  /** Scaled animation time in seconds (frozen while paused). */
  time: number
  /** Real seconds since the previous frame; 0 for one-off redraws. */
  delta: number
  width: number
  height: number
  dpr: number
  pointer: Readonly<PointerState>
}

export type ApplyUniforms = (set: SetUniform, frame: FrameInfo) => void
export type GLScene = { draw(frame: FrameInfo): void; dispose(): void }
export type SceneFactory = (gl: WebGLRenderingContext, apply: ApplyUniforms) => GLScene
export type RendererStatus = "pending" | "ready" | "unsupported" | "error"

export class GLSetupError extends Error {
  override name = "GLSetupError"
}

const numbered = (source: string) =>
  source
    .split("\n")
    .map((line, i) => `${String(i + 1).padStart(3, " ")} | ${line}`)
    .join("\n")

export function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new GLSetupError("Could not create a shader (is the context lost?)")
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    const log = gl.getShaderInfoLog(shader) ?? "(no log)"
    gl.deleteShader(shader)
    const kind = type === gl.VERTEX_SHADER ? "Vertex" : "Fragment"
    throw new GLSetupError(`${kind} shader failed to compile:\n${log}\n${numbered(source)}`)
  }
  return shader
}

export function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
  attributes: Record<string, number> = {},
): WebGLProgram {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource)
  let fragment: WebGLShader
  try {
    fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  } catch (error) {
    gl.deleteShader(vertex)
    throw error
  }
  const program = gl.createProgram()
  if (!program) throw new GLSetupError("Could not create a program (is the context lost?)")
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  for (const [name, location] of Object.entries(attributes)) {
    gl.bindAttribLocation(program, location, name)
  }
  gl.linkProgram(program)
  // Shaders are only needed until the program is linked.
  gl.detachShader(program, vertex)
  gl.detachShader(program, fragment)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    const log = gl.getProgramInfoLog(program) ?? "(no log)"
    gl.deleteProgram(program)
    throw new GLSetupError(`Shader program failed to link:\n${log}`)
  }
  return program
}

const toFloats = (value: UniformValue): Float32Array => {
  if (value instanceof Float32Array) return value
  if (typeof value === "number") return Float32Array.of(value)
  if (typeof value === "boolean") return Float32Array.of(value ? 1 : 0)
  return Float32Array.from(value)
}

const toInts = (value: UniformValue): Int32Array => {
  if (typeof value === "number") return Int32Array.of(Math.round(value))
  if (typeof value === "boolean") return Int32Array.of(value ? 1 : 0)
  return Int32Array.from(value, (v) => Math.round(v))
}

/**
 * Returns a setter that looks up each active uniform's type once, so callers
 * just write `set("u_color", [1, 0, 0])`. Arrays are addressed by their base
 * name ("u_balls" for `uniform vec4 u_balls[8]`). Unknown or optimised-away
 * names are ignored.
 */
export function createUniformSetter(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
): SetUniform {
  const uniforms = new Map<string, { location: WebGLUniformLocation; type: number }>()
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i)
    if (!info) continue
    const location = gl.getUniformLocation(program, info.name)
    if (!location) continue
    const name = info.name.endsWith("[0]") ? info.name.slice(0, -3) : info.name
    uniforms.set(name, { location, type: info.type })
  }

  return (name, value) => {
    const uniform = uniforms.get(name)
    if (!uniform) return
    const { location, type } = uniform
    switch (type) {
      case gl.FLOAT:
        if (typeof value === "number") gl.uniform1f(location, value)
        else gl.uniform1fv(location, toFloats(value))
        break
      case gl.FLOAT_VEC2:
        gl.uniform2fv(location, toFloats(value))
        break
      case gl.FLOAT_VEC3:
        gl.uniform3fv(location, toFloats(value))
        break
      case gl.FLOAT_VEC4:
        gl.uniform4fv(location, toFloats(value))
        break
      case gl.INT:
      case gl.BOOL:
      case gl.SAMPLER_2D:
        if (typeof value === "number") gl.uniform1i(location, Math.round(value))
        else gl.uniform1iv(location, toInts(value))
        break
      case gl.FLOAT_MAT2:
        gl.uniformMatrix2fv(location, false, toFloats(value))
        break
      case gl.FLOAT_MAT3:
        gl.uniformMatrix3fv(location, false, toFloats(value))
        break
      case gl.FLOAT_MAT4:
        gl.uniformMatrix4fv(location, false, toFloats(value))
        break
      default:
        break
    }
  }
}

/** Uniforms every scene gets for free (declare only the ones you use). */
export function setStandardUniforms(set: SetUniform, frame: FrameInfo) {
  set("u_time", frame.time)
  set("u_resolution", [frame.width, frame.height])
  set("u_dpr", frame.dpr)
  set("u_pointer", [frame.pointer.x, frame.pointer.y])
  set("u_pointerActive", frame.pointer.active)
  set("u_tap", [frame.pointer.tapX, frame.pointer.tapY, frame.pointer.tapTime])
}

export const QUAD_VERTEX = `attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

/** A scene that runs a fragment shader over one oversized triangle covering the canvas. */
export function createQuadScene(fragmentSource: string): SceneFactory {
  return (gl, apply) => {
    const program = createProgram(gl, QUAD_VERTEX, fragmentSource, { a_position: 0 })
    const set = createUniformSetter(gl, program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    return {
      draw(frame) {
        gl.useProgram(program)
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
        setStandardUniforms(set, frame)
        apply(set, frame)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
      dispose() {
        gl.deleteBuffer(buffer)
        gl.deleteProgram(program)
      },
    }
  }
}

export type RendererOptions = {
  scene: SceneFactory
  apply: ApplyUniforms
  animate?: boolean
  timeScale?: number
  /** Time shown before anything animates, and the still frame for reduced motion. */
  startTime?: number
  /** Upper bound for devicePixelRatio (shaders are fill-rate bound). */
  dprCap?: number
  /** Upper bound for drawing-buffer pixels; resolution drops smoothly above it. */
  maxPixels?: number
  clearColor?: RGB | null
  onStatus?: (status: RendererStatus, detail?: string) => void
}

export type Renderer = {
  setAnimate(value: boolean): void
  setTimeScale(value: number): void
  setClearColor(value: RGB | null): void
  invalidate(): void
  destroy(): void
}

const noopRenderer: Renderer = {
  setAnimate() {},
  setTimeScale() {},
  setClearColor() {},
  invalidate() {},
  destroy() {},
}

/**
 * Creates a canvas inside `container` (created here rather than in JSX so a
 * remount never reuses a context we deliberately lost) and drives `scene`.
 * Pointer events are read from the container.
 */
export function createRenderer(container: HTMLElement, options: RendererOptions): Renderer {
  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s ease"

  let gl: WebGLRenderingContext | null = null
  try {
    gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: isThumbnailRender,
      powerPreference: "high-performance",
    })
  } catch {
    gl = null
  }
  if (!gl) {
    options.onStatus?.("unsupported")
    return noopRenderer
  }
  const context = gl
  container.prepend(canvas)

  let scene: GLScene | null = null
  let lost = false
  let destroyed = false
  let active = true
  let shown = false
  let animate = options.animate ?? true
  let timeScale = options.timeScale ?? 1
  let clearColor = options.clearColor ?? null
  let time = options.startTime ?? 0
  let raf = 0
  let last = 0
  let width = 1
  let height = 1
  let dpr = 1
  let hasPointer = false
  let cssWidth = 0
  let cssHeight = 0
  const pointer: PointerState = { x: 0, y: 0, active: 0, down: false, tapX: 0, tapY: 0, tapTime: -1e4 }
  const target = { x: 0, y: 0, active: 0 }

  const init = () => {
    try {
      scene = options.scene(context, options.apply)
      canvas.style.visibility = ""
      options.onStatus?.("ready")
    } catch (error) {
      scene = null
      canvas.style.visibility = "hidden"
      const message = error instanceof Error ? error.message : String(error)
      console.error(`[three-d] WebGL setup failed\n${message}`)
      options.onStatus?.("error", message)
    }
  }

  const render = (dt: number) => {
    // Wait for the first real size so we never flash a stretched 1×1 frame.
    if (!scene || lost || !cssWidth || !cssHeight) return
    const smooth = animate && dt > 0
    const kPos = smooth ? 1 - Math.exp(-dt * 7) : 1
    const kActive = smooth ? 1 - Math.exp(-dt * 4) : 1
    pointer.x += (target.x - pointer.x) * kPos
    pointer.y += (target.y - pointer.y) * kPos
    pointer.active += (target.active - pointer.active) * kActive
    context.viewport(0, 0, width, height)
    if (clearColor) {
      context.clearColor(clearColor[0], clearColor[1], clearColor[2], 1)
      context.clear(context.COLOR_BUFFER_BIT)
    }
    scene.draw({ gl: context, time, delta: dt, width, height, dpr, pointer })
    if (!shown) {
      shown = true
      canvas.style.opacity = "1"
    }
  }

  const shouldRun = () => animate && active && !lost && !destroyed && scene !== null

  const tick = (now: number) => {
    raf = 0
    const running = shouldRun()
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 0
    if (running) time += dt * timeScale
    last = running ? now : 0
    render(dt)
    if (running) raf = requestAnimationFrame(tick)
  }

  const invalidate = () => {
    if (!raf && !destroyed && !lost) raf = requestAnimationFrame(tick)
  }

  const resize = () => {
    if (!cssWidth || !cssHeight) return
    let ratio = Math.min(window.devicePixelRatio || 1, options.dprCap ?? 2)
    const maxPixels = options.maxPixels ?? 2_400_000
    if (cssWidth * cssHeight * ratio * ratio > maxPixels) {
      ratio = Math.sqrt(maxPixels / (cssWidth * cssHeight))
    }
    const w = Math.max(1, Math.round(cssWidth * ratio))
    const h = Math.max(1, Math.round(cssHeight * ratio))
    dpr = ratio
    if (canvas.width !== w || canvas.height !== h) {
      // Keep the pointer at the same relative spot when the buffer changes size.
      const sx = w / width
      const sy = h / height
      pointer.x *= sx
      pointer.y *= sy
      target.x *= sx
      target.y *= sy
      canvas.width = w
      canvas.height = h
    }
    width = w
    height = h
    if (!hasPointer) {
      pointer.x = target.x = w * 0.5
      pointer.y = target.y = h * 0.5
    }
    invalidate()
  }

  const resizeObserver = new ResizeObserver((entries) => {
    const rect = entries[0]?.contentRect
    if (!rect) return
    cssWidth = rect.width
    cssHeight = rect.height
    resize()
  })
  resizeObserver.observe(container)

  // devicePixelRatio changes (browser zoom, moving between screens).
  let dprQuery: MediaQueryList | null = null
  const onDprChange = () => {
    dprQuery?.removeEventListener("change", onDprChange)
    dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    dprQuery.addEventListener("change", onDprChange)
    resize()
  }
  onDprChange()

  const toBuffer = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / Math.max(rect.width, 1)) * width,
      y: (1 - (event.clientY - rect.top) / Math.max(rect.height, 1)) * height,
    }
  }
  const onPointerMove = (event: PointerEvent) => {
    const p = toBuffer(event)
    target.x = p.x
    target.y = p.y
    target.active = 1
    if (!hasPointer) {
      hasPointer = true
      pointer.x = p.x
      pointer.y = p.y
    }
    if (!shouldRun()) invalidate()
  }
  const onPointerLeave = () => {
    target.active = 0
    pointer.down = false
    if (!shouldRun()) invalidate()
  }
  const onPointerDown = (event: PointerEvent) => {
    onPointerMove(event)
    const p = toBuffer(event)
    pointer.down = true
    pointer.tapX = p.x
    pointer.tapY = p.y
    pointer.tapTime = time
  }
  const onPointerUp = () => {
    pointer.down = false
    if (!shouldRun()) invalidate()
  }
  container.addEventListener("pointermove", onPointerMove)
  container.addEventListener("pointerdown", onPointerDown)
  container.addEventListener("pointerup", onPointerUp)
  container.addEventListener("pointercancel", onPointerLeave)
  container.addEventListener("pointerleave", onPointerLeave)

  const stopWatching = watchActivity(container, (next) => {
    active = next
    last = 0
    if (next) invalidate()
  })

  const onContextLost = (event: Event) => {
    event.preventDefault() // allows the browser to restore it
    lost = true
    scene = null
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }
  const onContextRestored = () => {
    lost = false
    last = 0
    init()
    invalidate()
  }
  canvas.addEventListener("webglcontextlost", onContextLost)
  canvas.addEventListener("webglcontextrestored", onContextRestored)

  init()

  return {
    setAnimate(value) {
      animate = value
      last = 0
      invalidate()
    },
    setTimeScale(value) {
      timeScale = value
    },
    setClearColor(value) {
      clearColor = value
      invalidate()
    },
    invalidate,
    destroy() {
      destroyed = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      resizeObserver.disconnect()
      dprQuery?.removeEventListener("change", onDprChange)
      stopWatching()
      container.removeEventListener("pointermove", onPointerMove)
      container.removeEventListener("pointerdown", onPointerDown)
      container.removeEventListener("pointerup", onPointerUp)
      container.removeEventListener("pointercancel", onPointerLeave)
      container.removeEventListener("pointerleave", onPointerLeave)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      canvas.removeEventListener("webglcontextrestored", onContextRestored)
      if (!lost) scene?.dispose()
      scene = null
      context.getExtension("WEBGL_lose_context")?.loseContext()
      canvas.remove()
    },
  }
}
