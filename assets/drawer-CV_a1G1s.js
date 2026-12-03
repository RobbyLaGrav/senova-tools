var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay, OverlayTriggerStateContext, type DialogProps as AriaDialogProps, type HeadingProps, type ModalOverlayProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { SheetKeyframes, sheetOverlayStyles } from "@/components/ui/sheet"

/** Wraps a trigger (usually a Button) and a DrawerContent. */
export { DialogTrigger as Drawer }

export interface DrawerContentProps extends Omit<ModalOverlayProps, "children"> {
  children: AriaDialogProps["children"]
  /** Drag distance (fraction of the drawer's height) past which releasing closes it. */
  closeThreshold?: number
  "aria-label"?: string
}

function useDragToClose(panel: React.RefObject<HTMLDivElement | null>, threshold: number) {
  const state = React.useContext(OverlayTriggerStateContext)
  const start = React.useRef<{ y: number; t: number } | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const setOffset = (dy: number, animate: boolean) => {
    const el = panel.current
    if (!el) return
    el.style.transition = animate ? "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)" : "none"
    el.style.transform = dy ? \`translateY(\${dy}px)\` : ""
  }
  return {
    dragging,
    handlers: {
      onPointerDown: (e: React.PointerEvent) => {
        if (e.button !== 0) return
        start.current = { y: e.clientY, t: performance.now() }
        setDragging(true)
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (!start.current) return
        const dy = e.clientY - start.current.y
        // Rubber-band upward drags, follow the finger downward.
        setOffset(dy < 0 ? -Math.sqrt(-dy) * 2 : dy, false)
      },
      onPointerUp: (e: React.PointerEvent) => {
        if (!start.current) return
        const dy = e.clientY - start.current.y
        const velocity = dy / Math.max(1, performance.now() - start.current.t)
        start.current = null
        setDragging(false)
        const height = panel.current?.offsetHeight ?? 1
        if (dy > height * threshold || (dy > 24 && velocity > 0.6)) {
          if (panel.current) panel.current.style.transition = "none"
          state?.close()
        } else setOffset(0, true)
      },
      onPointerCancel: () => {
        start.current = null
        setDragging(false)
        setOffset(0, true)
      },
    },
  }
}

function DragArea({ panel, threshold, children }: { panel: React.RefObject<HTMLDivElement | null>; threshold: number; children?: React.ReactNode }) {
  const { handlers, dragging } = useDragToClose(panel, threshold)
  return (
    <div {...handlers} className={cn("shrink-0 touch-none select-none pb-1 pt-3", dragging ? "cursor-grabbing" : "cursor-grab")}>
      <div aria-hidden className="mx-auto h-1.5 w-10 rounded-full bg-muted-foreground/25 transition-colors hover:bg-muted-foreground/40" />
      {children}
    </div>
  )
}

/**
 * A mobile-style bottom sheet with a drag handle: drag down (or flick) to dismiss, release early to snap back.
 * Also closes on Escape and outside tap. Compose with DrawerHeader, DrawerBody and DrawerFooter.
 */
export function DrawerContent({ children, className, closeThreshold = 0.3, isDismissable = true, ...props }: DrawerContentProps) {
  const panel = React.useRef<HTMLDivElement>(null)
  return (
    <ModalOverlay isDismissable={isDismissable} {...props} className={sheetOverlayStyles}>
      <SheetKeyframes />
      <Modal
        ref={panel}
        className={cn(
          "fixed inset-x-0 bottom-0 mx-auto flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-3xl border border-b-0 bg-popover text-popover-foreground shadow-xl outline-none",
          "data-[entering]:animate-[senova-sheet-in-bottom_0.4s_var(--ease-out-expo)_both] data-[exiting]:animate-slide-out-bottom",
          "pb-[env(safe-area-inset-bottom)]",
          typeof className === "string" ? className : undefined,
        )}
      >
        <DragArea panel={panel} threshold={closeThreshold} />
        <AriaDialog aria-label={props["aria-label"]} className="flex min-h-0 flex-1 flex-col outline-none">
          {children}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1 px-6 pb-3 pt-2 text-center", className)} {...props} />
}

export function DrawerTitle({ className, ...props }: HeadingProps) {
  return <Heading slot="title" {...props} className={cn("text-lg font-semibold tracking-tight", className)} />
}

export function DrawerDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />
}

export function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-2", className)} {...props} />
}

export function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-2 px-6 pb-6 pt-4", className)} {...props} />
}
`;export{e as default};