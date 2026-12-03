var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Toolbar, Button as AriaButton, Link as AriaLink, Tooltip, TooltipTrigger, type PressEvent } from "react-aria-components"
import { cn } from "@/lib/utils"

interface DockCtx {
  mouseX: number | null
  size: number
  magnification: number
  distance: number
}
const DockContext = React.createContext<DockCtx>({ mouseX: null, size: 44, magnification: 72, distance: 140 })

export interface DockProps extends Omit<React.ComponentProps<"div">, "onMouseMove" | "onMouseLeave"> {
  /** Resting icon size in px. Default 44. */
  size?: number
  /** Size of the icon directly under the pointer. Default 72. Set equal to \`size\` to disable magnification. */
  magnification?: number
  /** Pointer distance (px) over which neighbours grow. Default 140. */
  distance?: number
  "aria-label"?: string
}

/**
 * A macOS-style dock: icons magnify smoothly near the pointer, show tooltips, and mark running/active apps with a dot.
 * One Tab stop with arrow-key navigation (React Aria Toolbar). Magnification is skipped for keyboard, touch and reduced motion.
 */
export function Dock({ size = 44, magnification = 72, distance = 140, className, children, "aria-label": ariaLabel = "Dock", ...props }: DockProps) {
  const [mouseX, setMouseX] = React.useState<number | null>(null)
  const reduce = React.useRef(false)
  React.useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])
  const value = React.useMemo(() => ({ mouseX, size, magnification, distance }), [mouseX, size, magnification, distance])
  return (
    <DockContext.Provider value={value}>
      <div
        className={cn("flex items-end justify-center", className)}
        style={{ height: magnification + 16 }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" && !reduce.current) setMouseX(e.clientX)
        }}
        onPointerLeave={() => setMouseX(null)}
        {...props}
      >
        <Toolbar
          aria-label={ariaLabel}
          className="flex items-end gap-2 rounded-2xl border border-white/10 bg-background/60 px-2 pb-2 pt-2 shadow-xl ring-1 ring-black/5 backdrop-blur-xl dark:bg-card/60"
        >
          {children}
        </Toolbar>
      </div>
    </DockContext.Provider>
  )
}

export interface DockItemProps {
  /** Tooltip and accessible name. */
  label: string
  /** Icon content; it scales with the tile. */
  children: React.ReactNode
  href?: string
  onPress?: (e: PressEvent) => void
  /** Show the "running" dot under the icon. */
  isActive?: boolean
  /** Count badge on the icon. */
  badge?: number
  className?: string
}

/** One icon in a Dock. Give it an icon tile as children (e.g. a gradient square with a lucide icon). */
export function DockItem({ label, children, href, onPress, isActive, badge, className }: DockItemProps) {
  const { mouseX, size, magnification, distance } = React.useContext(DockContext)
  const ref = React.useRef<HTMLDivElement>(null)
  const [center, setCenter] = React.useState<number | null>(null)

  // Measure the resting centre when the pointer enters, so growth doesn't feed back into the measurement.
  React.useLayoutEffect(() => {
    if (mouseX == null) {
      setCenter(null)
      return
    }
    if (center == null && ref.current) {
      const r = ref.current.getBoundingClientRect()
      setCenter(r.left + r.width / 2)
    }
  }, [mouseX, center])

  let s = size
  if (mouseX != null && center != null) {
    const d = Math.abs(mouseX - center)
    const t = Math.max(0, 1 - d / distance)
    s = size + (magnification - size) * (1 - Math.cos(t * Math.PI)) / 2
  }

  const cls = cn(
    "relative flex size-full items-center justify-center overflow-hidden rounded-[22%] outline-none transition-[scale] duration-150",
    "data-[pressed]:scale-90 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-background",
    "[&_svg]:size-[50%]",
    className,
  )
  return (
    <div ref={ref} className="relative flex flex-col items-center" style={{ width: s, height: s, transition: mouseX == null ? "width 250ms cubic-bezier(0.16,1,0.3,1), height 250ms cubic-bezier(0.16,1,0.3,1)" : "width 80ms linear, height 80ms linear" }}>
      <TooltipTrigger delay={0} closeDelay={0}>
        {href ? (
          <AriaLink href={href} aria-label={label} onPress={onPress} className={cls}>{children}</AriaLink>
        ) : (
          <AriaButton aria-label={label} onPress={onPress} className={cls}>{children}</AriaButton>
        )}
        <Tooltip placement="top" offset={10} className="rounded-md border bg-popover px-2.5 py-1 text-xs font-medium text-popover-foreground shadow-md data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
          {label}
        </Tooltip>
      </TooltipTrigger>
      {badge ? (
        <span className="pointer-events-none absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-semibold tabular-nums text-destructive-foreground shadow-sm">
          {badge}
        </span>
      ) : null}
      {isActive ? <span aria-hidden className="absolute -bottom-1.5 size-1 rounded-full bg-foreground/70" /> : null}
    </div>
  )
}

/** A thin vertical divider between groups of dock items. */
export function DockSeparator({ className }: { className?: string }) {
  const { size } = React.useContext(DockContext)
  return <div role="separator" aria-orientation="vertical" className={cn("mx-1 w-px self-stretch bg-border", className)} style={{ minHeight: size }} />
}
`;export{e as default};