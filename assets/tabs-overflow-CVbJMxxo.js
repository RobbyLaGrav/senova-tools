var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Tabs as AriaTabs, TabList as AriaTabList, Tab as AriaTab, TabPanel as AriaTabPanel, type Key } from "react-aria-components"
import { tabVariants } from "@/components/ui/tabs"
import { MenuTrigger, MenuPopover, Menu, MenuItem } from "@/components/ui/menu"
import { ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface OverflowTab {
  id: string
  label: string
  /** Leading icon element. */
  icon?: React.ReactNode
  /** Trailing count badge, e.g. open tasks. */
  count?: number
  isDisabled?: boolean
}

export type TabsOverflowVariant = "underline" | "pills"

export interface TabsOverflowProps {
  /** Every tab, in order. Tabs that don't fit move into the More menu from the end. */
  items: OverflowTab[]
  variant?: TabsOverflowVariant
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  /** Label of the overflow menu trigger. Default "More". */
  moreLabel?: string
  /** Accessible name for the tab list. */
  "aria-label"?: string
  /** Renders the panel for the selected tab. Omit to render panels yourself from \`selectedKey\`. */
  children?: (item: OverflowTab) => React.ReactNode
  className?: string
  /** Extra classes for the tab row (the measured box). */
  listClassName?: string
}

const GAP = 4

/** Which tabs fit in \`width\`: everything if it all fits, else the selected tab plus as many others (in order) as fit beside More. */
function fitTabs(items: OverflowTab[], widths: number[], moreWidth: number, width: number, selected: string | undefined) {
  const total = widths.reduce((s, w) => s + w, 0) + GAP * Math.max(0, widths.length - 1)
  if (total <= width + 0.5) return new Set(items.map((i) => i.id))
  let budget = width - moreWidth - GAP
  const visible = new Set<string>()
  const si = items.findIndex((i) => i.id === selected)
  if (si >= 0) {
    visible.add(items[si]!.id)
    budget -= widths[si]! + GAP
  }
  for (let i = 0; i < items.length; i++) {
    if (i === si) continue
    if (widths[i]! + GAP > budget) break
    visible.add(items[i]!.id)
    budget -= widths[i]! + GAP
  }
  return visible
}

function CountPill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground", className)}>
      {children}
    </span>
  )
}

/**
 * Tabs that measure themselves and move the ones that don't fit into a "More" menu at the end, always keeping the
 * selected tab visible. Reacts to container resizes; arrow keys move between the visible tabs. Pass \`items\` and a
 * \`children(item)\` render function for the panel.
 */
