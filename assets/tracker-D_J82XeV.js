var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { useElementSize } from "@/components/ui/chart"

export type TrackerStatus = "operational" | "degraded" | "outage" | "maintenance" | "none"

export interface TrackerItem {
  status: TrackerStatus
  /** Tooltip title, usually the date ("Nov 12, 2026"). */
  label?: string
  /** Tooltip detail ("Elevated API latency for 14 min"). */
  detail?: string
  /** Override the bar colour (token var). */
  color?: string
}

export interface TrackerProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: TrackerItem[]
  /** Bar height in px. Default 32. */
  height?: number
  /** Status names for tooltips and the summary. */
  statusLabels?: Partial<Record<TrackerStatus, string>>
  "aria-label"?: string
}

const STATUS_COLOR: Record<TrackerStatus, string> = {
  operational: "var(--color-success)",
  degraded: "var(--color-warning)",
  outage: "var(--color-destructive)",
  maintenance: "var(--color-info)",
  none: "var(--color-muted)",
}

const STATUS_LABEL: Record<TrackerStatus, string> = {
  operational: "Operational",
  degraded: "Degraded performance",
  outage: "Outage",
  maintenance: "Maintenance",
  none: "No data",
}

/**
 * Status-page uptime strip: one small bar per period (usually 90 days) coloured by status, with tooltips and arrow-key inspection.
 * Status is never colour alone: tooltips and the accessible summary name it.
 */
export function Tracker({ data, height = 32, statusLabels, className, ...props }: TrackerProps) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const [active, setActive] = React.useState<number | null>(null)
  const labels = { ...STATUS_LABEL, ...statusLabels }
  const counts = data.reduce<Record<string, number>>((a, d) => ((a[d.status] = (a[d.status] ?? 0) + 1), a), {})
  const summary = \`\${props["aria-label"] ?? "Status history"}: \${data.length} periods. \${Object.entries(counts)
    .map(([s, n]) => \`\${labels[s as TrackerStatus]}: \${n}\`)
    .join(", ")}.\`
  const n = data.length
  const pitch = size.width / Math.max(1, n)
  const item = active != null ? data[active] : undefined

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null
    if (e.key === "ArrowRight") next = active == null ? n - 1 : Math.min(n - 1, active + 1)
    else if (e.key === "ArrowLeft") next = active == null ? n - 1 : Math.max(0, active - 1)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = n - 1
    else if (e.key === "Escape") return setActive(null)
    else return
    e.preventDefault()
    setActive(next)
  }

  return (
    <div {...props} className={cn("w-full min-w-0", className)}>
      <div
        ref={ref}
        role="group"
        tabIndex={0}
        aria-label={\`\${summary} Use arrow keys to inspect each period.\`}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const i = Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n)))
          if (i !== active) setActive(i)
        }}
        onPointerLeave={() => setActive(null)}
        className="relative flex w-full gap-px rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:gap-[2px]"
        style={{ height }}
      >
        {data.map((d, i) => (
          <span
            key={i}
            aria-hidden
            className={cn(
              "h-full min-w-0 flex-1 rounded-[3px] transition-[opacity,transform] duration-150 first:rounded-l-md last:rounded-r-md",
              active != null && active !== i && "opacity-55",
              active === i && "scale-y-110",
            )}
            style={{ background: d.color ?? STATUS_COLOR[d.status] }}
          />
        ))}
        {item && size.width ? (
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-full z-10 mb-2 w-max max-w-64 rounded-lg border bg-popover/95 px-3 py-2 text-xs text-popover-foreground shadow-lg backdrop-blur-sm"
            style={{
              left: Math.max(0, Math.min(size.width - 200, pitch * active! + pitch / 2 - 100)),
            }}
          >
            {item.label ? <div className="mb-1 font-medium text-foreground">{item.label}</div> : null}
            <div className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: item.color ?? STATUS_COLOR[item.status] }} />
              <span className="text-muted-foreground">{labels[item.status]}</span>
            </div>
            {item.detail ? <div className="mt-1.5 border-t pt-1.5 text-muted-foreground">{item.detail}</div> : null}
          </div>
        ) : null}
      </div>
      <div className="sr-only" aria-live="polite">
        {item ? \`\${item.label ?? \`Period \${active! + 1}\`}: \${labels[item.status]}\${item.detail ? \`. \${item.detail}\` : ""}\` : ""}
      </div>
    </div>
  )
}
`;export{e as default};