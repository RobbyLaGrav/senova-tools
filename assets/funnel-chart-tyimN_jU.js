var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { ChartShell, ChartTooltip, bandScale, barPath, formatValue, useEnterAnimation, type ValueFormat } from "@/components/ui/chart"

export interface FunnelStage {
  name: string
  value: number
}

export interface FunnelChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Stages in order, largest first. */
  data: FunnelStage[]
  height?: number
  /** Bar colour. Default chart-1. */
  color?: string
  valueFormat?: ValueFormat
  /** Show drop-off % between stages. Default true. */
  showDropOff?: boolean
  animate?: boolean
  label?: string
}

function Bars({ children, animate }: { children: React.ReactNode; animate: boolean }) {
  const ref = useEnterAnimation<SVGGElement>([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 650 }, animate)
  return (
    <g ref={ref} className="origin-bottom [transform-box:fill-box]">
      {children}
    </g>
  )
}

/**
 * Conversion funnel: one column per stage with tapered connectors, stage conversion vs the first step and drop-off between steps.
 * Use for sequential pipelines (visit → signup → paid). Stages must be ordered and non-increasing to read correctly.
 */
export function FunnelChart({ data, height = 280, color = "var(--color-chart-1)", valueFormat = "compact", showDropOff = true, animate = true, label = "Conversion funnel", className, ...props }: FunnelChartProps) {
  const [active, setActive] = React.useState<number | null>(null)
  const first = data[0]?.value || 1
  const max = Math.max(1, ...data.map((d) => d.value))
  const pctOfFirst = (v: number) => (v / first) * 100
  const drop = (i: number) => (i > 0 && data[i - 1]!.value ? (1 - data[i]!.value / data[i - 1]!.value) * 100 : 0)
  const top = 58
  const bottom = 4
  const geo = (width: number) => {
    const band = bandScale(data.length, [0, width], 0.32, 0)
    const y = (v: number) => height - bottom - (v / max) * (height - top - bottom)
    return { band, y }
  }

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={\`\${label}. \${data.map((d, i) => \`\${d.name}: \${formatValue(d.value, valueFormat)} (\${formatValue(pctOfFirst(d.value), "percent")} of \${data[0]?.name}\${i > 0 ? \`, \${formatValue(drop(i), "percent")} drop-off\` : ""})\`).join("; ")}.\`}
      table={{
        caption: label,
        columns: ["Stage", "Count", "Of first stage", "Drop-off from previous"],
        rows: data.map((d, i) => [d.name, formatValue(d.value, valueFormat), formatValue(pctOfFirst(d.value), "percent"), i ? formatValue(drop(i), "percent") : "–"]),
      }}
      count={data.length}
      active={active}
      onActiveChange={setActive}
      indexAt={(px, _py, { width }) => geo(width).band.indexAt(px)}
      describe={(i) => \`\${data[i]!.name}: \${formatValue(data[i]!.value, valueFormat)}, \${formatValue(pctOfFirst(data[i]!.value), "percent")} of first stage\`}
      overlay={({ width }) => {
        const { band, y } = geo(width)
        return (
          <>
            {data.map((d, i) => (
              <div key={d.name} aria-hidden className="pointer-events-none absolute top-0 flex flex-col gap-0.5" style={{ left: band(i), width: band.bandwidth }}>
                <span className={cn("truncate text-xs transition-colors", active === i ? "text-foreground" : "text-muted-foreground")}>{d.name}</span>
                <span className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-lg font-semibold leading-tight tracking-tight tabular-nums text-foreground">{formatValue(d.value, valueFormat)}</span>
                  {i > 0 ? <span className="text-xs tabular-nums text-muted-foreground">{formatValue(pctOfFirst(d.value), "percent")}</span> : null}
                </span>
              </div>
            ))}
            {showDropOff
              ? data.slice(1).map((d, k) => {
                  const i = k + 1
                  const x0 = band(i - 1) + band.bandwidth
                  const x1 = band(i)
                  const cy = Math.max(top + 12, y(d.value) - 16)
                  return (
                    <span
                      key={d.name}
                      aria-hidden
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border bg-card px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums text-muted-foreground shadow-xs"
                      style={{ left: (x0 + x1) / 2, top: cy }}
                    >
                      −{formatValue(drop(i), "percent")}
                    </span>
                  )
                })
              : null}
            {active != null ? (
              <ChartTooltip
                x={band(active) + band.bandwidth / 2}
                y={y(data[active]!.value)}
                containerWidth={width}
                containerHeight={height}
                title={data[active]!.name}
                items={[
                  { label: "Count", value: formatValue(data[active]!.value, valueFormat), color, shape: "square" },
                  { label: \`Of \${data[0]?.name}\`, value: formatValue(pctOfFirst(data[active]!.value), "percent") },
                  ...(active > 0
                    ? [
                        { label: "From previous", value: formatValue(100 - drop(active), "percent") },
                        { label: "Lost", value: formatValue(data[active - 1]!.value - data[active]!.value, valueFormat) },
                      ]
                    : []),
                ]}
              />
            ) : null}
          </>
        )
      }}
    >
      {({ width }) => {
        const { band, y } = geo(width)
        const base = height - bottom
        return (
          <>
            <g aria-hidden>
              {data.slice(1).map((d, k) => {
                const i = k + 1
                const x0 = band(i - 1) + band.bandwidth
                const x1 = band(i)
                return (
                  <path
                    key={d.name}
                    d={\`M\${x0},\${y(data[i - 1]!.value)}L\${x1},\${y(d.value)}L\${x1},\${base}L\${x0},\${base}Z\`}
                    fill={color}
                    fillOpacity={0.1}
                    className="transition-[d] duration-500"
                  />
                )
              })}
              {data.map((d, i) => (
                <rect key={d.name} x={band(i)} y={top - 4} width={band.bandwidth} height={base - top + 4} rx={6} className={cn("fill-muted/60 transition-opacity", active === i ? "opacity-100" : "opacity-0")} />
              ))}
            </g>
            <Bars animate={animate}>
              {data.map((d, i) => (
                <path
                  key={d.name}
                  d={barPath(band(i), y(d.value), band.bandwidth, base - y(d.value), 6)}
                  fill={color}
                  fillOpacity={1 - i * (0.5 / Math.max(1, data.length - 1))}
                  className={cn("transition-opacity duration-200", active != null && active !== i && "opacity-60")}
                />
              ))}
            </Bars>
          </>
        )
      }}
    </ChartShell>
  )
}
`;export{e as default};