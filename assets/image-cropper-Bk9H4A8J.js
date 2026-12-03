var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useFocusRing } from "react-aria"
import { cva } from "class-variance-authority"
import { Circle, RotateCw, ZoomIn, ZoomOut } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { ToggleButton } from "@/components/ui/toggle-button"

/** The crop in source-image pixels, measured on the image after \`rotation\` is applied. */
export interface PixelCrop {
  x: number
  y: number
  width: number
  height: number
  /** Clockwise rotation in degrees: 0, 90, 180 or 270. */
  rotation: number
}

export interface AspectOption {
  /** Shown in the toolbar, e.g. "16:9". */
  label: string
  /** Width / height, or null for a free frame you resize by its corners. */
  value: number | null
}

export const defaultAspectOptions: AspectOption[] = [
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "Free", value: null },
]

export const imageCropperStageVariants = cva(
  "relative w-full touch-none select-none overflow-hidden bg-foreground/90 outline-none dark:bg-black/60",
  {
    variants: {
      ratio: { wide: "aspect-[4/3] sm:aspect-[16/10]", square: "aspect-square", tall: "aspect-[3/4]" },
      rounded: { true: "rounded-xl", false: "" },
    },
    defaultVariants: { ratio: "wide", rounded: true },
  },
)

export interface ImageCropperProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Image URL. Same-origin (or CORS-enabled) if you will export it with getCroppedImage. */
  src: string
  /** Describes the image for screen readers. */
  alt: string
  /** Width / height of the frame, or null for free (controlled). */
  aspect?: number | null
  defaultAspect?: number | null
  onAspectChange?: (aspect: number | null) => void
  /** Presets shown in the toolbar. */
  aspectOptions?: AspectOption[]
  /** Round mask for avatars (controlled). Turning it on in the toolbar also picks 1:1. */
  round?: boolean
  defaultRound?: boolean
  onRoundChange?: (round: boolean) => void
  /** Zoom, 1 = the image just covers the frame (controlled). */
  zoom?: number
  defaultZoom?: number
  onZoomChange?: (zoom: number) => void
  minZoom?: number
  maxZoom?: number
  /** Clockwise rotation in degrees, a multiple of 90 (controlled). */
  rotation?: number
  defaultRotation?: number
  onRotationChange?: (rotation: number) => void
  /** Called with the crop in source pixels whenever it changes. */
  onCropChange?: (crop: PixelCrop) => void
  /** Rule-of-thirds grid: while dragging (default), always or never. */
  grid?: "dragging" | "always" | "never"
  /** Show the built-in toolbar (aspect, round, zoom, rotate). Default true. */
  toolbar?: boolean
  /** Shape of the stage box. */
  stageRatio?: "wide" | "square" | "tall"
}

type Size = { w: number; h: number }
const PAD = 20
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function useControllable<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const current = value !== undefined ? value : inner
  const set = React.useCallback((v: T) => { setInner(v); onChange?.(v) }, [onChange])
  return [current, set] as const
}

/**
 * Crops and positions an image with no dependencies: drag (or arrow keys) to pan, slider, wheel, pinch or +/- to zoom,
 * aspect presets, free resize, 90° rotation and a round avatar mask. Read the result from \`onCropChange\` (source pixels)
 * and pass it to \`getCroppedImage(src, crop)\` for a data URL.
 */
