var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Tabs as AriaTabs,
  TabList as AriaTabList,
  Tab as AriaTab,
  TabPanel as AriaTabPanel,
  SelectionIndicator,
  composeRenderProps,
  type TabsProps as AriaTabsProps,
  type TabListProps as AriaTabListProps,
  type TabProps as AriaTabProps,
  type TabPanelProps as AriaTabPanelProps,
} from "react-aria-components"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

export type TabsVariant = "underline" | "pills" | "segment" | "vertical"

const TabsVariantContext = React.createContext<TabsVariant>("underline")

export interface TabsProps extends AriaTabsProps {
  /** underline: classic page tabs. pills: soft filled chips. segment: iOS-style segmented control. vertical: side navigation for settings. */
  variant?: TabsVariant
}

/**
 * Accessible tabs (React Aria) with an animated sliding indicator. Compose TabList > Tab and TabPanel with matching ids.
 * Arrow keys move between tabs; \`selectedKey\`/\`onSelectionChange\` control it.
 */
export function Tabs({ variant = "underline", className, orientation, ...props }: TabsProps) {
  const vertical = variant === "vertical"
  return (
    <TabsVariantContext.Provider value={variant}>
      <AriaTabs
        {...props}
        orientation={orientation ?? (vertical ? "vertical" : "horizontal")}
        className={composeRenderProps(className, (c) => cn("flex gap-4", vertical ? "flex-row" : "flex-col", c))}
      />
    </TabsVariantContext.Provider>
  )
}

export const tabListVariants = cva("relative flex outline-none", {
  variants: {
    variant: {
      underline: "items-center gap-1 shadow-[inset_0_-1px_0_var(--color-border)]",
      pills: "items-center gap-1",
      segment: "w-fit items-center rounded-lg bg-muted p-0.5",
      vertical: "w-48 shrink-0 flex-col gap-0.5 shadow-[inset_1px_0_0_var(--color-border)]",
    },
  },
  defaultVariants: { variant: "underline" },
})

/** Edge fades for a horizontal tab row that scrolls, so cut-off tabs read as "more this way" instead of clipped. */
const fadeMasks = {
  both: "[mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]",
  end: "[mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]",
  start: "[mask-image:linear-gradient(to_right,transparent,black_2rem)]",
}

function useScrollEdges(enabled: boolean) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [edge, setEdge] = React.useState<keyof typeof fadeMasks | null>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled) { setEdge(null); return }
    const measure = () => {
      const x = Math.abs(el.scrollLeft)
      const start = x > 1
      const end = x < el.scrollWidth - el.clientWidth - 1
      setEdge(start && end ? "both" : end ? "end" : start ? "start" : null)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    el.addEventListener("scroll", measure, { passive: true })
    return () => { ro.disconnect(); el.removeEventListener("scroll", measure) }
  }, [enabled])
  return [ref, edge] as const
}

/** The row (or column) of tabs. Requires an aria-label when there is no visible heading. A row that doesn't fit scrolls and fades at the cut edge. */
export function TabList<T extends object>({ className, ref, ...props }: AriaTabListProps<T> & { ref?: React.Ref<HTMLDivElement> }) {
  const variant = React.useContext(TabsVariantContext)
  const [scrollRef, edge] = useScrollEdges(variant !== "vertical")
  const setRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el
      if (typeof ref === "function") ref(el)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = el
    },
    [ref, scrollRef],
  )
  return (
    <AriaTabList
      {...props}
      ref={setRef}
      className={composeRenderProps(className, (c) => cn(tabListVariants({ variant }), "overflow-x-auto [scrollbar-width:none]", edge && fadeMasks[edge], c))}
    />
  )
}

export const tabVariants = cva(
  [
    "group relative flex cursor-default select-none items-center gap-2 whitespace-nowrap text-sm font-medium outline-none transition-colors duration-150",
    "text-muted-foreground data-[hovered]:text-foreground data-[selected]:text-foreground",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        underline: "h-10 rounded-md px-3",
        pills: "h-8 rounded-full px-3.5",
        segment: "h-7 flex-1 justify-center rounded-md px-3",
        vertical: "h-8 rounded-r-md px-3",
      },
    },
    defaultVariants: { variant: "underline" },
  },
)

const indicator: Record<TabsVariant, string> = {
  underline: "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary",
  pills: "absolute inset-0 -z-0 rounded-full bg-primary/10 ring-1 ring-primary/15",
  segment: "absolute inset-0 rounded-md bg-background shadow-sm ring-1 ring-black/5 dark:bg-accent dark:ring-white/10",
  vertical: "absolute inset-y-1 left-0 w-0.5 rounded-full bg-primary",
}

export interface TabProps extends Omit<AriaTabProps, "children"> {
  children?: React.ReactNode
  /** Leading icon element. */
  icon?: React.ReactNode
  /** Trailing count, e.g. unread items. */
  count?: React.ReactNode
}

/** A single tab. \`id\` must match its TabPanel. Accepts \`icon\` and \`count\`; pass \`href\` to make it a navigation link. */
export function Tab({ className, children, icon, count, ...props }: TabProps) {
  const variant = React.useContext(TabsVariantContext)
  return (
    <AriaTab {...props} className={composeRenderProps(className, (c) => cn(tabVariants({ variant }), c))}>
      <SelectionIndicator className={cn(indicator[variant], "transition-[translate,width,height] duration-300 ease-out-expo")} />
      {variant === "segment" ? null : (
        <span aria-hidden className={cn("absolute inset-0 rounded-[inherit] transition-colors group-data-[hovered]:bg-accent/70 group-data-[selected]:bg-transparent!", variant === "underline" && "inset-y-1.5")} />
      )}
      <span className={cn("relative z-10 flex items-center gap-2", variant === "pills" && "group-data-[selected]:text-primary")}>
        {icon}
        {children}
        {count != null ? (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground transition-colors group-data-[selected]:bg-primary/12 group-data-[selected]:text-primary">
            {count}
          </span>
        ) : null}
      </span>
    </AriaTab>
  )
}

/** The content for one tab. \`id\` matches its Tab. Focusable so keyboard users can reach content without its own controls. */
export function TabPanel({ className, ...props }: AriaTabPanelProps) {
  return (
    <AriaTabPanel
      {...props}
      className={composeRenderProps(className, (c) =>
        cn("min-w-0 flex-1 rounded-lg outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[entering]:animate-fade-in", c),
      )}
    />
  )
}
`;export{e as default};