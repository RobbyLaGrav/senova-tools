var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { FocusScope, useId } from "react-aria"
import { cn } from "@/lib/utils"

export type BottomSheetDetent = "peek" | "half" | "full"

/** Heights as a fraction of the container (0-1) or in px (above 1). */
export type BottomSheetDetents = Partial<Record<BottomSheetDetent, number>>

const ORDER: BottomSheetDetent[] = ["peek", "half", "full"]
const DEFAULT_DETENTS: Required<BottomSheetDetents> = { peek: 0.22, half: 0.52, full: 0.92 }
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"
// Extra sheet below the bottom edge, so pulling past the top detent never shows a gap.
const OVER = 56
const LABELS: Record<BottomSheetDetent, string> = { peek: "collapsed", half: "half height", full: "full height" }

export interface BottomSheetProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** Shown in the header and used as the accessible name. */
  title?: React.ReactNode
  /** Second line under the title. */
  description?: React.ReactNode
  /** Accessible name when \`title\` is not a string. */
  "aria-label"?: string
  /** Header actions on the right (e.g. a Done button). */
  actions?: React.ReactNode
  children?: React.ReactNode
  /** Pinned under the scrolling body (e.g. a primary button). */
  footer?: React.ReactNode
  /** Which detents exist and their heights. Default { peek: 0.22, half: 0.52, full: 0.92 }. Pass only the ones you want. */
  detents?: BottomSheetDetents
  /** Controlled detent. */
  detent?: BottomSheetDetent
  defaultDetent?: BottomSheetDetent
  onDetentChange?: (detent: BottomSheetDetent) => void
  /** Controlled open state. Default open. */
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Dragging down past the lowest detent, Esc and (when modal) tapping the backdrop close the sheet. Default true. */
  isDismissable?: boolean
  /** Dims what's behind, traps focus and is announced as a modal dialog. With false the content behind stays usable. Default true. */
  modal?: boolean
  /** Position inside the nearest positioned parent instead of the viewport (for a phone frame, a map card, a panel). */
  contained?: boolean
  /** Class for the scrolling body. */
  bodyClassName?: string
}

function useMeasuredHeight(deps: unknown[]) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [h, setH] = React.useState(0)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setH(el.clientHeight)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return [ref, h] as const
}

/**
 * A draggable sheet that rests at detents (peek, half, full; fractions or px). Drag the handle or the sheet; it snaps
 * with velocity, and dragging below the lowest detent dismisses it. The handle is a button that cycles detents (Up/Down
 * keys too) and Esc closes. Modal by default (backdrop that dims more as it rises, focus trapped, \`role="dialog"\`);
 * \`modal={false}\` keeps content behind usable. Add \`contained\` to sit inside a positioned parent instead of the viewport.
 */