export function ImageCropper({
  src, alt, aspect: aspectProp, defaultAspect = 1, onAspectChange, aspectOptions = defaultAspectOptions,
  round: roundProp, defaultRound = false, onRoundChange, zoom: zoomProp, defaultZoom = 1, onZoomChange, minZoom = 1, maxZoom = 4,
  rotation: rotationProp, defaultRotation = 0, onRotationChange, onCropChange, grid = "dragging", toolbar = true, stageRatio = "wide",
  className, ...props
}: ImageCropperProps) {
  const [aspect, setAspect] = useControllable<number | null>(aspectProp, defaultAspect, onAspectChange)
  const [round, setRound] = useControllable(roundProp, defaultRound, onRoundChange)
  const [zoom, setZoomRaw] = useControllable(zoomProp, defaultZoom, onZoomChange)
  const [rotation, setRotation] = useControllable(rotationProp, defaultRotation, onRotationChange)
  const [pan, setPan] = React.useState({ x: 0, y: 0 })
  const [stage, setStage] = React.useState<Size>({ w: 0, h: 0 })
  const [natural, setNatural] = React.useState<Size | null>(null)
  const [freeFrame, setFreeFrame] = React.useState<Size | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())
  const pinch = React.useRef<{ dist: number; zoom: number } | null>(null)
  const { focusProps, isFocusVisible } = useFocusRing()
  const hintId = React.useId()

  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setStage({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Geometry: the frame sits in the middle of the stage; the image moves under it.
  const rot = ((rotation % 360) + 360) % 360
  const turned = rot % 180 !== 0
  const rw = natural ? (turned ? natural.h : natural.w) : 1
  const rh = natural ? (turned ? natural.w : natural.h) : 1
  const maxW = Math.max(stage.w - PAD * 2, 1)
  const maxH = Math.max(stage.h - PAD * 2, 1)
  const free = aspect === null
  const containScale = Math.min(maxW / rw, maxH / rh)
  let frame: Size
  if (free) {
    const limW = rw * containScale, limH = rh * containScale
    const f = freeFrame ?? { w: limW * 0.8, h: limH * 0.8 }
    frame = { w: clamp(f.w, 48, limW), h: clamp(f.h, 48, limH) }
  } else {
    const a = aspect as number
    frame = maxW / maxH > a ? { w: maxH * a, h: maxH } : { w: maxW, h: maxW / a }
  }
  const baseScale = free ? containScale : Math.max(frame.w / rw, frame.h / rh)
  const scale = baseScale * zoom
  const limX = Math.max(0, (rw * scale - frame.w) / 2)
  const limY = Math.max(0, (rh * scale - frame.h) / 2)
  const px = clamp(pan.x, -limX, limX)
  const py = clamp(pan.y, -limY, limY)
  const ready = !!natural && stage.w > 0

  const crop: PixelCrop | null = ready
    ? {
        x: Math.round(Math.max(0, (rw * scale) / 2 - px - frame.w / 2) / scale),
        y: Math.round(Math.max(0, (rh * scale) / 2 - py - frame.h / 2) / scale),
        width: Math.round(Math.min(rw, frame.w / scale)),
        height: Math.round(Math.min(rh, frame.h / scale)),
        rotation: rot,
      }
    : null
  const cropKey = crop ? \`\${crop.x},\${crop.y},\${crop.width},\${crop.height},\${crop.rotation}\` : ""
  const cropRef = React.useRef(crop)
  cropRef.current = crop
  const onCropRef = React.useRef(onCropChange)
  onCropRef.current = onCropChange
  React.useEffect(() => {
    if (cropRef.current) onCropRef.current?.(cropRef.current)
  }, [cropKey])

  const setZoom = (z: number, focal?: { x: number; y: number }) => {
    const nz = clamp(z, minZoom, maxZoom)
    if (nz === zoom) return
    const f = focal ?? { x: 0, y: 0 }
    const k = nz / zoom
    setPan({ x: f.x - (f.x - px) * k, y: f.y - (f.y - py) * k })
    setZoomRaw(nz)
  }
  const nudge = (dx: number, dy: number) => setPan({ x: clamp(px + dx, -limX, limX), y: clamp(py + dy, -limY, limY) })
  const rotate = () => {
    setPan({ x: -py, y: px })
    setRotation((rotation + 90) % 360)
  }

  // Pointer pan and pinch zoom.
  const local = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }
  }
  const onPointerDown = (e: React.PointerEvent) => {
    if (!ready || e.button > 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom }
    }
    setDragging(true)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const mid = local({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 })
      setZoom(pinch.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.dist), mid)
      return
    }
    nudge(e.clientX - prev.x, e.clientY - prev.y)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (pointers.current.size === 0) setDragging(false)
  }

  // Wheel zoom toward the pointer. Non-passive so the page doesn't scroll.
  const wheelRef = React.useRef<(e: WheelEvent) => void>(() => {})
  wheelRef.current = (e: WheelEvent) => {
    if (!ready) return
    e.preventDefault()
    setZoom(zoom * Math.exp(-e.deltaY * 0.0015), local(e))
  }
  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const fn = (e: WheelEvent) => wheelRef.current(e)
    el.addEventListener("wheel", fn, { passive: false })
    return () => el.removeEventListener("wheel", fn)
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 40 : 8
    const keys: Record<string, () => void> = {
      ArrowLeft: () => nudge(step, 0), ArrowRight: () => nudge(-step, 0), ArrowUp: () => nudge(0, step), ArrowDown: () => nudge(0, -step),
      "+": () => setZoom(zoom + 0.1), "=": () => setZoom(zoom + 0.1), "-": () => setZoom(zoom - 0.1), _: () => setZoom(zoom - 0.1),
    }
    const fn = keys[e.key]
    if (!fn) return
    e.preventDefault()
    fn()
  }

  // Free-frame corner handles resize symmetrically around the centre.
  const startResize = (e: React.PointerEvent, sx: number, sy: number) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    const start = { x: e.clientX, y: e.clientY, w: frame.w, h: frame.h }
    const target = e.currentTarget as HTMLElement
    setDragging(true)
    const move = (ev: PointerEvent) => setFreeFrame({ w: start.w + (ev.clientX - start.x) * 2 * sx, h: start.h + (ev.clientY - start.y) * 2 * sy })
    const up = () => {
      setDragging(false)
      target.removeEventListener("pointermove", move)
      target.removeEventListener("pointerup", up)
      target.removeEventListener("pointercancel", up)
    }
    target.addEventListener("pointermove", move)
    target.addEventListener("pointerup", up)
    target.addEventListener("pointercancel", up)
  }

  const showGrid = grid === "always" || (grid === "dragging" && dragging)
  const currentOption = aspectOptions.find((o) => (o.value === null ? aspect === null : aspect !== null && Math.abs(o.value - aspect) < 0.001))

  return (
    <div data-slot="image-cropper" className={cn("flex w-full min-w-0 flex-col gap-3", className)} {...props}>
      {toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            size="sm"
            aria-label="Aspect ratio"
            value={currentOption?.label ?? ""}
            onChange={(v) => {
              const o = aspectOptions.find((x) => x.label === v)
              if (!o) return
              setAspect(o.value)
              if (o.value !== 1 && round) setRound(false)
              if (o.value === null) setFreeFrame(null)
            }}
          >
            {aspectOptions.map((o) => <SegmentedControlItem key={o.label} value={o.label}>{o.label}</SegmentedControlItem>)}
          </SegmentedControl>
          <ToggleButton
            variant="outline"
            size="sm"
            isSelected={round}
            onChange={(on) => { setRound(on); if (on) setAspect(1) }}
            className="gap-1.5"
          >
            <Circle aria-hidden />Round
          </ToggleButton>
        </div>
      ) : null}

      <div
        ref={stageRef}
        role="group"
        tabIndex={0}
        aria-label={\`Crop \${alt}\`}
        aria-describedby={hintId}
        aria-busy={!ready || undefined}
        data-dragging={dragging || undefined}
        {...focusProps}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(imageCropperStageVariants({ ratio: stageRatio }), ready ? (dragging ? "cursor-grabbing" : "cursor-grab") : "", isFocusVisible && "ring-[3px] ring-ring")}
      >
        <span id={hintId} className="sr-only">Drag or use the arrow keys to move the image. Plus and minus zoom.</span>
        {failed ? (
          <span className="absolute inset-0 grid place-items-center text-sm text-background/70">The image couldn't be loaded.</span>
        ) : (
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            onError={() => setFailed(true)}
            className={cn("pointer-events-none absolute left-1/2 top-1/2 max-w-none origin-center", ready ? "opacity-100" : "opacity-0", !dragging && "transition-[transform,width,height] duration-200 ease-out-expo", "transition-opacity")}
            style={natural ? { width: natural.w * scale, height: natural.h * scale, transform: \`translate(calc(-50% + \${px}px), calc(-50% + \${py}px)) rotate(\${rot}deg)\` } : undefined}
          />
        )}
        {ready ? (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_9999px] shadow-black/60 ring-1 ring-white/80",
              round ? "rounded-full" : "rounded-[2px]",
              !dragging && "transition-[width,height,border-radius] duration-200 ease-out-expo",
            )}
            style={{ width: frame.w, height: frame.h }}
          >
            <div className={cn("absolute inset-0 overflow-hidden transition-opacity duration-200", round && "rounded-full", showGrid ? "opacity-100" : "opacity-0")}>
              <span className="absolute inset-y-0 left-1/3 w-px bg-white/45" />
              <span className="absolute inset-y-0 left-2/3 w-px bg-white/45" />
              <span className="absolute inset-x-0 top-1/3 h-px bg-white/45" />
              <span className="absolute inset-x-0 top-2/3 h-px bg-white/45" />
            </div>
            {free
              ? ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([sx, sy]) => (
                  <span
                    key={\`\${sx}\${sy}\`}
                    onPointerDown={(e) => startResize(e, sx, sy)}
                    className={cn(
                      "pointer-events-auto absolute size-5 touch-none",
                      sx < 0 ? "-left-2.5" : "-right-2.5", sy < 0 ? "-top-2.5" : "-bottom-2.5",
                      sx === sy ? "cursor-nwse-resize" : "cursor-nesw-resize",
                      "after:absolute after:inset-[5px] after:rounded-full after:border-2 after:border-white after:bg-black/30 after:shadow-sm",
                    )}
                  />
                ))
              : null}
          </div>
        ) : null}
      </div>

      {toolbar ? (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-sm" aria-label="Zoom out" isDisabled={zoom <= minZoom} onPress={() => setZoom(zoom - 0.25)}><ZoomOut /></Button>
          <Slider
            aria-label="Zoom"
            size="sm"
            showValue={false}
            minValue={minZoom}
            maxValue={maxZoom}
            step={0.01}
            value={zoom}
            onChange={(v) => { setDragging(true); setZoom(v as number) }}
            onChangeEnd={() => setDragging(false)}
            className="min-w-0 flex-1"
          />
          <Button variant="ghost" size="icon-sm" aria-label="Zoom in" isDisabled={zoom >= maxZoom} onPress={() => setZoom(zoom + 0.25)}><ZoomIn /></Button>
          <span className="w-10 text-right text-xs tabular-nums text-muted-foreground" aria-hidden>{zoom.toFixed(1)}×</span>
          <Button variant="outline" size="icon-sm" aria-label="Rotate 90 degrees clockwise" onPress={rotate}><RotateCw /></Button>
        </div>
      ) : null}
    </div>
  )
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(\`Couldn't load \${src}\`))
    img.src = src
  })
}

/** Draws \`crop\` of an already loaded image onto \`canvas\` at \`width\`×\`height\` (defaults to the crop size). */
export function drawCrop(canvas: HTMLCanvasElement, img: HTMLImageElement, crop: PixelCrop, { width = crop.width, height = crop.height, round = false }: { width?: number; height?: number; round?: boolean } = {}) {
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const k = canvas.width / crop.width
  const rot = ((crop.rotation % 360) + 360) % 360
  const turned = rot % 180 !== 0
  const rw = turned ? img.naturalHeight : img.naturalWidth
  const rh = turned ? img.naturalWidth : img.naturalHeight
  ctx.save()
  if (round) {
    ctx.beginPath()
    ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width / 2, canvas.height / 2, 0, 0, Math.PI * 2)
    ctx.clip()
  }
  ctx.imageSmoothingQuality = "high"
  ctx.scale(k, k)
  ctx.translate(-crop.x + rw / 2, -crop.y + rh / 2)
  ctx.rotate((rot * Math.PI) / 180)
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
  ctx.restore()
}

export interface GetCroppedImageOptions {
  /** Clip to a circle (use PNG to keep the corners transparent). */
  round?: boolean
  /** Longest output side in px; the crop is scaled down to fit. */
  maxSize?: number
  /** "image/jpeg" (default), "image/png" or "image/webp". Round crops default to PNG. */
  type?: string
  /** 0-1 for JPEG and WebP. Default 0.92. */
  quality?: number
}

/** Renders a crop from ImageCropper to a data URL with a canvas. The image must be same-origin or CORS-enabled. */
export async function getCroppedImage(src: string, crop: PixelCrop, { round = false, maxSize, type, quality = 0.92 }: GetCroppedImageOptions = {}) {
  const img = await loadImage(src)
  const k = maxSize ? Math.min(1, maxSize / Math.max(crop.width, crop.height)) : 1
  const canvas = document.createElement("canvas")
  drawCrop(canvas, img, crop, { width: crop.width * k, height: crop.height * k, round })
  return canvas.toDataURL(type ?? (round ? "image/png" : "image/jpeg"), quality)
}

export interface CropPreviewProps extends Omit<React.ComponentProps<"canvas">, "children"> {
  src: string
  /** The crop to show; renders an empty box until there is one. */
  crop: PixelCrop | null
  /** Longest side of the drawn preview in CSS px (default 240). */
  size?: number
  round?: boolean
  /** Accessible description, e.g. "Preview of the cover photo". */
  label?: string
}

/** A live, canvas-drawn preview of an ImageCropper crop at any size. Cheap enough to redraw on every change. */
export function CropPreview({ src, crop, size = 240, round, label = "Crop preview", className, style, ...props }: CropPreviewProps) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const [img, setImg] = React.useState<HTMLImageElement | null>(null)
  React.useEffect(() => {
    let live = true
    loadImage(src).then((i) => live && setImg(i), () => {})
    return () => { live = false }
  }, [src])
  const ratio = crop ? crop.width / crop.height : 1
  const w = ratio >= 1 ? size : size * ratio
  const h = ratio >= 1 ? size / ratio : size
  React.useEffect(() => {
    if (!ref.current || !img || !crop) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    drawCrop(ref.current, img, crop, { width: w * dpr, height: h * dpr, round })
  }, [img, crop, w, h, round])
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      data-slot="crop-preview"
      style={{ width: w, aspectRatio: \`\${w} / \${h}\`, ...style }}
      className={cn("block h-auto max-w-full bg-muted", round ? "rounded-full" : "rounded-lg", className)}
      {...props}
    />
  )
}
`;export{e as default};