var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { Button as AriaButton } from "react-aria-components"
import { useId } from "react-aria"
import { ChevronLeft, ChevronRight, Minus, Plus } from "@/components/ui/icons"
import { BottomSheet } from "@/components/ui/bottom-sheet"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"

export type WidgetSize = "small" | "medium" | "large"

/** Grid footprint of each size on the 4-column grid: small 2×2, medium 4×2, large 4×4. */
export const widgetSizeVariants = cva("", {
  variants: {
    size: {
      small: "col-span-2 row-span-2",
      medium: "col-span-4 row-span-2",
      large: "col-span-4 row-span-4",
    },
  },
  defaultVariants: { size: "small" },
})

const SIZE_NAMES: Record<WidgetSize, string> = { small: "Small", medium: "Medium", large: "Large" }

const TONES = {
  primary: "bg-primary/12 text-primary",
  info: "bg-info/12 text-info",
  success: "bg-success/12 text-success",
  warning: "bg-warning/18 text-warning-foreground dark:text-warning",
  neutral: "bg-muted text-muted-foreground",
} as const

export interface HomeWidgetProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Small caps label in the corner, also the widget's accessible name. */
  title?: string
  icon?: React.ReactNode
  /** Colour of the icon tile. Default "primary". */
  tone?: keyof typeof TONES
  /** Right side of the header (a count, a time). */
  meta?: React.ReactNode
}

