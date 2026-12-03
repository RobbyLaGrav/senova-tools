var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Meter as AriaMeter } from "react-aria-components"
import { AlertTriangle } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/** One quota line. */
export interface UsageItem {
  label: string
  used: number
  limit: number
  /** Unit after the numbers, e.g. "API calls", "GB". */
  unit?: string
  /** Custom number formatter, e.g. bytes. */
  format?: (n: number) => string
  /** Optional leading icon. */
  icon?: React.ReactNode
}

export interface UsageMeterProps extends Omit<React.ComponentProps<"div">, "title"> {
  items: UsageItem[]
  title?: React.ReactNode
  /** e.g. "Resets Dec 1" or "Billing period Nov 1 – Nov 30". */
  period?: React.ReactNode
  /** Header action, e.g. an Upgrade button. */
  action?: React.ReactNode
  /** Percentage where bars turn amber. Default 80. */
  warnAt?: number
  /** Percentage where bars turn red. Default 95. */
  criticalAt?: number
  /** Render without the card surface. */
  bare?: boolean
}

/**
 * Plan usage card: one bar per quota with "8,240 / 10,000 API calls", turning amber near the limit and red at it.
 * Each bar is an accessible Meter. Put an Upgrade button in \`action\`.
 */
export function UsageMeter({ items, title = "Usage", period, action, warnAt = 80, criticalAt = 95, bare, className, ...props }: UsageMeterProps) {
  const nearLimit = items.filter((i) => (i.used / i.limit) * 100 >= warnAt)
  return (
    <div data-slot="usage-meter" className={cn(!bare && "rounded-xl border bg-card p-5 text-card-foreground shadow-xs", "flex flex-col gap-5", className)} {...props}>
      {title || action ? (
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            {title ? <h3 className="text-base font-semibold tracking-tight">{title}</h3> : null}
            {period ? <p className="text-sm text-muted-foreground">{period}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className="flex flex-col gap-4">
        {items.map((it) => {
          const pct = Math.min(100, (it.used / it.limit) * 100)
          const level = pct >= criticalAt ? "critical" : pct >= warnAt ? "warn" : "ok"
          const fmt = it.format ?? ((n: number) => n.toLocaleString())
          return (
            <AriaMeter key={it.label} value={Math.min(it.used, it.limit)} maxValue={it.limit} valueLabel={\`\${fmt(it.used)} of \${fmt(it.limit)}\${it.unit ? \` \${it.unit}\` : ""}\`} aria-label={it.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">
                  {it.icon}
                  {it.label}
                  {level !== "ok" ? <AlertTriangle aria-hidden className={cn("!size-3.5", level === "critical" ? "!text-destructive" : "!text-warning")} /> : null}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  <span className={cn("font-medium", level === "critical" ? "text-destructive" : level === "warn" ? "text-warning-foreground dark:text-warning" : "text-foreground")}>{fmt(it.used)}</span>
                  {" / "}
                  {fmt(it.limit)}
                  {it.unit ? \` \${it.unit}\` : ""}
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-[width] duration-700 ease-out-expo", level === "critical" ? "bg-destructive" : level === "warn" ? "bg-warning" : "bg-primary")}
                  style={{ width: \`\${pct}%\` }}
                />
              </div>
            </AriaMeter>
          )
        })}
      </div>
      {nearLimit.length ? (
        <p className="flex items-start gap-2 rounded-lg bg-warning/12 px-3 py-2 text-xs text-warning-foreground dark:text-warning">
          <AlertTriangle aria-hidden className="mt-px size-3.5 shrink-0" />
          {nearLimit.length === 1 ? \`You've used \${Math.round((nearLimit[0].used / nearLimit[0].limit) * 100)}% of your \${nearLimit[0].label.toLowerCase()}.\` : \`\${nearLimit.length} quotas are close to their limit.\`} Upgrade to avoid interruptions.
        </p>
      ) : null}
    </div>
  )
}
`;export{e as default};