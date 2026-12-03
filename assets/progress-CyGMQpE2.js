var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ProgressBar, composeRenderProps, type ProgressBarProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"

export const progressTrackVariants = cva("relative w-full overflow-hidden rounded-full bg-muted", {
  variants: {
    size: { xs: "h-1", sm: "h-1.5", md: "h-2", lg: "h-3" },
  },
  defaultVariants: { size: "md" },
})

export const progressFillTones = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
  neutral: "bg-foreground",
  gradient: "bg-gradient-to-r from-brand-from to-brand-to",
}

const indeterminateTones: Record<keyof typeof progressFillTones, string> = {
  primary: "via-primary",
  success: "via-success",
  warning: "via-warning",
  destructive: "via-destructive",
  info: "via-info",
  neutral: "via-foreground",
  gradient: "via-brand-to",
}

export interface ProgressProps extends ProgressBarProps, VariantProps<typeof progressTrackVariants> {
  label?: React.ReactNode
  /** Show the formatted value (or \`valueLabel\`) on the right of the label. Default true when a label is set. */
  showValue?: boolean
  /** Muted helper text under the bar. */
  description?: React.ReactNode
  tone?: keyof typeof progressFillTones
}

/**
 * A linear progress bar (React Aria ProgressBar): labelled, determinate or \`isIndeterminate\`, four sizes and tones.
 * Use for task progress; for a static measurement within a range (disk usage, score) use Meter.
 */
export function Progress({ label, showValue, description, size, tone = "primary", className, ...props }: ProgressProps) {
  return (
    <ProgressBar {...props} className={composeRenderProps(className, (c) => cn("flex w-full flex-col gap-2", c))}>
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          {label || showValue ? (
            <div className="flex items-baseline justify-between gap-3">
              {label ? <Label>{label}</Label> : <span />}
              {(showValue ?? !!label) && !isIndeterminate ? <span className="text-sm tabular-nums text-muted-foreground">{valueText}</span> : null}
            </div>
          ) : null}
          <div className={progressTrackVariants({ size })}>
            {isIndeterminate ? (
              <div
                className={cn(
                  "absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent to-transparent bg-[length:45%_100%] bg-no-repeat [animation-duration:1.4s]",
                  indeterminateTones[tone],
                )}
              />
            ) : (
              <div
                className={cn("h-full rounded-full transition-[width] duration-500 ease-out-expo", progressFillTones[tone])}
                style={{ width: \`\${percentage ?? 0}%\` }}
              />
            )}
          </div>
          {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </>
      )}
    </ProgressBar>
  )
}
`;export{e as default};