var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { createPortal } from "react-dom"
import { Button as AriaButton } from "react-aria-components"
import { FocusScope, mergeProps, useFocusRing, useId, useLongPress, usePress } from "react-aria"
import { Menu, MenuItem } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

export interface ContextPreviewAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** "destructive" for Delete. */
  tone?: "default" | "destructive"
  isDisabled?: boolean
  onAction: () => void
}

export interface ContextPreviewProps extends Omit<React.ComponentProps<"div">, "children" | "onClick"> {
  /** The item as it sits in the list or grid (a thumbnail, a row). */
  children: React.ReactNode
  /** The larger preview shown while peeking: the photo, the message, the file. */
  preview: React.ReactNode
  /** Actions in the menu under the preview. Release over one, tap it, or use the arrow keys and Enter. */
  actions: ContextPreviewAction[]
  /** Accessible name of the item, e.g. "Photo: Harbor at dusk". */
  "aria-label": string
  /** Opens the item: a plain tap or Enter on the item, or a tap on the preview. */
  onOpen?: () => void
  /** Called as the preview opens (play a haptic here). */
  onPeek?: () => void
  /** Position the overlay inside the closest \`[data-preview-root]\` (or the nearest positioned parent) instead of the viewport. */
  contained?: boolean
  /** Preview card width in px. Default 260. */
  previewWidth?: number
  /** Class for the preview card. */
  previewClassName?: string
  /** Long-press time in ms. Default 450. */
  threshold?: number
}

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"
type Source = "pointer" | "mouse" | "keyboard"

function findRoot(el: HTMLElement, contained: boolean): HTMLElement {
  if (!contained) return document.body
  return (el.closest("[data-preview-root]") as HTMLElement | null) ?? (el.offsetParent as HTMLElement | null) ?? document.body
}

/**
 * Long-press (or right-click, the context-menu key, Shift+F10) an item to peek: the screen blurs, the item grows into
 * a larger preview, and a menu of actions sits under it. Release over an action to run it, tap the preview to open
 * the item, Esc or tap outside to close. The menu has full keyboard support. Add \`contained\` for a phone frame and
 * mark the frame's screen with \`data-preview-root\`.
 */
