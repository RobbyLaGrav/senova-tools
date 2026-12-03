var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useFocusRing, useMove, mergeProps } from "react-aria"
import { GripVertical } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

interface PanelConfig {
  defaultSize?: number
  minSize: number
  maxSize: number
}

interface GroupCtx {
  direction: "horizontal" | "vertical"
  sizes: Record<string, number>
  register: (id: string, cfg: PanelConfig) => void
  unregister: (id: string) => void
  config: (id: string) => PanelConfig | undefined
  resize: (prevId: string, nextId: string, deltaPercent: number) => void
  setSize: (prevId: string, nextId: string, size: number) => void
  groupRef: React.RefObject<HTMLDivElement | null>
}

const GroupContext = React.createContext<GroupCtx | null>(null)
const useGroup = () => {
  const ctx = React.useContext(GroupContext)
  if (!ctx) throw new Error("Resizable parts must be inside <ResizablePanelGroup>.")
  return ctx
}

export interface ResizablePanelGroupProps extends React.ComponentProps<"div"> {
  /** "horizontal" puts panels side by side; "vertical" stacks them. Default "horizontal". */
  direction?: "horizontal" | "vertical"
  /** Called with panel sizes (percent, DOM order) after every change. Persist them and feed back via \`defaultSize\`. */
  onLayout?: (sizes: number[]) => void
}

/**
 * Split panes the user can resize by dragging or with the keyboard. Children alternate ResizablePanel and ResizableHandle.
 * Sizes are percentages; each panel takes \`defaultSize\`, \`minSize\`, \`maxSize\`. Give the group a height.
 */
export function ResizablePanelGroup({ direction = "horizontal", onLayout, className, children, ...props }: ResizablePanelGroupProps) {
  const groupRef = React.useRef<HTMLDivElement>(null)
  const configs = React.useRef(new Map<string, PanelConfig>())
  const [sizes, setSizes] = React.useState<Record<string, number>>({})
  const [version, setVersion] = React.useState(0)

  const order = React.useCallback(() => {
    const el = groupRef.current
    if (!el) return [...configs.current.keys()]
    return Array.from(el.children)
      .map((c) => (c as HTMLElement).dataset.panelId)
      .filter((id): id is string => !!id && configs.current.has(id))
  }, [])

  const register = React.useCallback((id: string, cfg: PanelConfig) => {
    configs.current.set(id, cfg)
    setVersion((v) => v + 1)
  }, [])
  const unregister = React.useCallback((id: string) => {
    configs.current.delete(id)
    setSizes(({ [id]: _gone, ...rest }) => rest)
    setVersion((v) => v + 1)
  }, [])

  // Assign sizes to newly registered panels and normalise the total to 100.
  React.useLayoutEffect(() => {
    setSizes((prev) => {
      const ids = order()
      const missing = ids.filter((id) => prev[id] == null)
      if (!missing.length) return prev
      const next: Record<string, number> = {}
      let used = 0
      for (const id of ids) {
        const v = prev[id] ?? configs.current.get(id)?.defaultSize
        if (v != null) {
          next[id] = v
          used += v
        }
      }
      const unsized = ids.filter((id) => next[id] == null)
      const share = unsized.length ? Math.max(0, 100 - used) / unsized.length : 0
      for (const id of unsized) next[id] = share
      const total = ids.reduce((s, id) => s + next[id]!, 0) || 1
      for (const id of ids) next[id] = (next[id]! / total) * 100
      return next
    })
  }, [version, order])

  const onLayoutRef = React.useRef(onLayout)
  onLayoutRef.current = onLayout
  React.useEffect(() => {
    const ids = order()
    if (ids.length && ids.every((id) => sizes[id] != null)) onLayoutRef.current?.(ids.map((id) => Math.round(sizes[id]! * 100) / 100))
  }, [sizes, order])

  /** Move the boundary between two adjacent panels, clamped by both panels' min/max. */
  const applySize = React.useCallback((prevId: string, nextId: string, fn: (a: number) => number) => {
    setSizes((prev) => {
      const a = prev[prevId]
      const b = prev[nextId]
      if (a == null || b == null) return prev
      const ca = configs.current.get(prevId)!
      const cb = configs.current.get(nextId)!
      const total = a + b
      const lo = Math.max(ca.minSize, total - cb.maxSize)
      const hi = Math.min(ca.maxSize, total - cb.minSize)
      const na = Math.min(hi, Math.max(lo, fn(a)))
      if (na === a) return prev
      return { ...prev, [prevId]: na, [nextId]: total - na }
    })
  }, [])
  const setSize = React.useCallback((p: string, n: string, target: number) => applySize(p, n, () => target), [applySize])
  const resize = React.useCallback((p: string, n: string, delta: number) => applySize(p, n, (a) => a + delta), [applySize])

  const ctx = React.useMemo<GroupCtx>(
    () => ({ direction, sizes, register, unregister, config: (id) => configs.current.get(id), resize, setSize, groupRef }),
    [direction, sizes, register, unregister, resize, setSize],
  )

  return (
    <GroupContext.Provider value={ctx}>
      <div
        ref={groupRef}
        data-slot="resizable-group"
        data-direction={direction}
        className={cn("flex size-full overflow-hidden", direction === "vertical" ? "flex-col" : "flex-row", className)}
        {...props}
      >
        {children}
      </div>
    </GroupContext.Provider>
  )
}

