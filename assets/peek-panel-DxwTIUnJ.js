var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { mergeProps, useFocusRing, useMove } from "react-aria"
import { cva } from "class-variance-authority"
import { ChevronDown, ChevronUp, Maximize2, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { sheetOverlayStyles } from "@/components/ui/sheet"

export const peekPanelVariants = cva(
  "@container/peek flex max-w-full flex-col border-l bg-popover text-popover-foreground outline-none w-full sm:w-[var(--peek-w)]",
  {
    variants: {
      placement: {
        /** Over the page, pinned to the viewport's right edge. */
        viewport: "fixed inset-y-0 right-0 z-50 h-dvh shadow-xl sm:rounded-l-2xl",
        /** Inside the nearest positioned ancestor (a list card, a split layout). */
        contained: "absolute inset-y-0 right-0 z-20 h-full shadow-[-12px_0_32px_-16px_color-mix(in_oklch,var(--foreground)_22%,transparent)]",
      },
    },
    defaultVariants: { placement: "viewport" },
  },
)

export interface PeekPanelPosition {
  /** Zero-based index of the open record. */
  index: number
  /** How many records the list holds. */
  total: number
}

export interface PeekPanelProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** Whether the panel is open. */
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** The record's name, shown as the panel heading. */
  title: React.ReactNode
  /** A short line under the title (company, ID, status). */
  description?: React.ReactNode
  /** Shows "3 of 8" in the header. */
  position?: PeekPanelPosition
  /** Move to the previous record (Up arrow, K and the header button). Omit or pass undefined at the first record. */
  onPrevious?: () => void
  /** Move to the next record (Down arrow, J and the header button). */
  onNext?: () => void
  /** Show an "Open full page" action. */
  onOpenFullPage?: () => void
  openFullPageLabel?: string
  /** Extra header actions, placed before prev/next. */
  actions?: React.ReactNode
  /**
   * true (default): a modal side sheet with a backdrop that traps focus. false: a non-modal panel; the page behind
   * stays clickable, so clicking another row swaps the record.
   */
  modal?: boolean
  /** Non-modal only: position inside the nearest positioned ancestor instead of the viewport. */
  contained?: boolean
  /** Starting width in px (default 440). */
  defaultWidth?: number
  minWidth?: number
  maxWidth?: number
  /** sessionStorage key that remembers the dragged width for the session. Pass null to forget it. */
  storageKey?: string | null
  /** Called after the user resizes the panel. */
  onWidthChange?: (width: number) => void
  children: React.ReactNode
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

function isTyping(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
}

/** Draggable left edge. A focusable separator: Left/Right resize, Home/End jump to max/min. */
function ResizeHandle({ width, min, max, onResize, onResizeEnd }: { width: number; min: number; max: number; onResize: (w: number) => void; onResizeEnd: () => void }) {
  const widthRef = React.useRef(width)
  widthRef.current = width
  const { moveProps } = useMove({
    onMove(e) {
      const step = e.pointerType === "keyboard" ? (e.shiftKey ? 64 : 16) : 1
      onResize(clamp(widthRef.current - e.deltaX * step, min, max))
    },
    onMoveEnd: onResizeEnd,
  })
  const { focusProps, isFocusVisible } = useFocusRing()
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault()
      onResize(e.key === "Home" ? max : min)
      onResizeEnd()
    }
  }
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panel"
      aria-valuenow={Math.round(width)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-focus-visible={isFocusVisible || undefined}
      {...mergeProps(moveProps, focusProps, { onKeyDown })}
      className="group/resize absolute inset-y-0 -left-1.5 z-10 hidden w-3 cursor-col-resize touch-none outline-none sm:block"
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition-[background-color,width] duration-150",
          "group-hover/resize:w-0.5 group-hover/resize:bg-primary/60 group-active/resize:w-0.5 group-active/resize:bg-primary",
          isFocusVisible && "w-0.5 bg-ring",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "absolute left-1/2 top-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border opacity-0 transition-opacity",
          "group-hover/resize:opacity-100",
          isFocusVisible && "opacity-100",
        )}
      />
    </div>
  )
}

function NavButton({ label, keys, onPress, children }: { label: string; keys: string[]; onPress?: () => void; children: React.ReactNode }) {
  return (
    <TooltipTrigger delay={400}>
      <Button variant="ghost" size="icon-sm" aria-label={label} isDisabled={!onPress} onPress={onPress}>{children}</Button>
      <Tooltip shortcut={keys}>{label}</Tooltip>
    </TooltipTrigger>
  )
}

/**
 * Opens a record in a side "peek" without leaving the list. Up/Down (or K/J) step through records while it's open; the header has
 * "Open full page", prev/next and close; the left edge drags to resize (remembered for the session). Set \`modal={false}\` to keep the list interactive.
 */
