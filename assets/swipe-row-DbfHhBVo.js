var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { useId } from "react-aria"
import { MoreHorizontal } from "@/components/ui/icons"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

export interface SwipeAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** Background colour of the action. Use "destructive" for Delete. Default "primary". */
  tone?: "primary" | "info" | "success" | "warning" | "destructive" | "neutral"
  onAction: () => void
}

const TONES: Record<NonNullable<SwipeAction["tone"]>, string> = {
  primary: "bg-primary text-primary-foreground",
  info: "bg-info text-info-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  neutral: "bg-muted-foreground text-background",
}

type Ctx = { openId: string | null; setOpenId: (id: string | null) => void }
const SwipeRowContext = React.createContext<Ctx | null>(null)

export interface SwipeRowListProps extends React.ComponentProps<"ul"> {}

/** A list of SwipeRows: only one row is open at a time, and a tap anywhere else closes it. */
export function SwipeRowList({ className, children, ...props }: SwipeRowListProps) {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const value = React.useMemo(() => ({ openId, setOpenId }), [openId])
  return (
    <SwipeRowContext.Provider value={value}>
      <ul {...props} className={cn("flex flex-col", className)}>
        {children}
      </ul>
    </SwipeRowContext.Provider>
  )
}

export interface SwipeRowProps extends Omit<React.ComponentProps<"li">, "children" | "onClick"> {
  /** Revealed by swiping right. The first one sits at the outer edge and is the full-swipe action. */
  leadingActions?: SwipeAction[]
  /** Revealed by swiping left. The first one sits at the outer edge and is the full-swipe action. */
  trailingActions?: SwipeAction[]
  /** Swiping far past the actions triggers the first action. Default true. */
  fullSwipe?: boolean
  /** Width of each action button in px. Default 74. */
  actionWidth?: number
  /** Called when the row is tapped (not after a swipe). */
  onPress?: () => void
  /** Accessible name of the row: a short summary of what's in it. */
  "aria-label": string
  /** Show the "More actions" button at the end of the row. Default true. Shift+F10 and long press always open the menu. */
  showMoreButton?: boolean
  /** Row content. */
  children: React.ReactNode
  /** Class for the sliding foreground (set its background if the list isn't on bg-background). */
  contentClassName?: string
}

/**
 * A list row with swipe actions: swipe left for trailing actions, right for leading ones, and swipe all the way to
 * trigger the first action. Keyboard and screen readers get the same actions from a menu: focus the row and press
 * Shift+F10, or use the More button. Put rows in a SwipeRowList so only one is open at a time.
 */