export function TabsOverflow({
  items,
  variant = "underline",
  selectedKey: selectedProp,
  defaultSelectedKey,
  onSelectionChange,
  moreLabel = "More",
  "aria-label": ariaLabel = "Sections",
  children,
  className,
  listClassName,
}: TabsOverflowProps) {
  const [own, setOwn] = React.useState(defaultSelectedKey ?? items[0]?.id ?? "")
  const selected = selectedProp ?? own
  const setSelected = (k: string) => {
    if (selectedProp === undefined) setOwn(k)
    onSelectionChange?.(k)
  }
  const rowRef = React.useRef<HTMLDivElement>(null)
  const measureRef = React.useRef<HTMLDivElement>(null)
  const [m, setM] = React.useState<{ widths: number[]; more: number; width: number } | null>(null)

  React.useLayoutEffect(() => {
    const row = rowRef.current
    const ruler = measureRef.current
    if (!row || !ruler) return
    const measure = () => {
      const kids = Array.from(ruler.children) as HTMLElement[]
      const width = row.clientWidth
      // getBoundingClientRect is in screen pixels, clientWidth in layout pixels: undo any CSS scale on an ancestor
      // (a zoomed preview, a scaled card) so the tab widths and the row width are compared in the same unit.
      const rect = row.getBoundingClientRect().width
      const scale = width > 0 && rect > 0 ? rect / width : 1
      const widths = kids.slice(0, -1).map((k) => k.getBoundingClientRect().width / scale)
      const more = (kids[kids.length - 1]?.getBoundingClientRect().width ?? 0) / scale
      setM((prev) =>
        prev && prev.width === width && prev.more === more && prev.widths.length === widths.length && prev.widths.every((w, i) => w === widths[i]) ? prev : { widths, more, width },
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(row)
    ro.observe(ruler)
    return () => ro.disconnect()
  }, [items, variant])

  const visible = React.useMemo(
    () => (m && m.widths.length === items.length ? fitTabs(items, m.widths, m.more, m.width, selected) : new Set(items.map((i) => i.id))),
    [m, items, selected],
  )
  const shown = items.filter((i) => visible.has(i.id))
  const hidden = items.filter((i) => !visible.has(i.id))
  const current = items.find((i) => i.id === selected)
  const tabClass = tabVariants({ variant })

  // One sliding indicator for the row, placed from the measured widths. Tabs mount and unmount as the width changes,
  // so a per-tab indicator would have nothing to slide from.
  let bar: { left: number; width: number } | null = null
  if (m && m.widths.length === items.length) {
    let left = 0
    for (const t of shown) {
      const w = m.widths[items.indexOf(t)]!
      if (t.id === selected) {
        bar = { left, width: w }
        break
      }
      left += w + GAP
    }
  }
  const placed = React.useRef(false)
  const animate = placed.current
  React.useEffect(() => {
    if (bar) placed.current = true
  })

  return (
    <AriaTabs selectedKey={selected} onSelectionChange={(k: Key) => setSelected(String(k))} className={cn("flex min-w-0 flex-col gap-4", className)}>
      <div className={cn("relative min-w-0", variant === "underline" && "shadow-[inset_0_-1px_0_var(--color-border)]")}>
        {/* Invisible ruler: every tab at its natural width, plus the More trigger. */}
        <div aria-hidden className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden" inert>
          <div ref={measureRef} className="flex w-max gap-1">
            {items.map((t) => (
              <span key={t.id} className={tabClass}>
                <span className="relative flex items-center gap-2">
                  {t.icon}
                  {t.label}
                  {t.count != null ? <CountPill>{t.count}</CountPill> : null}
                </span>
              </span>
            ))}
            <span className={tabClass}>
              <span className="relative flex items-center gap-1.5">
                {moreLabel}
                <CountPill>{items.length}</CountPill>
                <ChevronDown />
              </span>
            </span>
          </div>
        </div>
        <div ref={rowRef} className={cn("relative flex min-w-0 items-center gap-1", listClassName)}>
          {bar ? (
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute",
                variant === "underline" ? "bottom-0 h-0.5 rounded-full bg-primary" : "top-1/2 h-8 -translate-y-1/2 rounded-full bg-primary/10 ring-1 ring-primary/15",
                animate && "transition-[left,width] duration-300 ease-out-expo",
              )}
              style={variant === "underline" ? { left: bar.left + 8, width: Math.max(0, bar.width - 16) } : { left: bar.left, width: bar.width }}
            />
          ) : null}
          <AriaTabList aria-label={ariaLabel} className="relative flex min-w-0 items-center gap-1 outline-none">
            {shown.map((t) => (
              <AriaTab key={t.id} id={t.id} data-tab-id={t.id} isDisabled={t.isDisabled} className={cn(tabClass, "data-[focus-visible]:ring-inset")}>
                <span aria-hidden className={cn("absolute inset-0 rounded-[inherit] transition-colors group-data-[hovered]:bg-accent/70 group-data-[selected]:bg-transparent!", variant === "underline" && "inset-y-1.5")} />
                <span className={cn("relative z-10 flex items-center gap-2", variant === "pills" && "group-data-[selected]:text-primary")}>
                  {t.icon}
                  {t.label}
                  {t.count != null ? <CountPill className="transition-colors group-data-[selected]:bg-primary/12 group-data-[selected]:text-primary">{t.count}</CountPill> : null}
                </span>
              </AriaTab>
            ))}
          </AriaTabList>
          {hidden.length ? (
            <MenuTrigger>
              <AriaButton aria-label={\`\${moreLabel}, \${hidden.length} more tabs\`} className={cn(tabClass, "data-[pressed]:text-foreground data-[open]:text-foreground", variant === "pills" && "data-[hovered]:bg-accent/70 data-[open]:bg-accent/70")}>
                {variant === "underline" ? <span aria-hidden className="absolute inset-x-0 inset-y-1.5 rounded-md transition-colors group-data-[hovered]:bg-accent/70 group-data-[open]:bg-accent/70" /> : null}
                <span className="relative z-10 flex items-center gap-1.5">
                  {moreLabel}
                  <CountPill>{hidden.length}</CountPill>
                  <ChevronDown className="transition-transform duration-200 group-data-[open]:rotate-180" />
                </span>
              </AriaButton>
              <MenuPopover placement="bottom end" className="min-w-48">
                <Menu aria-label={\`\${moreLabel} tabs\`} onAction={(k) => setSelected(String(k))}>
                  {hidden.map((t) => (
                    <MenuItem key={t.id} id={t.id} textValue={t.label} icon={t.icon} isDisabled={t.isDisabled}>
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate">{t.label}</span>
                        {t.count != null ? <CountPill>{t.count}</CountPill> : null}
                      </span>
                    </MenuItem>
                  ))}
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          ) : null}
        </div>
      </div>
      {children && current ? (
        <AriaTabPanel id={current.id} key={current.id} className="min-w-0 rounded-lg outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[entering]:animate-fade-in">
          {children(current)}
        </AriaTabPanel>
      ) : null}
    </AriaTabs>
  )
}
`;export{e as default};