export interface ResizablePanelProps extends React.ComponentProps<"div"> {
  /** Initial size in percent of the group. Panels without one share the remaining space. */
  defaultSize?: number
  /** Minimum size in percent. Default 10. */
  minSize?: number
  /** Maximum size in percent. Default 90. */
  maxSize?: number
}

/** One pane of a ResizablePanelGroup. Content scrolls inside if it overflows. */
export function ResizablePanel({ defaultSize, minSize = 10, maxSize = 90, id: idProp, className, style, ...props }: ResizablePanelProps) {
  const { register, unregister, sizes } = useGroup()
  const autoId = React.useId()
  const id = idProp ?? autoId
  React.useLayoutEffect(() => {
    register(id, { defaultSize, minSize, maxSize })
    return () => unregister(id)
  }, [id, defaultSize, minSize, maxSize, register, unregister])
  const size = sizes[id] ?? defaultSize ?? 50
  return (
    <div
      id={id}
      data-panel-id={id}
      data-slot="resizable-panel"
      className={cn("relative min-h-0 min-w-0 overflow-auto", className)}
      style={{ flex: \`\${size} 1 0px\`, ...style }}
      {...props}
    />
  )
}

export interface ResizableHandleProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Show a visible grip in the middle of the handle. */
  withHandle?: boolean
  /** Accessible name. Default "Resize". */
  "aria-label"?: string
  /** Keyboard step in percent. Default 5 (Shift: 10). */
  step?: number
}

/**
 * The draggable divider between two panels: an accessible separator (focusable, aria-valuenow) that resizes with
 * pointer drag, arrow keys (Shift for bigger steps), Home/End and double-click to reset to an even split.
 */
export function ResizableHandle({ withHandle, step = 5, className, "aria-label": ariaLabel = "Resize", ...props }: ResizableHandleProps) {
  const { direction, sizes, config, resize, setSize, groupRef } = useGroup()
  const ref = React.useRef<HTMLDivElement>(null)
  const [pair, setPair] = React.useState<[string, string] | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const horizontal = direction === "horizontal"

  React.useLayoutEffect(() => {
    const el = ref.current
    const prev = el?.previousElementSibling as HTMLElement | null
    const next = el?.nextElementSibling as HTMLElement | null
    if (prev?.dataset.panelId && next?.dataset.panelId) setPair([prev.dataset.panelId, next.dataset.panelId])
  }, [])

  const groupPx = () => {
    const r = groupRef.current?.getBoundingClientRect()
    return (horizontal ? r?.width : r?.height) || 1
  }

  const { moveProps } = useMove({
    onMoveStart: (e) => {
      if (e.pointerType !== "keyboard") setDragging(true)
    },
    onMove: (e) => {
      if (!pair) return
      const d = horizontal ? e.deltaX : e.deltaY
      if (!d) return
      const pct = e.pointerType === "keyboard" ? Math.sign(d) * (e.shiftKey ? step * 2 : step) : (d / groupPx()) * 100
      resize(pair[0], pair[1], pct)
    },
    onMoveEnd: () => setDragging(false),
  })
  const { focusProps, isFocusVisible } = useFocusRing()

  const prevSize = pair ? sizes[pair[0]] : undefined
  const prevCfg = pair ? config(pair[0]) : undefined

  return (
    <div
      ref={ref}
      role="separator"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-controls={pair?.[0]}
      aria-valuenow={prevSize != null ? Math.round(prevSize) : undefined}
      aria-valuemin={prevCfg?.minSize}
      aria-valuemax={prevCfg?.maxSize}
      data-slot="resizable-handle"
      data-dragging={dragging || undefined}
      data-focus-visible={isFocusVisible || undefined}
      {...mergeProps(moveProps, focusProps, props, {
        onKeyDown: (e: React.KeyboardEvent) => {
          if (!pair || !prevCfg) return
          if (e.key === "Home") {
            e.preventDefault()
            setSize(pair[0], pair[1], prevCfg.minSize)
          } else if (e.key === "End") {
            e.preventDefault()
            setSize(pair[0], pair[1], prevCfg.maxSize)
          }
        },
        onDoubleClick: () => {
          if (!pair) return
          const a = sizes[pair[0]] ?? 0
          const b = sizes[pair[1]] ?? 0
          setSize(pair[0], pair[1], (a + b) / 2)
        },
      })}
      className={cn(
        "group relative flex shrink-0 touch-none select-none items-center justify-center bg-border outline-none",
        horizontal ? "w-px cursor-col-resize" : "h-px cursor-row-resize",
        // A wider invisible hit area.
        "after:absolute after:content-['']",
        horizontal ? "after:inset-y-0 after:-left-1.5 after:-right-1.5" : "after:inset-x-0 after:-top-1.5 after:-bottom-1.5",
        "transition-colors duration-150 hover:bg-primary/60 data-[dragging]:bg-primary data-[focus-visible]:bg-primary",
        "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
        className,
      )}
    >
      {withHandle ? (
        <span
          aria-hidden
          className={cn(
            "z-10 flex items-center justify-center rounded-sm border bg-background text-muted-foreground shadow-xs transition-colors group-hover:border-primary/50 group-hover:text-foreground group-data-[dragging]:border-primary",
            horizontal ? "h-6 w-3.5" : "h-3.5 w-6 [&_svg]:rotate-90",
          )}
        >
          <GripVertical className="size-3" />
        </span>
      ) : null}
    </div>
  )
}
`;export{e as default};