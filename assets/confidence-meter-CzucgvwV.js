var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger } from "react-aria-components"
import { useMeter } from "react-aria"
import { cva } from "class-variance-authority"
import { ChevronDown, Minus, Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Popover } from "@/components/ui/popover"

export type ConfidenceLevel = "low" | "medium" | "high"

export interface ConfidenceFactor {
  /** What the assistant saw, e.g. "Matches a QuickBooks payment record". */
  label: React.ReactNode
  /** Whether it raised or lowered confidence. */
  effect: "raises" | "lowers"
  /** Optional second line: the source or the number behind it. */
  detail?: React.ReactNode
}

const LEVELS: ConfidenceLevel[] = ["low", "medium", "high"]
const LEVEL_LABEL: Record<ConfidenceLevel, string> = { low: "Low", medium: "Medium", high: "High" }
const LEVEL_VALUE: Record<ConfidenceLevel, number> = { low: 1, medium: 2, high: 3 }

/** Maps a 0-1 score to a level: below 0.5 is low, below 0.8 medium, otherwise high. */
export function confidenceLevel(value: number): ConfidenceLevel {
  return value < 0.5 ? "low" : value < 0.8 ? "medium" : "high"
}

export const confidenceSegmentVariants = cva("rounded-full transition-colors duration-300", {
  variants: {
    level: { low: "bg-destructive", medium: "bg-warning", high: "bg-success" },
    on: { true: "", false: "bg-foreground/15" },
  },
})

const levelText: Record<ConfidenceLevel, string> = { low: "text-destructive", medium: "text-warning", high: "text-success" }