export function BottomSheet({
  title,
  description,
  actions,
  children,
  footer,
  detents: detentsProp,
  detent: detentProp,
  defaultDetent,
  onDetentChange,
  isOpen: openProp,
  defaultOpen = true,
  onOpenChange,
  isDismissable = true,
  modal = true,
  contained = false,
  className,
  bodyClassName,
  "aria-label": ariaLabel,
  ...props
}: BottomSheetProps) {
  const detents = React.useMemo(() => {
    const src = detentsProp ?? DEFAULT_DETENTS
    return ORDER.filter((k) => src[k] != null).map((k) => ({ key: k, value: src[k]! }))
  }, [detentsProp])

  const [openState, setOpenState] = React.useState(defaultOpen)
  const isOpen = openProp ?? openState
  const setOpen = (o: boolean) => {
    if (openProp === undefined) setOpenState(o)
    onOpenChange?.(o)
  }
  const [detentState, setDetentState] = React.useState<BottomSheetDetent>(defaultDetent ?? detents[0]?.key ?? "half")
  const detent = detentProp ?? detentState
  const setDetent = (d: BottomSheetDetent) => {
    if (detentProp === undefined) setDetentState(d)
    onDetentChange?.(d)
  }

  const [mounted, setMounted] = React.useState(isOpen)
  const [rootRef, containerH] = useMeasuredHeight([contained, mounted])
  const sheetRef = React.useRef<HTMLDivElement>(null)
  const backdropRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()

  const px = (v: number) => Math.min(containerH, v <= 1 ? v * containerH : v)
  const heights = detents.map((d) => ({ key: d.key, h: px(d.value) }))
  const maxH = Math.max(0, ...heights.map((d) => d.h))
  const minH = heights[0]?.h ?? 0
  const targetH = heights.find((d) => d.key === detent)?.h ?? minH
  const index = Math.max(0, heights.findIndex((d) => d.key === detent))
  const atTop = index === heights.length - 1

  // Mount/unmount with an exit animation.
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    if (isOpen) {
      setMounted(true)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(id)
    }
    setShown(false)
    const t = setTimeout(() => setMounted(false), 380)
    return () => clearTimeout(t)
  }, [isOpen])

  const dimFor = (h: number) => (maxH ? Math.min(1, Math.max(0, h / maxH)) * 0.45 : 0)

  // Paint position. During a drag we write styles directly so React doesn't re-render every frame.
  const paint = React.useCallback(
    (h: number, animate: boolean) => {
      const sheet = sheetRef.current
      if (!sheet) return
      sheet.style.transition = animate ? \`transform 0.45s \${EASE}\` : "none"
      sheet.style.transform = \`translateY(\${maxH - h + OVER}px)\`
      const bd = backdropRef.current
      if (bd) {
        bd.style.transition = animate ? \`opacity 0.45s \${EASE}\` : "none"
        bd.style.opacity = String(dimFor(h))
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [maxH],
  )
  React.useLayoutEffect(() => {
    if (!mounted || !containerH) return
    paint(shown ? targetH : -24, true)
  }, [mounted, shown, targetH, containerH, paint])

  // Dragging
  const drag = React.useRef<{ id: number; startY: number; startH: number; h: number; samples: { y: number; t: number }[]; active: boolean; fromBody: boolean } | null>(null)
  const dragged = React.useRef(false)

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || drag.current) return
    const target = e.target as HTMLElement
    if (target.closest("input, textarea, select, [contenteditable=true], [data-no-drag]")) return
    const fromBody = !!bodyRef.current?.contains(target)
    dragged.current = false
    drag.current = { id: e.pointerId, startY: e.clientY, startH: targetH, h: targetH, samples: [{ y: e.clientY, t: e.timeStamp }], active: false, fromBody }
    // Follow the pointer on the window: the handle sits at the sheet's edge, so the pointer leaves the sheet at once.
    const move = (ev: PointerEvent) => handlers.current.move(ev)
    const up = (ev: PointerEvent) => {
      handlers.current.end(ev, ev.type === "pointercancel")
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dy = e.clientY - d.startY
    if (!d.active) {
      if (Math.abs(dy) < 6) return
      // At the top detent the body scrolls; only take over when it is scrolled to the top and the drag goes down.
      if (d.fromBody && atTop && ((bodyRef.current?.scrollTop ?? 0) > 0 || dy < 0)) {
        drag.current = null
        return
      }
      d.active = true
      dragged.current = true
    }
    let h = d.startH - dy
    // Rubber band above the top detent and (when not dismissable) below the lowest.
    if (h > maxH) h = maxH + Math.sqrt(h - maxH) * 3
    if (!isDismissable && h < minH) h = minH - Math.sqrt(minH - h) * 3
    d.h = h
    d.samples.push({ y: e.clientY, t: e.timeStamp })
    if (d.samples.length > 5) d.samples.shift()
    paint(Math.min(h, maxH + 40), false)
  }
  const endDrag = (e: PointerEvent, cancelled = false) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.active) return
    const first = d.samples[0]!
    const last = d.samples[d.samples.length - 1]!
    const v = cancelled ? 0 : -(last.y - first.y) / Math.max(1, last.t - first.t) // px/ms, positive = up
    const projected = d.h + v * 180
    if (isDismissable && (projected < minH * 0.55 || (d.h < minH && v < -0.5))) {
      paint(-24, true)
      setOpen(false)
      return
    }
    let best = heights[0]
    for (const c of heights) if (Math.abs(c.h - projected) < Math.abs(best!.h - projected)) best = c
    if (best) {
      paint(best.h, true)
      if (best.key !== detent) setDetent(best.key)
    }
  }

  const handlers = React.useRef({ move: onPointerMove, end: endDrag })
  handlers.current = { move: onPointerMove, end: endDrag }

  const cycle = (dir: 1 | -1 | 0 = 0, fromPointer = false) => {
    // A drag that started on the handle also ends in a press: ignore that one.
    if (fromPointer && dragged.current) {
      dragged.current = false
      return
    }
    const n = heights.length
    if (!n) return
    const next = dir === 0 ? (index + 1) % n : Math.min(n - 1, Math.max(0, index + dir))
    setDetent(heights[next]!.key)
  }

  if (!mounted) return null

  const name = ariaLabel ?? (typeof title === "string" ? title : undefined)
  const nextLabel = heights.length > 1 ? LABELS[heights[(index + 1) % heights.length]!.key] : null

  const sheet = (
    <div
      ref={sheetRef}
      role={modal ? "dialog" : "region"}
      aria-modal={modal || undefined}
      aria-label={title && !ariaLabel ? undefined : name}
      aria-labelledby={title && !ariaLabel ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      {...props}
      onPointerDownCapture={onPointerDown}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isDismissable) {
          e.stopPropagation()
          setOpen(false)
        }
      }}
      style={{ height: maxH + OVER, paddingBottom: OVER, transform: \`translateY(\${maxH + OVER + 24}px)\` }}
      className={cn(
        "pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col rounded-t-[20px] border border-b-0 bg-popover text-popover-foreground shadow-[0_-6px_28px_-10px_color-mix(in_oklab,var(--color-foreground)_24%,transparent)] outline-none will-change-transform",
        "select-none [touch-action:none]",
        className,
      )}
    >
      <div style={{ height: targetH || undefined, transition: \`height 0.45s \${EASE}\` }} className="flex min-h-0 flex-col">
      <AriaButton
        onPress={(e) => cycle(0, e.pointerType !== "keyboard" && e.pointerType !== "virtual")}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") cycle(1)
          else if (e.key === "ArrowDown") cycle(-1)
          else e.continuePropagation()
        }}
        aria-label={\`Resize sheet, now \${LABELS[detent]}\${nextLabel ? \`. Press for \${nextLabel}\` : ""}\`}
        aria-keyshortcuts="ArrowUp ArrowDown"
        className="group/handle mx-auto flex h-6 w-16 shrink-0 cursor-grab items-center justify-center rounded-full outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:cursor-grabbing"
      >
        <span aria-hidden className="h-[5px] w-9 rounded-full bg-muted-foreground/35 transition-colors group-data-[hovered]/handle:bg-muted-foreground/60" />
      </AriaButton>
      {title || actions ? (
        <div className="flex shrink-0 items-start gap-3 px-4 pb-2">
          <div className="min-w-0 flex-1">
            {title ? <h2 id={titleId} className="truncate text-[17px] font-semibold tracking-tight">{title}</h2> : null}
            {description ? <p id={descId} className="truncate text-[13px] text-muted-foreground">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
        </div>
      ) : null}
      <div
        ref={bodyRef}
        className={cn("min-h-0 flex-1 overscroll-contain px-4 pb-4", atTop ? "overflow-y-auto [touch-action:pan-y]" : "overflow-hidden", bodyClassName)}
      >
        {children}
      </div>
      {footer ? <div className="shrink-0 border-t bg-popover px-4 py-3">{footer}</div> : null}
      </div>
    </div>
  )

  return (
    <div ref={rootRef} className={cn("pointer-events-none inset-0 z-40 overflow-hidden", contained ? "absolute" : "fixed")}>
      {modal ? (
        <div
          ref={backdropRef}
          aria-hidden
          onClick={() => isDismissable && setOpen(false)}
          style={{ opacity: 0 }}
          className="pointer-events-auto absolute inset-0 bg-black"
        />
      ) : null}
      {modal ? (
        <FocusScope contain restoreFocus autoFocus>
          {sheet}
        </FocusScope>
      ) : (
        sheet
      )}
    </div>
  )
}
`;export{e as default};