/** The surface of one home-screen widget: rounded, glassy card with an optional icon + title header. Fills its grid cell. */
export function HomeWidget({ title, icon, tone = "primary", meta, className, children, ...props }: HomeWidgetProps) {
  return (
    <section
      aria-label={title}
      {...props}
      className={cn(
        "flex size-full min-h-0 flex-col overflow-hidden rounded-[22px] border border-border/60 bg-card/90 p-3 text-card-foreground shadow-[0_6px_18px_-10px_color-mix(in_oklab,var(--color-foreground)_35%,transparent)] backdrop-blur-xl",
        className,
      )}
    >
      {title || icon || meta ? (
        <header className="mb-2 flex shrink-0 items-center gap-1.5">
          {icon ? <span aria-hidden className={cn("flex size-5 items-center justify-center rounded-md [&_svg]:size-3", TONES[tone])}>{icon}</span> : null}
          {title ? <span className="min-w-0 flex-1 truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</span> : null}
          {meta ? <span className="shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">{meta}</span> : null}
        </header>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  )
}

export interface HomeWidgetItem {
  id: string
  size: WidgetSize
  /** Human name used in announcements and on the remove button ("Remove Weekly stats"). */
  label: string
}

export interface WidgetGridProps<T extends HomeWidgetItem> extends Omit<React.ComponentProps<"div">, "children"> {
  items: T[]
  /** Called with the new list after a reorder, a remove or an undo. */
  onItemsChange: (items: T[]) => void
  /** Draws one widget (usually a HomeWidget). It is inert while editing. */
  renderItem: (item: T) => React.ReactNode
  /** Controlled edit ("jiggle") mode. */
  isEditing?: boolean
  defaultEditing?: boolean
  onEditingChange?: (editing: boolean) => void
  /** Hold time before a long press enters edit mode, in ms. Default 450. */
  longPressDelay?: number
  /** Gap between cells in px. Default 12. */
  gap?: number
  /** Accessible name of the grid. Default "Widgets". */
  "aria-label"?: string
  /** Position the Undo bar inside the nearest positioned parent (a phone frame) instead of the viewport. */
  contained?: boolean
  /** A short buzz on long press and drop where supported; never with reduced motion. Default true. */
  haptics?: boolean
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
function buzz(on: boolean, ms = 8) {
  if (!on || reducedMotion() || typeof navigator === "undefined" || !("vibrate" in navigator)) return
  try {
    navigator.vibrate(ms)
  } catch {
    /* blocked */
  }
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = list.slice()
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it!)
  return next
}

/**
 * Home-screen widgets on a 4-column grid (small 2×2, medium 4×2, large 4×4). Long-press a widget, or set \`isEditing\`,
 * for edit mode: widgets jiggle, the minus badge removes one (with an Undo bar), dragging reorders, and each widget has
 * Move earlier/later buttons for the keyboard. Esc or tapping empty space leaves edit mode. Moves are announced.
 */
export function WidgetGrid<T extends HomeWidgetItem>({
  items,
  onItemsChange,
  renderItem,
  isEditing: editingProp,
  defaultEditing = false,
  onEditingChange,
  longPressDelay = 450,
  gap = 12,
  contained = false,
  haptics = true,
  className,
  style,
  "aria-label": ariaLabel = "Widgets",
  ...props
}: WidgetGridProps<T>) {
  const [editingState, setEditingState] = React.useState(defaultEditing)
  const editing = editingProp ?? editingState
  const setEditing = (e: boolean) => {
    if (editingProp === undefined) setEditingState(e)
    onEditingChange?.(e)
  }
  const [announcement, setAnnouncement] = React.useState("")
  const [removed, setRemoved] = React.useState<{ item: T; index: number; key: number } | null>(null)
  const [holding, setHolding] = React.useState<string | null>(null)
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const els = React.useRef(new Map<string, HTMLLIElement>())
  const listId = useId()

  const itemsRef = React.useRef(items)
  itemsRef.current = items
  const editingRef = React.useRef(editing)
  editingRef.current = editing

  // ---- FLIP: neighbours glide to their new cells after a reorder, remove or add.
  const lastRects = React.useRef(new Map<string, { x: number; y: number }>())
  const seen = React.useRef<Set<string> | null>(null)
  const [fresh, setFresh] = React.useState<Set<string>>(new Set())
  const orderKey = items.map((i) => \`\${i.id}:\${i.size}\`).join("|")
  React.useLayoutEffect(() => {
    const next = new Map<string, { x: number; y: number }>()
    const animate = !reducedMotion()
    els.current.forEach((el, id) => {
      const d = dragRef.current
      if (d && id === d.itemId && d.active) {
        // Keep the dragged widget under the pointer although its cell just moved.
        const r = el.getBoundingClientRect()
        const restX = r.left - d.tx
        const restY = r.top - d.ty
        d.tx = d.lastX - d.grabX - restX
        d.ty = d.lastY - d.grabY - restY
        el.style.transform = \`translate(\${d.tx}px, \${d.ty}px) scale(1.04)\`
        next.set(id, { x: restX, y: restY })
        return
      }
      el.style.transition = "none"
      el.style.transform = ""
      const r = el.getBoundingClientRect()
      next.set(id, { x: r.left, y: r.top })
      const prev = lastRects.current.get(id)
      if (animate && prev && (prev.x !== r.left || prev.y !== r.top)) {
        el.style.transform = \`translate(\${prev.x - r.left}px, \${prev.y - r.top}px)\`
        void el.offsetWidth
        el.style.transition = "transform 0.42s cubic-bezier(0.32, 0.72, 0, 1)"
        el.style.transform = ""
      }
    })
    lastRects.current = next
    // Widgets that weren't here before pop in.
    const ids = new Set(items.map((i) => i.id))
    if (seen.current) {
      const added = [...ids].filter((id) => !seen.current!.has(id))
      if (added.length) setFresh(new Set(added))
    }
    seen.current = ids
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderKey])

  // ---- Undo bar timer.
  React.useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 6000)
    return () => clearTimeout(t)
  }, [removed])

  // Esc leaves edit mode.
  React.useEffect(() => {
    if (!editing) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditing(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  const remove = (item: T) => {
    const index = items.findIndex((i) => i.id === item.id)
    onItemsChange(items.filter((i) => i.id !== item.id))
    setRemoved({ item, index, key: Date.now() })
    setAnnouncement(\`\${item.label} removed. Undo is available.\`)
    buzz(haptics)
  }
  const undo = () => {
    if (!removed) return
    const next = items.slice()
    next.splice(Math.min(removed.index, next.length), 0, removed.item)
    onItemsChange(next)
    setAnnouncement(\`\${removed.item.label} restored.\`)
    setRemoved(null)
  }
  const step = (item: T, dir: -1 | 1) => {
    const from = items.findIndex((i) => i.id === item.id)
    const to = from + dir
    if (to < 0 || to >= items.length) return
    onItemsChange(move(items, from, to))
    setAnnouncement(\`\${item.label} moved to position \${to + 1} of \${items.length}.\`)
  }

  // ---- Long press and drag. Listeners go on the window so a drag can leave the widget.
  const dragRef = React.useRef<{
    pointerId: number
    itemId: string
    startX: number
    startY: number
    grabX: number
    grabY: number
    tx: number
    ty: number
    lastX: number
    lastY: number
    active: boolean
    canDrag: boolean
    lastSwap: number
    timer?: ReturnType<typeof setTimeout>
  } | null>(null)
  const suppressClick = React.useRef(false)

  const onPointerDown = (e: React.PointerEvent, item: T) => {
    if (e.button !== 0 || dragRef.current) return
    const target = e.target as HTMLElement
    if (target.closest("[data-widget-control]")) return
    const el = els.current.get(item.id)
    if (!el) return
    const r = el.getBoundingClientRect()
    const d = {
      pointerId: e.pointerId,
      itemId: item.id,
      startX: e.clientX,
      startY: e.clientY,
      grabX: e.clientX - r.left,
      grabY: e.clientY - r.top,
      tx: 0,
      ty: 0,
      lastX: e.clientX,
      lastY: e.clientY,
      active: false,
      canDrag: editingRef.current,
      lastSwap: 0,
      timer: undefined as ReturnType<typeof setTimeout> | undefined,
    }
    if (!editingRef.current) {
      setHolding(item.id)
      d.timer = setTimeout(() => {
        setHolding(null)
        d.canDrag = true
        suppressClick.current = true
        buzz(haptics, 12)
        setEditing(true)
        setAnnouncement("Editing widgets. Drag to reorder, or use the move and remove buttons. Press Escape when done.")
      }, longPressDelay)
    }
    dragRef.current = d
    const moveH = (ev: PointerEvent) => onMove(ev)
    const up = (ev: PointerEvent) => {
      onUp(ev)
      window.removeEventListener("pointermove", moveH)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", moveH)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const onMove = (e: PointerEvent) => {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY)
    if (!d.canDrag) {
      // Moving before the long press fires means the person is scrolling: let go.
      if (dist > 8) {
        clearTimeout(d.timer)
        setHolding(null)
        dragRef.current = null
      }
      return
    }
    const el = els.current.get(d.itemId)
    if (!el) return
    if (!d.active) {
      if (dist < 4) return
      d.active = true
      setDraggingId(d.itemId)
    }
    e.preventDefault()
    d.lastX = e.clientX
    d.lastY = e.clientY
    // Where the widget rests now (its rect minus the drag offset), then follow the pointer from there.
    const r = el.getBoundingClientRect()
    const restX = r.left - d.tx
    const restY = r.top - d.ty
    d.tx = e.clientX - d.grabX - restX
    d.ty = e.clientY - d.grabY - restY
    el.style.transition = "none"
    el.style.transform = \`translate(\${d.tx}px, \${d.ty}px) scale(1.04)\`

    // Swap with the widget under the pointer (with a short cooldown so mixed sizes don't flip back and forth).
    if (e.timeStamp - d.lastSwap < 220) return
    const list = itemsRef.current
    const from = list.findIndex((i) => i.id === d.itemId)
    for (const [id, other] of els.current) {
      if (id === d.itemId) continue
      const o = other.getBoundingClientRect()
      if (e.clientX >= o.left && e.clientX <= o.right && e.clientY >= o.top && e.clientY <= o.bottom) {
        const to = list.findIndex((i) => i.id === id)
        if (to >= 0 && from >= 0 && to !== from) {
          d.lastSwap = e.timeStamp
          onItemsChange(move(list, from, to))
        }
        break
      }
    }
  }

  const onUp = (e: PointerEvent) => {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    clearTimeout(d.timer)
    setHolding(null)
    dragRef.current = null
    const el = els.current.get(d.itemId)
    if (d.active && el) {
      suppressClick.current = true
      el.style.transition = "transform 0.32s cubic-bezier(0.32, 0.72, 0, 1)"
      el.style.transform = ""
      const list = itemsRef.current
      const at = list.findIndex((i) => i.id === d.itemId)
      const item = list[at]
      if (item) setAnnouncement(\`\${item.label} dropped at position \${at + 1} of \${list.length}.\`)
      buzz(haptics, 6)
    }
    setDraggingId(null)
  }

  return (
    <div
      {...props}
      onPointerDown={(e) => {
        // Tapping empty space between widgets leaves edit mode.
        if (editing && (e.target === e.currentTarget || (e.target as HTMLElement).dataset.widgetGrid !== undefined)) setEditing(false)
      }}
      style={style}
      className={cn("[container-type:inline-size]", className)}
    >
      <ul
        id={listId}
        aria-label={ariaLabel}
        data-widget-grid=""
        data-editing={editing || undefined}
        style={{ gap, gridAutoRows: \`calc((100cqw - \${gap * 3}px) / 4)\` }}
        className="grid grid-cols-4"
      >
        {items.map((item, i) => {
          const isDragging = draggingId === item.id
          return (
            <li
              key={item.id}
              ref={(n) => {
                if (n) els.current.set(item.id, n)
                else els.current.delete(item.id)
              }}
              aria-label={editing ? \`\${item.label}, \${SIZE_NAMES[item.size].toLowerCase()}, position \${i + 1} of \${items.length}\` : undefined}
              onPointerDown={(e) => onPointerDown(e, item)}
              onClickCapture={(e) => {
                if (suppressClick.current) {
                  suppressClick.current = false
                  e.preventDefault()
                  e.stopPropagation()
                }
              }}
              onContextMenu={(e) => {
                if (editing || holding === item.id) e.preventDefault()
              }}
              className={cn(
                "group/widget relative min-w-0",
                widgetSizeVariants({ size: item.size }),
                editing && "cursor-grab touch-none select-none",
                isDragging && "z-20 cursor-grabbing",
              )}
            >
              <div
                style={{ animationDelay: \`\${-((i * 137) % 300)}ms\`, ["--jiggle" as string]: item.size === "large" ? "0.45deg" : item.size === "medium" ? "0.7deg" : "1.1deg" }}
                className={cn(
                  "size-full transition-[transform,filter] duration-200 ease-out",
                  holding === item.id && "scale-[0.96] brightness-95",
                  editing && !isDragging && "motion-safe:animate-[home-widget-jiggle_0.34s_ease-in-out_infinite_alternate]",
                  isDragging && "drop-shadow-xl",
                  fresh.has(item.id) && "animate-zoom-in",
                )}
              >
                <div inert={editing} className="size-full">
                  {renderItem(item)}
                </div>
              </div>

              {editing ? (
                <>
                  <AriaButton
                    data-widget-control=""
                    onPress={() => remove(item)}
                    aria-label={\`Remove \${item.label}\`}
                    className="absolute -left-1.5 -top-1.5 z-10 flex size-6 animate-zoom-in cursor-default items-center justify-center rounded-full border border-border bg-popover text-foreground shadow-md outline-none data-[hovered]:bg-destructive data-[hovered]:text-destructive-foreground data-[pressed]:scale-90 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                  >
                    <Minus aria-hidden className="size-3.5" strokeWidth={2.5} />
                  </AriaButton>
                  <div
                    data-widget-control=""
                    className="absolute bottom-1.5 right-1.5 z-10 flex gap-0.5 rounded-full border bg-popover/95 p-0.5 opacity-0 shadow-md backdrop-blur transition-opacity group-hover/widget:opacity-100 has-[[data-focus-visible]]:opacity-100 [@media(hover:none)]:hidden [@media(hover:none)]:has-[[data-focus-visible]]:flex"
                  >
                    <AriaButton
                      onPress={() => step(item, -1)}
                      isDisabled={i === 0}
                      aria-label={\`Move \${item.label} earlier\`}
                      className="flex size-6 cursor-default items-center justify-center rounded-full outline-none data-[disabled]:opacity-35 data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      <ChevronLeft aria-hidden className="size-3.5" />
                    </AriaButton>
                    <AriaButton
                      onPress={() => step(item, 1)}
                      isDisabled={i === items.length - 1}
                      aria-label={\`Move \${item.label} later\`}
                      className="flex size-6 cursor-default items-center justify-center rounded-full outline-none data-[disabled]:opacity-35 data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      <ChevronRight aria-hidden className="size-3.5" />
                    </AriaButton>
                  </div>
                </>
              ) : null}
            </li>
          )
        })}
      </ul>

      <p aria-live="polite" className="sr-only">{announcement}</p>

      {removed ? (
        <div
          key={removed.key}
          role="status"
          className={cn(
            "z-40 flex animate-slide-in-bottom items-center gap-3 rounded-2xl bg-foreground py-2 pl-4 pr-2 text-[13px] text-background shadow-xl",
            contained ? "absolute inset-x-3 bottom-4" : "fixed bottom-6 left-1/2 w-[min(360px,calc(100vw-32px))] -translate-x-1/2",
          )}
        >
          <span className="min-w-0 flex-1 truncate">Removed {removed.item.label}</span>
          <AriaButton
            data-widget-control=""
            onPress={undo}
            className="h-8 cursor-default rounded-full px-3 font-semibold text-background outline-none data-[hovered]:bg-background/15 data-[focus-visible]:ring-2 data-[focus-visible]:ring-background"
          >
            Undo
          </AriaButton>
        </div>
      ) : null}

      <style>{\`@keyframes home-widget-jiggle{from{transform:rotate(calc(var(--jiggle) * -1))}to{transform:rotate(var(--jiggle))}}\`}</style>
    </div>
  )
}

export interface WidgetTemplate {
  id: string
  name: string
  description: string
  icon?: React.ReactNode
  tone?: keyof typeof TONES
  /** Sizes this widget comes in; the first is the default. */
  sizes: WidgetSize[]
}

export interface WidgetGalleryProps {
  templates: WidgetTemplate[]
  /** Called with the template and the chosen size; the sheet closes after. */
  onAdd: (template: WidgetTemplate, size: WidgetSize) => void
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** Keep the sheet inside the nearest positioned parent (a phone frame). */
  contained?: boolean
  title?: string
}

/** A small diagram of the size on the 4×4 grid, so people see the footprint before adding. */
function SizeGlyph({ size }: { size: WidgetSize }) {
  const w = size === "small" ? 2 : 4
  const h = size === "large" ? 4 : 2
  return (
    <span aria-hidden className="grid size-11 shrink-0 grid-cols-4 grid-rows-4 gap-[2px] rounded-lg bg-muted p-1">
      {Array.from({ length: 16 }, (_, k) => {
        const x = k % 4
        const y = Math.floor(k / 4)
        return <span key={k} className={cn("rounded-[2px]", x < w && y < h ? "bg-primary/70" : "bg-foreground/8")} />
      })}
    </span>
  )
}

function GalleryRow({ t, onAdd }: { t: WidgetTemplate; onAdd: (size: WidgetSize) => void }) {
  const [size, setSize] = React.useState<WidgetSize>(t.sizes[0] ?? "small")
  const labelId = useId()
  return (
    <li className="flex flex-col gap-2.5 rounded-2xl border bg-card p-3">
      <div className="flex items-start gap-3">
        <SizeGlyph size={size} />
        <div className="min-w-0 flex-1">
          <p id={labelId} className="flex items-center gap-1.5 text-[14px] font-semibold">
            {t.icon ? <span aria-hidden className={cn("flex size-5 items-center justify-center rounded-md [&_svg]:size-3", TONES[t.tone ?? "primary"])}>{t.icon}</span> : null}
            {t.name}
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{t.description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {t.sizes.length > 1 ? (
          <SegmentedControl aria-label={\`\${t.name} size\`} size="sm" value={size} onChange={(v) => setSize(v as WidgetSize)} className="min-w-0 flex-1">
            {t.sizes.map((s) => (
              <SegmentedControlItem key={s} value={s}>{SIZE_NAMES[s]}</SegmentedControlItem>
            ))}
          </SegmentedControl>
        ) : (
          <span className="flex-1 text-[12px] text-muted-foreground">{SIZE_NAMES[size]} only</span>
        )}
        <Button size="sm" className="rounded-full" onPress={() => onAdd(size)} aria-label={\`Add \${t.name}, \${SIZE_NAMES[size].toLowerCase()}\`}>
          <Plus /> Add
        </Button>
      </div>
    </li>
  )
}

/** A bottom sheet listing widgets to add, each with a size picker and a footprint diagram. Pair with WidgetGrid. */
export function WidgetGallery({ templates, onAdd, isOpen, onOpenChange, contained, title = "Add a widget" }: WidgetGalleryProps) {
  return (
    <BottomSheet
      contained={contained}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      detents={{ full: 0.86 }}
      title={title}
      description="Pick a size, then tap Add"
      actions={
        <Button size="xs" variant="ghost" onPress={() => onOpenChange(false)} className="text-primary">
          Done
        </Button>
      }
    >
      <ul className="flex flex-col gap-2 pb-2">
        {templates.map((t) => (
          <GalleryRow
            key={t.id}
            t={t}
            onAdd={(size) => {
              onAdd(t, size)
              onOpenChange(false)
            }}
          />
        ))}
      </ul>
    </BottomSheet>
  )
}
`;export{e as default};