export function ContextPreview({
  children,
  preview,
  actions,
  "aria-label": ariaLabel,
  onOpen,
  onPeek,
  contained = false,
  previewWidth = 260,
  previewClassName,
  threshold = 450,
  className,
  style,
  ...props
}: ContextPreviewProps) {
  const triggerRef = React.useRef<HTMLDivElement>(null)
  const cardRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const hintId = useId()
  const [open, setOpenState] = React.useState<null | { source: Source; root: HTMLElement }>(null)
  // Handlers created mid-gesture (the release tracker) read the latest state through this ref.
  const openRef = React.useRef(open)
  const setOpen = (v: typeof open) => {
    openRef.current = v
    setOpenState(v)
  }
  const [shown, setShown] = React.useState(false)
  const [dragOver, setDragOver] = React.useState<string | null>(null)
  const pointerDown = React.useRef(false)
  const longPressed = React.useRef(false)
  const closing = React.useRef(false)
  const alive = React.useRef(true)
  React.useEffect(() => {
    alive.current = true
    return () => void (alive.current = false)
  }, [])

  const peek = (source: Source) => {
    const el = triggerRef.current
    if (!el || openRef.current) return
    closing.current = false
    setDragOver(null)
    setOpen({ source, root: findRoot(el, contained) })
    onPeek?.()
  }

  // The transform that puts the preview card exactly over the item, for the grow-in and shrink-back.
  const fromItem = () => {
    const card = cardRef.current
    const item = triggerRef.current
    if (!card || !item || !item.isConnected) return null
    const c = card.getBoundingClientRect()
    const i = item.getBoundingClientRect()
    if (!c.width || !i.width) return null
    const s = Math.min(i.width / c.width, i.height / c.height)
    return \`translate(\${i.left + i.width / 2 - (c.left + c.width / 2)}px, \${i.top + i.height / 2 - (c.top + c.height / 2)}px) scale(\${s})\`
  }

  React.useLayoutEffect(() => {
    if (!open) return
    const card = cardRef.current
    if (!card) return
    const from = fromItem()
    card.style.transition = "none"
    card.style.transform = from ?? "scale(0.9)"
    card.style.opacity = from ? "1" : "0"
    void card.offsetWidth
    const id = requestAnimationFrame(() => {
      card.style.transition = \`transform 0.5s \${EASE}, opacity 0.25s ease-out\`
      card.style.transform = "none"
      card.style.opacity = "1"
      setShown(true)
      if (open.source !== "keyboard") card.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const close = (opts: { removed?: boolean } = {}) => {
    if (!openRef.current || closing.current) return
    closing.current = true
    setShown(false)
    setDragOver(null)
    const card = cardRef.current
    if (card) {
      const back = opts.removed ? null : fromItem()
      card.style.transition = \`transform 0.36s \${EASE}, opacity 0.3s ease-out\`
      card.style.transform = back ?? "scale(0.92)"
      card.style.opacity = back ? "1" : "0"
    }
    setTimeout(() => {
      if (!alive.current) return
      setOpen(null)
      closing.current = false
    }, 340)
  }

  const run = (id: string) => {
    const a = actions.find((x) => x.id === id)
    if (!a || a.isDisabled) return
    close({ removed: a.tone === "destructive" })
    // Let the close animation start before the item changes (e.g. disappears).
    setTimeout(() => a.onAction(), 60)
  }

  // Track a finger (or mouse) still held down after the long press: highlight the action under it, run it on release.
  const track = () => {
    const hit = (x: number, y: number) => {
      const items = menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]")
      if (!items) return null
      let idx = -1
      items.forEach((el, i) => {
        const r = el.getBoundingClientRect()
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) idx = i
      })
      const a = idx >= 0 ? actions[idx] : undefined
      return a && !a.isDisabled ? a.id : null
    }
    const move = (e: PointerEvent) => setDragOver(hit(e.clientX, e.clientY))
    const noScroll = (e: TouchEvent) => e.preventDefault()
    const up = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      window.removeEventListener("touchmove", noScroll)
      const id = e.type === "pointerup" ? hit(e.clientX, e.clientY) : null
      setDragOver(null)
      if (id) run(id)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    window.addEventListener("touchmove", noScroll, { passive: false })
  }

  const { longPressProps } = useLongPress({
    threshold,
    accessibilityDescription: "Long press for a preview and actions",
    onLongPress: () => {
      longPressed.current = true
      peek("pointer")
      if (pointerDown.current) track()
    },
  })
  const { pressProps } = usePress({
    onPress: (e) => {
      if (longPressed.current) {
        longPressed.current = false
        return
      }
      if (onOpen) onOpen()
      else peek(e.pointerType === "keyboard" ? "keyboard" : "pointer")
    },
  })
  const { focusProps, isFocusVisible } = useFocusRing()

  const triggerProps = mergeProps(longPressProps, pressProps, focusProps, {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button === 0) {
        pointerDown.current = true
        longPressed.current = false
      }
    },
    onPointerUp: () => void (pointerDown.current = false),
    onPointerCancel: () => void (pointerDown.current = false),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
        e.preventDefault()
        peek("keyboard")
      }
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault()
      if (openRef.current) return
      const held = pointerDown.current
      peek(held ? "pointer" : "mouse")
      if (held) {
        longPressed.current = true
        track()
      }
    },
  })
  React.useEffect(() => {
    const up = () => void (pointerDown.current = false)
    window.addEventListener("pointerup", up, true)
    return () => window.removeEventListener("pointerup", up, true)
  }, [])

  const fixed = open?.root === document.body || !contained
  const overlay = open ? (
    <div
      role="dialog"
      aria-modal
      aria-label={\`Preview: \${ariaLabel}\`}
      className={cn("z-50 select-none [-webkit-touch-callout:none]", fixed ? "fixed inset-0" : "absolute inset-0")}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation()
          close()
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        aria-hidden
        onClick={() => close()}
        style={{ opacity: shown ? 1 : 0, transition: \`opacity 0.35s \${EASE}\` }}
        className="absolute inset-0 bg-background/45 backdrop-blur-md backdrop-saturate-150"
      />
      <FocusScope contain restoreFocus>
        <div className="pointer-events-none relative flex size-full flex-col items-center justify-center gap-2.5 p-4">
          <AriaButton
            ref={cardRef}
            aria-label={onOpen ? \`Open \${ariaLabel}\` : ariaLabel}
            onPress={() => {
              if (!onOpen) return
              close()
              setTimeout(onOpen, 60)
            }}
            style={{ width: previewWidth, maxHeight: \`calc(100% - \${actions.length * 38 + 48}px)\` }}
            className={cn(
              "pointer-events-auto relative flex max-w-full shrink cursor-default origin-center flex-col overflow-hidden rounded-2xl bg-popover text-left text-popover-foreground shadow-2xl ring-1 ring-border/60 outline-none will-change-transform",
              "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
              previewClassName,
            )}
          >
            {preview}
          </AriaButton>
          <div
            ref={menuRef}
            style={{
              opacity: shown ? 1 : 0,
              transform: shown ? "none" : "translateY(-8px) scale(0.96)",
              transition: \`opacity 0.25s ease-out \${shown ? "0.08s" : "0s"}, transform 0.4s \${EASE} \${shown ? "0.08s" : "0s"}\`,
              width: Math.min(previewWidth, 240),
            }}
            className="pointer-events-auto max-w-full origin-top rounded-xl border bg-popover/95 text-popover-foreground shadow-xl backdrop-blur-xl"
          >
            <Menu
              aria-label={\`Actions for \${ariaLabel}\`}
              autoFocus={open.source === "keyboard" ? "first" : undefined}
              onAction={(key) => run(String(key))}
              disabledKeys={actions.filter((a) => a.isDisabled).map((a) => a.id)}
            >
              {actions.map((a) => (
                <MenuItem
                  key={a.id}
                  id={a.id}
                  icon={a.icon}
                  variant={a.tone === "destructive" ? "destructive" : "default"}
                  className={cn("min-h-9", dragOver === a.id && (a.tone === "destructive" ? "bg-destructive/10" : "bg-accent text-accent-foreground"))}
                >
                  {a.label}
                </MenuItem>
              ))}
            </Menu>
          </div>
        </div>
      </FocusScope>
    </div>
  ) : null

  return (
    <>
      <div
        {...props}
        {...triggerProps}
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-describedby={hintId}
        aria-haspopup="dialog"
        aria-expanded={!!open}
        data-peeking={open ? "" : undefined}
        style={{ ...style, opacity: open ? 0 : undefined }}
        className={cn(
          "cursor-default select-none outline-none [-webkit-touch-callout:none] [touch-action:manipulation]",
          isFocusVisible && "ring-[3px] ring-ring",
          className,
        )}
      >
        {children}
      </div>
      <span id={hintId} hidden>
        {onOpen ? "Press to open. " : ""}Long press, right-click or Shift+F10 for a preview and {actions.map((a) => a.label).join(", ")}.
      </span>
      {overlay && open ? createPortal(overlay, open.root) : null}
    </>
  )
}
`;export{e as default};