export interface ConfidenceMeterProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Low, medium or high. Use \`value\` instead to derive it from a 0-1 score. */
  level?: ConfidenceLevel
  /** A 0-1 score; shown as a percentage in the popover and mapped with \`confidenceLevel\`. */
  value?: number
  /** Visible label. Default "High confidence" (block mode) or "High" (inline). */
  label?: string
  /** One sentence on why, shown in block mode and the popover and read by screen readers. */
  description?: React.ReactNode
  /** What raised or lowered confidence. Adds a popover when present. */
  factors?: ConfidenceFactor[]
  /** "inline" sits inside a sentence; "block" is a labelled row with its description. */
  mode?: "inline" | "block"
  /** Block mode: list the factors under the meter instead of only in the popover. */
  showFactors?: boolean
  /** A line at the foot of the popover, e.g. "Checked against 4 sources at 09:41". */
  footer?: React.ReactNode
}

function Bars({ level, mode }: { level: ConfidenceLevel; mode: "inline" | "block" }) {
  const n = LEVEL_VALUE[level]
  if (mode === "inline")
    return (
      <span aria-hidden className="inline-flex h-[11px] items-end gap-[2px]">
        {LEVELS.map((l, i) => <span key={l} style={{ height: 5 + i * 3 }} className={cn("w-[3px]", confidenceSegmentVariants({ level, on: i < n }))} />)}
      </span>
    )
  return (
    <span aria-hidden className="flex gap-1">
      {LEVELS.map((l, i) => <span key={l} className={cn("h-1.5 w-6", confidenceSegmentVariants({ level, on: i < n }))} />)}
    </span>
  )
}

/** The factor list used in the popover; exported for panels that show it inline. */
export function ConfidenceFactors({ factors, className }: { factors: ConfidenceFactor[]; className?: string }) {
  const up = factors.filter((f) => f.effect === "raises")
  const down = factors.filter((f) => f.effect === "lowers")
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {([["Raised confidence", up], ["Lowered confidence", down]] as const).map(([title, list]) =>
        list.length ? (
          <div key={title}>
            <p className="mb-1.5 text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
            <ul className="flex flex-col gap-1.5">
              {list.map((f, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-snug">
                  <span
                    aria-hidden
                    className={cn(
                      "mt-px grid size-4 shrink-0 place-items-center rounded-full [&_svg]:size-2.5",
                      f.effect === "raises" ? "bg-success/15 text-success" : "bg-destructive/12 text-destructive",
                    )}
                  >
                    {f.effect === "raises" ? <Plus strokeWidth={3} /> : <Minus strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className="sr-only">{f.effect === "raises" ? "Raised: " : "Lowered: "}</span>
                    {f.label}
                    {f.detail ? <span className="block text-xs text-muted-foreground">{f.detail}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null,
      )}
    </div>
  )
}

/**
 * Shows how sure the assistant is about a claim (low / medium / high) as a small segmented meter with a label, and why:
 * a popover lists the factors that raised (+) or lowered (−) confidence. \`mode="inline"\` sits inside a sentence;
 * \`mode="block"\` is a labelled row. Announced as a meter with a text description.
 */
export function ConfidenceMeter({ level: levelProp, value, label, description, factors = [], mode = "inline", showFactors, footer, className, ...props }: ConfidenceMeterProps) {
  const level = levelProp ?? (value != null ? confidenceLevel(value) : "medium")
  const descId = React.useId()
  const up = factors.filter((f) => f.effect === "raises").length
  const down = factors.length - up
  const name = \`\${LEVEL_LABEL[level]} confidence\`
  const shown = label ?? (mode === "inline" ? LEVEL_LABEL[level] : name)
  const pct = value != null ? Math.round(value * 100) : null
  const srSummary = [
    typeof description === "string" ? description : null,
    factors.length ? \`\${up} \${up === 1 ? "factor" : "factors"} raised it, \${down} lowered it.\` : null,
  ].filter(Boolean).join(" ")

  // useMeter (not the Meter component) so the meter is a <span> and can sit inside a paragraph.
  const { meterProps } = useMeter({
    value: LEVEL_VALUE[level],
    minValue: 0,
    maxValue: 3,
    "aria-label": "Confidence",
    valueLabel: pct != null ? \`\${name}, \${pct}%\` : name,
    "aria-describedby": srSummary ? descId : undefined,
  })
  const meter = (
    <span {...meterProps} className="inline-flex items-center">
      <Bars level={level} mode={mode} />
    </span>
  )

  const panel = (
    <div className="flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <Bars level={level} mode="block" />
        <span className={cn("text-sm font-semibold", levelText[level])}>{name}</span>
        {pct != null ? <span className="ml-auto text-xs tabular-nums text-muted-foreground">{pct}%</span> : null}
      </div>
      {description ? <p className="text-[13px] leading-relaxed text-muted-foreground">{description}</p> : null}
      <ConfidenceFactors factors={factors} className="border-t pt-3" />
      {footer ? <p className="border-t pt-2.5 text-xs text-muted-foreground">{footer}</p> : null}
    </div>
  )

  const trigger = (children: React.ReactNode, cls: string) =>
    factors.length ? (
      <DialogTrigger>
        <AriaButton
          aria-label={\`\${name}: why?\`}
          className={cn(
            "outline-none transition-colors data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[hovered]:bg-accent data-[pressed]:bg-accent",
            cls,
          )}
        >
          {children}
        </AriaButton>
        <Popover placement="bottom start" aria-label={\`Why \${name.toLowerCase()}\`} className="p-3.5">{panel}</Popover>
      </DialogTrigger>
    ) : (
      <span className={cls}>{children}</span>
    )

  const sr = srSummary ? <span id={descId} className="sr-only">{srSummary}</span> : null

  if (mode === "inline") {
    return (
      <span
        data-slot="confidence-meter"
        data-level={level}
        className={cn("inline-flex translate-y-[-1px] items-center gap-1 whitespace-nowrap rounded-full border bg-card py-px pl-1.5 pr-0.5 align-middle text-xs font-medium leading-none shadow-xs", className)}
        {...props}
      >
        {meter}
        {trigger(
          <>
            <span className={levelText[level]}>{shown}</span>
            {factors.length ? <ChevronDown aria-hidden className="size-3 text-muted-foreground" /> : null}
          </>,
          "inline-flex h-[18px] items-center gap-0.5 rounded-full px-1",
        )}
        {sr}
      </span>
    )
  }

  return (
    <div data-slot="confidence-meter" data-level={level} className={cn("flex w-full min-w-0 flex-col gap-2", className)} {...(props as React.ComponentProps<"div">)}>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {meter}
        <span className={cn("text-sm font-semibold", levelText[level])}>
          {shown}
          {pct != null ? <span className="ml-1.5 font-normal tabular-nums text-muted-foreground">{pct}%</span> : null}
        </span>
      </span>
      {description ? <p className="text-[13px] leading-relaxed text-muted-foreground">{description}</p> : null}
      {factors.length && !showFactors
        ? trigger(
            <>
              See why <span className="tabular-nums text-muted-foreground">{up ? \`+\${up}\` : ""}{up && down ? " " : ""}{down ? \`−\${down}\` : ""}</span>
              <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
            </>,
            "-my-1 -ml-2 inline-flex h-7 w-fit items-center gap-1 rounded-md px-2 text-xs font-medium",
          )
        : null}
      {showFactors && factors.length ? <ConfidenceFactors factors={factors} className="mt-1" /> : null}
      {sr}
    </div>
  )
}
`;export{e as default};