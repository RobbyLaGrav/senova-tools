var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Meter as AriaMeter, composeRenderProps, type MeterProps as AriaMeterProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"

export type MeterTone = "primary" | "success" | "warning" | "destructive" | "info"

/** A colour band: applies while the percentage is at or above \`from\`. */
export interface MeterThreshold {
  from: number
  tone: MeterTone
}

const fill: Record<MeterTone, string> = { primary: "bg-primary", success: "bg-success", warning: "bg-warning", destructive: "bg-destructive", info: "bg-info" }
const text: Record<MeterTone, string> = { primary: "text-primary", success: "text-success", warning: "text-warning-foreground dark:text-warning", destructive: "text-destructive", info: "text-info" }

/** Default bands: green until 70%, amber until 90%, then red. */
export const defaultMeterThresholds: MeterThreshold[] = [
  { from: 0, tone: "success" },
  { from: 70, tone: "warning" },
  { from: 90, tone: "destructive" },
]

/** Pick the tone for a percentage from a threshold list. */
export function toneForPercent(pct: number, thresholds: MeterThreshold[] = defaultMeterThresholds): MeterTone {
  let t: MeterTone = thresholds[0]?.tone ?? "primary"
  for (const th of [...thresholds].sort((a, b) => a.from - b.from)) if (pct >= th.from) t = th.tone
  return t
}

export interface MeterProps extends AriaMeterProps {
  label?: React.ReactNode
  /** Show the value text. Default true. */
  showValue?: boolean
  /** Colour bands by percentage. Pass [] or \`tone\` for a single colour. */
  thresholds?: MeterThreshold[]
  /** Fixed colour; overrides thresholds. */
  tone?: MeterTone
  /** Split the bar into N segments (battery / signal style). */
  segments?: number
  size?: "sm" | "md" | "lg"
  description?: React.ReactNode
  /** Draw tick marks at each threshold. */
  showThresholds?: boolean
}

const heights = { sm: "h-1.5", md: "h-2", lg: "h-3" }

/**
 * A static measurement within a known range (React Aria Meter), coloured by thresholds: storage, quota, password strength, health.
 * Use Progress for task completion instead.
 */
export function Meter({ label, showValue = true, thresholds = defaultMeterThresholds, tone, segments, size = "md", description, showThresholds, className, ...props }: MeterProps) {
  return (
    <AriaMeter {...props} className={composeRenderProps(className, (c) => cn("flex w-full flex-col gap-2", c))}>
      {({ percentage, valueText }) => {
        const t = tone ?? toneForPercent(percentage, thresholds)
        return (
          <>
            {label || showValue ? (
              <div className="flex items-baseline justify-between gap-3">
                {label ? <Label>{label}</Label> : <span />}
                {showValue ? <span className={cn("shrink-0 whitespace-nowrap text-sm font-medium tabular-nums", text[t])}>{valueText}</span> : null}
              </div>
            ) : null}
            {segments ? (
              <div className={cn("flex w-full gap-1", heights[size])}>
                {Array.from({ length: segments }, (_, i) => {
                  const on = percentage >= ((i + 1) / segments) * 100 - 100 / segments / 2
                  return <span key={i} className={cn("h-full flex-1 rounded-full transition-colors duration-300", on ? fill[t] : "bg-muted")} />
                })}
              </div>
            ) : (
              <div className={cn("relative w-full overflow-hidden rounded-full bg-muted", heights[size])}>
                <div className={cn("h-full rounded-full transition-[width,background-color] duration-500 ease-out-expo", fill[t])} style={{ width: \`\${percentage}%\` }} />
                {showThresholds
                  ? thresholds.filter((th) => th.from > 0 && th.from < 100).map((th) => (
                      <span key={th.from} aria-hidden className="absolute inset-y-0 w-0.5 bg-background" style={{ left: \`\${th.from}%\` }} />
                    ))
                  : null}
              </div>
            )}
            {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
          </>
        )
      }}
    </AriaMeter>
  )
}
`;export{e as default};