var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink } from "react-aria-components"
import { cn } from "@/lib/utils"
import { formatValue, prefersReducedMotion, type ValueFormat } from "@/components/ui/chart"

export interface BarListItem {
  name: string
  value: number
  /** Makes the label a link. */
  href?: string
  /** Leading icon or favicon. */
  icon?: React.ReactNode
  /** Override the bar colour. */
  color?: string
  /** Secondary value shown before the main value (e.g. share). */
  meta?: React.ReactNode
}

export interface BarListProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  data: BarListItem[]
  valueFormat?: ValueFormat
  /** "descending" (default), "ascending" or "none" (keep input order). */
  sortOrder?: "descending" | "ascending" | "none"
  /** Bar colour (token var). Default chart-1 at low opacity. */
  color?: string
  /** Column headers, e.g. "Page" / "Visitors". */
  nameLabel?: string
  valueLabel?: string
  /** Show only the first n rows. */
  limit?: number
  /** Make each row a button. */
  onSelect?: (item: BarListItem) => void
  animate?: boolean
  "aria-label"?: string
}

/**
 * Ranked horizontal bars with labels inside and values on the right, like "Top pages" or "Referrers".
 * Labels are text (no truncation by colour); use \`onSelect\` for drill-down rows and \`href\` for links.
 */
export function BarList({
  data,
  valueFormat = "compact",
  sortOrder = "descending",
  color = "var(--color-chart-1)",
  nameLabel,
  valueLabel,
  limit,
  onSelect,
  animate = true,
  className,
  ...props
}: BarListProps) {
  const [ready, setReady] = React.useState(!animate)
  React.useEffect(() => {
    if (!animate || prefersReducedMotion()) return setReady(true)
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [animate])
  const rows = React.useMemo(() => {
    const r = [...data]
    if (sortOrder === "descending") r.sort((a, b) => b.value - a.value)
    if (sortOrder === "ascending") r.sort((a, b) => a.value - b.value)
    return limit ? r.slice(0, limit) : r
  }, [data, sortOrder, limit])
  const max = Math.max(1, ...rows.map((r) => r.value))

  return (
    <div {...props} className={cn("flex w-full flex-col", className)}>
      {nameLabel || valueLabel ? (
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{nameLabel}</span>
          <span>{valueLabel}</span>
        </div>
      ) : null}
      <ul className="flex flex-col gap-1.5" aria-label={props["aria-label"]}>
        {rows.map((item, i) => {
          const pct = (item.value / max) * 100
          const bar = (
            <>
              <span className="relative flex h-8 min-w-0 flex-1 items-center">
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 rounded-md transition-[width,opacity] duration-700 ease-out-expo group-data-[hovered]:opacity-80"
                  style={{ width: ready ? \`\${Math.max(pct, 1.5)}%\` : "0%", background: \`color-mix(in oklch, \${item.color ?? color} 18%, transparent)\`, transitionDelay: \`\${i * 40}ms\` }}
                />
                <span className="relative flex min-w-0 items-center gap-2 px-2.5 text-sm">
                  {item.icon ? <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4">{item.icon}</span> : null}
                  {item.href && !onSelect ? (
                    <AriaLink href={item.href} className="truncate rounded-sm outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                      {item.name}
                    </AriaLink>
                  ) : (
                    <span className="truncate">{item.name}</span>
                  )}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-3 pl-2 text-sm tabular-nums">
                {item.meta != null ? <span className="text-xs text-muted-foreground">{item.meta}</span> : null}
                <span className="min-w-12 text-right font-medium">{formatValue(item.value, valueFormat)}</span>
              </span>
            </>
          )
          return (
            <li key={item.name + i}>
              {onSelect ? (
                <AriaButton
                  onPress={() => onSelect(item)}
                  aria-label={\`\${item.name}: \${formatValue(item.value, valueFormat)}\`}
                  className="group flex w-full items-center rounded-md text-left outline-none transition-colors data-[hovered]:bg-muted/60 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  {bar}
                </AriaButton>
              ) : (
                <div className="group flex w-full items-center">{bar}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
`;export{e as default};