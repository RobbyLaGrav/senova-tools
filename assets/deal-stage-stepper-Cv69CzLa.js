var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioButton, RadioField, RadioGroup } from "react-aria-components"
import { Check, Trophy, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface DealStage {
  id: string
  label: string
  /** Time spent in the stage, e.g. "6d" or "2w". For the current stage it reads as "so far". */
  duration?: string
}

export type DealStatus = "open" | "won" | "lost"

export interface DealStageStepperProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  stages: DealStage[]
  /** The id of the stage the deal is in (for won/lost: the stage it closed from). */
  stage: string
  onStageChange?: (id: string) => void
  status?: DealStatus
  /** Label of the closing segment. Default "Closed". */
  closedLabel?: string
  /** Shown on the closing segment once won or lost, e.g. "42 days" or "Lost to price". */
  closedDetail?: string
  /** Prevent moving stages (read-only pipelines). */
  isReadOnly?: boolean
}

// Chevrons from @xl (36rem) of the stepper's own width; narrower, the stages are rounded tiles in a grid so labels stay readable.
const CHEVRON = "rounded-lg @xl/deal:rounded-none @xl/deal:[clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%,14px_50%)]"
const FIRST = "rounded-lg @xl/deal:rounded-r-none @xl/deal:[clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%)]"
const LAST = "rounded-lg @xl/deal:rounded-l-none @xl/deal:[clip-path:polygon(0_0,100%_0,100%_100%,0_100%,14px_50%)]"

/**
 * A chevron pipeline for a sales deal: completed stages are tinted with a check, the current stage is solid, and the
 * last segment shows the won (green) or lost (red) end state. Each stage shows its duration. Stages are a radio group:
 * click or use arrow keys to move the deal. Pair with Won / Lost buttons that set \`status\`.
 */
export function DealStageStepper({ stages, stage, onStageChange, status = "open", closedLabel = "Closed", closedDetail, isReadOnly, className, ...props }: DealStageStepperProps) {
  const idx = Math.max(0, stages.findIndex((s) => s.id === stage))
  const closed = status !== "open"
  return (
    <div className={cn("@container/deal w-full", className)} {...props}>
      <RadioGroup
        aria-label="Deal stage"
        orientation="horizontal"
        value={stage}
        onChange={(v) => onStageChange?.(v)}
        isReadOnly={isReadOnly || closed}
        className="grid w-full grid-cols-2 gap-1 @md/deal:grid-cols-3 @xl/deal:flex @xl/deal:items-stretch"
      >
        {stages.map((s, i) => {
          const state = closed ? (status === "won" || i <= idx ? "done" : "skipped") : i < idx ? "done" : i === idx ? "current" : "todo"
          const lostAt = status === "lost" && i === idx
          return (
            <RadioField key={s.id} value={s.id} className="min-w-0 flex-1">
              <RadioButton
                className={cn(
                  "group/stage block h-full cursor-default rounded-md outline-none",
                  "data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring",
                  (isReadOnly || closed) && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex h-14 flex-col justify-center gap-0.5 px-3 transition-[background-color,color,filter] duration-200 @xl/deal:pr-5",
                    i === 0 ? cn(FIRST, "@xl/deal:pl-3.5") : cn(CHEVRON, "@xl/deal:pl-5"),
                    state === "done" && (status === "won" ? "bg-success/15 text-success" : status === "lost" ? "bg-muted text-muted-foreground" : "bg-primary/12 text-primary"),
                    state === "current" && "bg-primary text-primary-foreground shadow-inner",
                    state === "todo" && "bg-muted text-muted-foreground group-data-[hovered]/stage:bg-accent group-data-[hovered]/stage:text-foreground",
                    state === "skipped" && "bg-muted/50 text-muted-foreground/50",
                    lostAt && "bg-destructive/10 text-destructive",
                    !closed && state !== "current" && "group-data-[hovered]/stage:brightness-95",
                  )}
                >
                  <span className="flex items-center gap-1.5 truncate text-sm font-semibold leading-tight">
                    {state === "done" && !lostAt ? <Check className="size-3.5 shrink-0" strokeWidth={2.5} /> : null}
                    {lostAt ? <X className="size-3.5 shrink-0" strokeWidth={2.5} /> : null}
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className={cn("truncate text-[11px] tabular-nums", state === "current" ? "text-primary-foreground/80" : "opacity-75")}>
                    {s.duration ? (state === "current" ? \`\${s.duration} so far\` : state === "todo" || state === "skipped" ? "—" : s.duration) : state === "todo" ? "Not started" : "\xA0"}
                  </span>
                </span>
              </RadioButton>
            </RadioField>
          )
        })}
        <div
          role="status"
          aria-label={status === "open" ? \`\${closedLabel}: open\` : status === "won" ? "Deal won" : "Deal lost"}
          className={cn(
            "flex h-14 min-w-0 flex-[0.8] flex-col justify-center gap-0.5 px-3 transition-colors duration-300 @xl/deal:pl-6 @xl/deal:pr-4",
            LAST,
            status === "won" && "bg-success text-success-foreground",
            status === "lost" && "bg-destructive text-destructive-foreground",
            status === "open" && "bg-muted/60 text-muted-foreground [background-image:repeating-linear-gradient(-45deg,transparent_0_6px,var(--color-border)_6px_7px)]",
          )}
        >
          <span className="flex items-center gap-1.5 truncate text-sm font-semibold leading-tight">
            {status === "won" ? <Trophy className="size-3.5 shrink-0 animate-zoom-in" /> : status === "lost" ? <X className="size-3.5 shrink-0" strokeWidth={2.5} /> : null}
            {status === "won" ? "Won" : status === "lost" ? "Lost" : closedLabel}
          </span>
          <span className="truncate text-[11px] opacity-80">{closedDetail ?? (status === "open" ? "Won or lost" : "\xA0")}</span>
        </div>
      </RadioGroup>
    </div>
  )
}
`;export{e as default};