var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioButton, RadioField, RadioGroup, type RadioGroupProps } from "react-aria-components"
import { Star } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"

const starSize = { sm: "size-4", md: "size-5", lg: "size-7" }

export interface RatingProps extends Omit<RadioGroupProps, "value" | "defaultValue" | "onChange" | "children" | "orientation"> {
  /** Current rating. Fractions (e.g. 4.5 or 4.27) are displayed precisely when \`isReadOnly\`. */
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** Number of stars. */
  max?: number
  size?: "sm" | "md" | "lg"
  label?: React.ReactNode
  /** Show the numeric value after the stars. */
  showValue?: boolean
  /** Labels for each star, read by screen readers and shown on hover (e.g. ["Terrible", …, "Excellent"]). */
  labels?: string[]
}

/** A non-interactive star display with exact fractional fill, announced as "4.5 out of 5 stars". */
export function RatingDisplay({ value, max = 5, size = "md", showValue, className, count }: { value: number; max?: number; size?: RatingProps["size"]; showValue?: boolean; className?: string; /** Number of reviews shown after the value. */ count?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span role="img" aria-label={\`\${value} out of \${max} stars\`} className="inline-flex items-center gap-0.5">
        {Array.from({ length: max }, (_, i) => {
          const fill = Math.max(0, Math.min(1, value - i))
          return (
            <span key={i} className="relative inline-flex" aria-hidden>
              <Star className={cn(starSize[size], "fill-muted-foreground/20 text-transparent")} strokeWidth={1.5} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: \`\${fill * 100}%\` }}>
                <Star className={cn(starSize[size], "fill-warning text-warning")} strokeWidth={1.5} />
              </span>
            </span>
          )
        })}
      </span>
      {showValue ? <span className="text-sm font-medium tabular-nums">{value.toFixed(1)}</span> : null}
      {count != null ? <span className="text-sm text-muted-foreground">({count.toLocaleString()})</span> : null}
    </span>
  )
}

/**
 * Star rating input. Keyboard accessible as a radio group (arrow keys pick a star) with hover preview.
 * With \`isReadOnly\` it renders a precise fractional display instead.
 */
export function Rating({ value, defaultValue, onChange, max = 5, size = "md", label, showValue, labels, isReadOnly, className, ...props }: RatingProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? 0)
  const current = value ?? internal
  const [hover, setHover] = React.useState<number | null>(null)
  const shown = hover ?? current

  if (isReadOnly) return <RatingDisplay value={current} max={max} size={size} showValue={showValue} className={typeof className === "string" ? className : undefined} />

  const caption = labels?.[Math.round(shown) - 1]
  return (
    <RadioGroup
      {...props}
      orientation="horizontal"
      value={current ? String(current) : null}
      onChange={(v) => { const n = Number(v); if (value === undefined) setInternal(n); onChange?.(n) }}
      aria-label={label ? undefined : props["aria-label"] ?? "Rating"}
      className={(rp) => cn("flex flex-col gap-1.5", typeof className === "function" ? className(rp) : className)}
    >
      {label ? <Label>{label}</Label> : null}
      <div className="flex items-center gap-3">
        <div className="flex items-center" onMouseLeave={() => setHover(null)}>
          {Array.from({ length: max }, (_, i) => {
            const n = i + 1
            const on = n <= shown
            return (
              <RadioField key={n} value={String(n)}>
                <RadioButton
                  onHoverStart={() => setHover(n)}
                  className="group/star flex cursor-default rounded-md p-0.5 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-50"
                >
                  <Star
                    aria-hidden
                    strokeWidth={1.5}
                    className={cn(
                      starSize[size],
                      "transition-[color,fill,transform] duration-200 ease-spring group-data-[pressed]/star:scale-75",
                      on ? "fill-warning text-warning" : "fill-transparent text-muted-foreground/40",
                      hover != null && n <= hover && "scale-110",
                    )}
                  />
                  {/* The accessible name: aria-label on RadioButton doesn't reach the radio input in RAC 1.22, text does. */}
                  <span className="sr-only">{labels?.[i] ? \`\${n} star\${n > 1 ? "s" : ""}, \${labels[i]}\` : \`\${n} star\${n > 1 ? "s" : ""}\`}</span>
                </RadioButton>
              </RadioField>
            )
          })}
        </div>
        {showValue || caption ? (
          <span className="min-w-16 text-sm text-muted-foreground" aria-hidden>
            {caption ?? (current ? \`\${current} / \${max}\` : "Not rated")}
          </span>
        ) : null}
      </div>
    </RadioGroup>
  )
}
`;export{e as default};