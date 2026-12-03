var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ProgressBar, composeRenderProps, type ProgressBarProps } from "react-aria-components"
import { cn } from "@/lib/utils"

const toneStroke = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
  neutral: "text-foreground",
}

const sizes = { xs: 20, sm: 36, md: 56, lg: 88, xl: 120 }

export interface ProgressCircleProps extends Omit<ProgressBarProps, "children"> {
  /** Diameter preset or a pixel number. */
  size?: keyof typeof sizes | number
  /** Ring thickness in px. Scales with size by default. */
  thickness?: number
  tone?: keyof typeof toneStroke
  /** Show the value in the centre (md and up). Default true. */
  showValue?: boolean
  /** Custom centre content; replaces the value. */
  children?: React.ReactNode
  /** Caption under the ring. */
  label?: React.ReactNode
}

/**
 * Circular progress ring (React Aria ProgressBar) with the value or custom content in the centre.
 * \`isIndeterminate\` spins. Use small sizes inline (buttons, rows) and large ones for goals and scores.
 */
export function ProgressCircle({ size = "md", thickness, tone = "primary", showValue = true, children, label, className, ...props }: ProgressCircleProps) {
  const px = typeof size === "number" ? size : sizes[size]
  const stroke = thickness ?? Math.max(2.5, Math.round(px / 11))
  const r = (px - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <ProgressBar {...props} className={composeRenderProps(className, (cls) => cn("inline-flex flex-col items-center gap-2", cls))}>
      {({ percentage = 0, valueText, isIndeterminate }) => (
        <>
          <div className="relative inline-flex items-center justify-center" style={{ width: px, height: px }}>
            <svg width={px} height={px} viewBox={\`0 0 \${px} \${px}\`} aria-hidden className={cn("-rotate-90", isIndeterminate && "animate-spin [animation-duration:1s]")}>
              <circle cx={px / 2} cy={px / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
              <circle
                cx={px / 2}
                cy={px / 2}
                r={r}
                fill="none"
                strokeWidth={stroke}
                strokeLinecap="round"
                stroke="currentColor"
                strokeDasharray={c}
                strokeDashoffset={isIndeterminate ? c * 0.72 : c * (1 - percentage / 100)}
                className={cn(toneStroke[tone], "transition-[stroke-dashoffset] duration-700 ease-out-expo")}
              />
            </svg>
            {px >= 48 && (children || (showValue && !isIndeterminate)) ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                {children ?? (
                  <span className={cn("font-semibold tabular-nums tracking-tight", px >= 100 ? "text-2xl" : px >= 80 ? "text-lg" : "text-xs")}>{valueText}</span>
                )}
              </div>
            ) : null}
          </div>
          {label ? <span className="text-xs font-medium text-muted-foreground">{label}</span> : null}
        </>
      )}
    </ProgressBar>
  )
}
`;export{e as default};