export function SwipeRow({
  leadingActions = [],
  trailingActions = [],
  fullSwipe = true,
  actionWidth = 74,
  onPress,
  "aria-label": ariaLabel,
  showMoreButton = true,
  children,
  className,
  contentClassName,
  ...props
}: SwipeRowProps) {
  const rowId = useId()
  const moreId = useId()
  const hintId = useId()
  const ctx = React.useContext(SwipeRowContext)
  const [localOpen, setLocalOpen] = React.useState(false)
  const isOpenHere = ctx ? ctx.openId === rowId : localOpen
  const setOpenHere = (o: boolean) => {
    if (ctx) ctx.setOpenId(o ? rowId : ctx.openId === rowId ? null : ctx.openId)
    else setLocalOpen(o)
  }

  const rootRef = React.useRef<HTMLLIElement>(null)
  const [offset, setOffset] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const [committing, setCommitting] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const dragged = React.useRef(false)
  const alive = React.useRef(true)
  React.useEffect(() => () => void (alive.current = false), [])

  const leadW = leadingActions.length * actionWidth
  const trailW = trailingActions.length * actionWidth
  const rowW = () => rootRef.current?.offsetWidth ?? 360
  const fullAt = (w: number) => Math.max(w + 56, rowW() * 0.6)
  const armed = fullSwipe && ((offset > 0 && leadW > 0 && offset >= fullAt(leadW)) || (offset < 0 && trailW > 0 && -offset >= fullAt(trailW)))

  // Another row opened, or this one was closed from outside: slide back.
  React.useEffect(() => {
    if (!isOpenHere && !dragging && !committing) setOffset(0)
  }, [isOpenHere, dragging, committing])

  // A tap anywhere outside an open row closes it.
  React.useEffect(() => {
    if (!isOpenHere) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpenHere(false)
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpenHere])

  const run = (action: SwipeAction) => {
    setOpenHere(false)
    setOffset(0)
    action.onAction()
  }

  const commit = (side: "leading" | "trailing") => {
    const action = (side === "leading" ? leadingActions : trailingActions)[0]
    if (!action) return
    setCommitting(true)
    setOffset(side === "leading" ? rowW() : -rowW())
    setTimeout(() => {
      action.onAction()
      if (!alive.current) return
      setOpenHere(false)
      setOffset(0)
      setCommitting(false)
    }, 230)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || committing || (!leadW && !trailW)) return
    if ((e.target as HTMLElement).closest("[data-swipe-more]")) return
    const start = { x: e.clientX, y: e.clientY, offset, t: e.timeStamp }
    const samples = [{ x: e.clientX, t: e.timeStamp }]
    let mode: "idle" | "swipe" | "scroll" = "idle"
    let current = offset
    dragged.current = false

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      const dx = ev.clientX - start.x
      const dy = ev.clientY - start.y
      if (mode === "idle") {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        mode = Math.abs(dx) > Math.abs(dy) ? "swipe" : "scroll"
        if (mode === "swipe") {
          dragged.current = true
          setDragging(true)
        }
      }
      if (mode !== "swipe") return
      let next = start.offset + dx
      const limit = next > 0 ? leadW : trailW
      const mag = Math.abs(next)
      if (!limit) next = Math.sign(next) * Math.min(28, Math.sqrt(mag) * 2.5)
      else if (mag > limit && !fullSwipe) next = Math.sign(next) * (limit + (mag - limit) * 0.25)
      current = next
      samples.push({ x: ev.clientX, t: ev.timeStamp })
      if (samples.length > 5) samples.shift()
      setOffset(next)
    }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      if (mode !== "swipe") return
      setDragging(false)
      const first = samples[0]!
      const last = samples[samples.length - 1]!
      const v = ev.type === "pointercancel" ? 0 : (last.x - first.x) / Math.max(1, last.t - first.t)
      const side = current > 0 ? "leading" : "trailing"
      const w = side === "leading" ? leadW : trailW
      const mag = Math.abs(current)
      if (!w) return setOffset(0)
      if (fullSwipe && mag >= fullAt(w)) return commit(side)
      const towards = side === "leading" ? v > 0.35 : v < -0.35
      const away = side === "leading" ? v < -0.35 : v > 0.35
      if (!away && (mag > w / 2 || (towards && mag > 16))) {
        setOffset(side === "leading" ? w : -w)
        setOpenHere(true)
      } else {
        setOffset(0)
        setOpenHere(false)
      }
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const handlePress = (pointerType: string) => {
    if (pointerType !== "keyboard" && pointerType !== "virtual" && dragged.current) {
      dragged.current = false
      return
    }
    if (offset !== 0) {
      setOffset(0)
      setOpenHere(false)
      return
    }
    onPress?.()
  }

  const all = [...leadingActions, ...trailingActions]
  const mainRef = React.useRef<HTMLElement>(null)
  // Set directly: React Aria's Button filters attributes it doesn't know.
  React.useEffect(() => {
    const el = mainRef.current
    if (!el) return
    if (all.length) el.setAttribute("aria-keyshortcuts", "Shift+F10")
    else el.removeAttribute("aria-keyshortcuts")
    // ARIA 1.3: points assistive tech at the element that holds this row's actions.
    if (all.length && showMoreButton) el.setAttribute("aria-actions", moreId)
    else el.removeAttribute("aria-actions")
  })
  const transition = dragging ? "none" : committing ? "transform 0.23s cubic-bezier(0.4, 0, 1, 1)" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)"

  const side = (actions: SwipeAction[], where: "leading" | "trailing") => {
    if (!actions.length) return null
    const width = where === "leading" ? Math.max(0, offset) : Math.max(0, -offset)
    const visible = width > 0
    return (
      <div
        inert={!visible || undefined}
        aria-hidden={!visible || undefined}
        style={{ width, transition: dragging ? "none" : committing ? "width 0.23s cubic-bezier(0.4, 0, 1, 1)" : "width 0.4s cubic-bezier(0.16, 1, 0.3, 1)" }}
        className={cn("absolute inset-y-0 flex overflow-hidden", where === "leading" ? "left-0" : "right-0 flex-row-reverse", TONES[actions[0]!.tone ?? "primary"])}
      >
        {actions.map((a, i) => {
          const isPrimary = i === 0
          return (
            <AriaButton
              key={a.id}
              onPress={() => run(a)}
              excludeFromTabOrder
              aria-label={a.label}
              style={{ flexGrow: armed ? (isPrimary ? 1 : 0) : 1, transition: "flex-grow 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
              className={cn(
                "flex min-w-0 shrink basis-0 cursor-default flex-col items-center justify-center gap-1 overflow-hidden px-1 text-[11px] font-medium outline-none data-[pressed]:brightness-90 [&_svg]:size-5",
                TONES[a.tone ?? "primary"],
                armed && isPrimary && (where === "leading" ? "items-end pr-5" : "items-start pl-5"),
                armed && !isPrimary && "px-0",
              )}
            >
              {a.icon ? <span aria-hidden className={cn("flex transition-transform duration-200 ease-spring", armed && isPrimary && "scale-125")}>{a.icon}</span> : null}
              <span className="max-w-full truncate whitespace-nowrap">{a.label}</span>
            </AriaButton>
          )
        })}
      </div>
    )
  }

  const mainClass =
    "flex min-w-0 flex-1 cursor-default items-stretch text-left outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
  const mainProps = {
    "aria-label": ariaLabel,
    "aria-describedby": all.length ? hintId : undefined,
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") {
        e.preventDefault()
        if (all.length) setMenuOpen(true)
      } else if (e.key === "Escape" && offset !== 0) {
        setOffset(0)
        setOpenHere(false)
      }
    },
  }

  return (
    <li
      ref={rootRef}
      {...props}
      data-open={offset !== 0 || undefined}
      className={cn("relative isolate overflow-hidden", className)}
      onContextMenu={(e) => {
        if (!all.length) return
        e.preventDefault()
        setMenuOpen(true)
      }}
    >
      {side(leadingActions, "leading")}
      {side(trailingActions, "trailing")}
      <div
        onPointerDownCapture={onPointerDown}
        style={{ transform: \`translateX(\${offset}px)\`, transition }}
        className={cn("relative z-10 flex select-none items-stretch bg-background [touch-action:pan-y]", contentClassName)}
      >
        {onPress ? (
          <AriaButton {...mainProps} ref={mainRef as React.RefObject<HTMLButtonElement | null>} onPress={(e) => handlePress(e.pointerType)} className={mainClass}>
            {children}
          </AriaButton>
        ) : (
          <div {...mainProps} ref={mainRef as React.RefObject<HTMLDivElement | null>} role="group" tabIndex={0} onClick={() => offset !== 0 && handlePress("mouse")} className={mainClass}>
            {children}
          </div>
        )}
        {all.length ? (
          <MenuTrigger isOpen={menuOpen} onOpenChange={setMenuOpen}>
            <AriaButton
              id={moreId}
              data-swipe-more
              aria-label="More actions"
              className={cn(
                "flex w-9 shrink-0 cursor-default items-center justify-center text-muted-foreground/70 outline-none transition-colors data-[hovered]:text-foreground data-[pressed]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring [&_svg]:size-4",
                !showMoreButton && "pointer-events-none absolute right-0 top-1/2 size-0 opacity-0",
              )}
            >
              <MoreHorizontal aria-hidden />
            </AriaButton>
            <MenuPopover placement="bottom end">
              <Menu
                aria-label={\`Actions for \${ariaLabel}\`}
                onAction={(key) => {
                  const a = all.find((x) => x.id === key)
                  if (a) run(a)
                }}
              >
                {leadingActions.map((a) => (
                  <MenuItem key={a.id} id={a.id} icon={a.icon} variant={a.tone === "destructive" ? "destructive" : "default"}>{a.label}</MenuItem>
                ))}
                {leadingActions.length && trailingActions.length ? <MenuSeparator /> : null}
                {trailingActions.map((a) => (
                  <MenuItem key={a.id} id={a.id} icon={a.icon} variant={a.tone === "destructive" ? "destructive" : "default"}>{a.label}</MenuItem>
                ))}
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        ) : null}
      </div>
      {all.length ? <span id={hintId} hidden>Swipe, or press Shift+F10, for {all.map((a) => a.label).join(", ")}</span> : null}
    </li>
  )
}
`;export{e as default};