export function PeekPanel({
  isOpen,
  onOpenChange,
  title,
  description,
  position,
  onPrevious,
  onNext,
  onOpenFullPage,
  openFullPageLabel = "Open full page",
  actions,
  modal = true,
  contained = false,
  defaultWidth = 440,
  minWidth = 360,
  maxWidth = 760,
  storageKey = "senova-peek-width",
  onWidthChange,
  className,
  style,
  children,
  ...props
}: PeekPanelProps) {
  const [width, setWidth] = React.useState(() => clamp(defaultWidth, minWidth, maxWidth))
  const widthRef = React.useRef(width)
  widthRef.current = width
  const titleId = React.useId()
  const panelRef = React.useRef<HTMLDivElement>(null)

  // Restore the session width after mount (SSR-safe).
  React.useEffect(() => {
    if (!storageKey) return
    try {
      const saved = Number(window.sessionStorage.getItem(storageKey))
      if (saved) setWidth(clamp(saved, minWidth, maxWidth))
    } catch {
      /* storage blocked: keep the default */
    }
  }, [storageKey, minWidth, maxWidth])

  const commitWidth = React.useCallback(() => {
    const w = Math.round(widthRef.current)
    onWidthChange?.(w)
    if (!storageKey) return
    try { window.sessionStorage.setItem(storageKey, String(w)) } catch { /* ignore */ }
  }, [storageKey, onWidthChange])

  // Keyboard: Up/K previous, Down/J next, Escape closes (non-modal; the modal handles its own Escape).
  const nav = React.useRef({ onPrevious, onNext, onOpenChange, modal })
  nav.current = { onPrevious, onNext, onOpenChange, modal }
  React.useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const n = nav.current
      // In modal mode only react to keys pressed inside the panel.
      if (n.modal && !(e.target instanceof Node && panelRef.current?.contains(e.target))) return
      const k = e.key
      if ((k === "ArrowUp" || k === "k" || k === "K") && n.onPrevious) { e.preventDefault(); n.onPrevious() }
      else if ((k === "ArrowDown" || k === "j" || k === "J") && n.onNext) { e.preventDefault(); n.onNext() }
      else if (k === "Escape" && !n.modal) { e.preventDefault(); n.onOpenChange(false) }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen])

  // Non-modal: keep mounted briefly so it can slide out, and hand focus back to where it came from.
  const [present, setPresent] = React.useState(isOpen)
  const [closing, setClosing] = React.useState(false)
  const returnFocus = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    if (modal) return
    if (isOpen) {
      if (!panelRef.current?.contains(document.activeElement)) returnFocus.current = document.activeElement as HTMLElement | null
      setPresent(true)
      setClosing(false)
      return
    }
    if (!present) return
    setClosing(true)
    const hadFocus = panelRef.current?.contains(document.activeElement)
    const t = setTimeout(() => {
      setPresent(false)
      setClosing(false)
      if (hadFocus && returnFocus.current?.isConnected) returnFocus.current.focus()
    }, 190)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, modal])

  const header = (
    <div className="shrink-0 border-b px-4 pb-3 pt-3 sm:px-5">
      <div className="flex items-center gap-2">
        <Heading id={titleId} slot={modal ? "title" : undefined} level={2} className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight">{title}</Heading>
        <div className="-mr-1.5 flex shrink-0 items-center gap-0.5">
          {actions}
          {onOpenFullPage ? (
            <TooltipTrigger delay={400}>
              <Button variant="ghost" size="sm" onPress={onOpenFullPage} aria-label={openFullPageLabel} className="px-2">
                <Maximize2 />
                <span className="hidden @[520px]/peek:inline">{openFullPageLabel}</span>
              </Button>
              <Tooltip>{openFullPageLabel}</Tooltip>
            </TooltipTrigger>
          ) : null}
          {position ? (
            <span className="px-1 text-xs tabular-nums text-muted-foreground" aria-live="polite">
              {position.index + 1}<span className="text-muted-foreground/60"> / </span>{position.total}
            </span>
          ) : null}
          {onPrevious !== undefined || onNext !== undefined || position ? (
            <>
              <NavButton label="Previous record" keys={["↑", "K"]} onPress={onPrevious}><ChevronUp /></NavButton>
              <NavButton label="Next record" keys={["↓", "J"]} onPress={onNext}><ChevronDown /></NavButton>
            </>
          ) : null}
          <span aria-hidden className="mx-1 h-5 w-px bg-border" />
          <TooltipTrigger delay={400}>
            <Button variant="ghost" size="icon-sm" aria-label="Close" onPress={() => onOpenChange(false)}><X /></Button>
            <Tooltip shortcut="Esc">Close</Tooltip>
          </TooltipTrigger>
        </div>
      </div>
      {description ? <div className="mt-1 min-w-0 text-sm text-muted-foreground">{description}</div> : null}
    </div>
  )

  const inner = (
    <>
      <ResizeHandle width={width} min={minWidth} max={maxWidth} onResize={setWidth} onResizeEnd={commitWidth} />
      {header}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </>
  )
  const widthStyle = { "--peek-w": \`\${width}px\`, ...style } as React.CSSProperties

  if (modal) {
    return (
      <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className={sheetOverlayStyles}>
        <Modal
          className={cn(peekPanelVariants({ placement: "viewport" }), "data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right", className)}
          style={widthStyle}
        >
          <AriaDialog ref={panelRef} aria-labelledby={titleId} className="relative flex h-full min-h-0 flex-col outline-none">
            <div data-slot="peek-panel" className="relative flex h-full min-h-0 flex-col" {...props}>{inner}</div>
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    )
  }

  if (!present) return null
  return (
    <aside
      ref={panelRef}
      data-slot="peek-panel"
      aria-labelledby={titleId}
      data-closing={closing || undefined}
      style={widthStyle}
      className={cn(
        peekPanelVariants({ placement: contained ? "contained" : "viewport" }),
        closing ? "animate-slide-out-right" : "animate-slide-in-right",
        className,
      )}
      {...props}
    >
      {inner}
    </aside>
  )
}

/** The scrolling content area of a PeekPanel. */
export function PeekPanelBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="peek-panel-body" className={cn("min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5", className)} {...props} />
}

/** A footer pinned to the bottom of a PeekPanel, for the record's main actions. */
export function PeekPanelFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="peek-panel-footer" className={cn("flex shrink-0 items-center justify-end gap-2 border-t px-4 py-3 sm:px-5", className)} {...props} />
}
`;export{e as default};