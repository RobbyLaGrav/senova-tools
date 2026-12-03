var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { Check } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const holdButtonVariants = cva(
  [
    "group/hold relative isolate inline-flex shrink-0 cursor-default select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-medium outline-none",
    "transition-[box-shadow,transform,background-color,color] duration-150 touch-none",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "data-[holding]:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        destructive: "border border-destructive/30 bg-destructive/8 text-destructive data-[hovered]:bg-destructive/12 [--hold-fill:var(--color-destructive)] [--hold-fg:var(--color-destructive-foreground)]",
        default: "border border-primary/30 bg-primary/8 text-primary data-[hovered]:bg-primary/12 [--hold-fill:var(--color-primary)] [--hold-fg:var(--color-primary-foreground)]",
        outline: "border border-input bg-background text-foreground shadow-xs data-[hovered]:bg-accent [--hold-fill:var(--color-foreground)] [--hold-fg:var(--color-background)]",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "destructive", size: "md" },
  },
)

export interface HoldButtonProps extends Omit<AriaButtonProps, "children" | "onPress" | "onPressStart" | "onPressEnd">, VariantProps<typeof holdButtonVariants> {
  children: React.ReactNode
  /** How long the press must be held, in ms. */
  duration?: number
  /** Called once the hold completes. */
  onConfirm?: () => void
  /** Content shown after confirming. */
  confirmedLabel?: React.ReactNode
  /** Return to the idle state this many ms after confirming. Set 0 to stay confirmed. */
  resetAfter?: number
  /** Hint read by screen readers. */
  hint?: string
}

/**
 * Press and hold to confirm a destructive action: a fill sweeps across while held and rewinds on early release.
 * Works with mouse, touch and keyboard (hold Space or Enter). Use instead of a confirm dialog for quick, reversible-feeling deletes.
 */
export function HoldButton({ children, duration = 1500, onConfirm, confirmedLabel = "Done", resetAfter = 2000, hint = "Press and hold to confirm", variant, size, className, isDisabled, ...props }: HoldButtonProps) {
  const [progress, setProgress] = React.useState(0)
  const [holding, setHolding] = React.useState(false)
  const [confirmed, setConfirmed] = React.useState(false)
  const frame = React.useRef<number>(0)
  const resetTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const hintId = React.useId()

  React.useEffect(() => () => { cancelAnimationFrame(frame.current); clearTimeout(resetTimer.current) }, [])

  const start = () => {
    if (confirmed) return
    setHolding(true)
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      setProgress(p)
      if (p >= 1) {
        setHolding(false)
        setConfirmed(true)
        onConfirm?.()
        if (resetAfter > 0) resetTimer.current = setTimeout(() => { setConfirmed(false); setProgress(0) }, resetAfter)
        return
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }
  const stop = () => {
    cancelAnimationFrame(frame.current)
    setHolding(false)
    if (!confirmed) setProgress((p) => (p >= 1 ? p : 0))
  }

  return (
    <AriaButton
      {...props}
      isDisabled={isDisabled}
      aria-describedby={hintId}
      onPressStart={start}
      onPressEnd={stop}
      data-holding={holding || undefined}
      data-confirmed={confirmed || undefined}
      className={(rp) => cn(holdButtonVariants({ variant, size }), typeof className === "function" ? className(rp) : className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 origin-left bg-[var(--hold-fill)]",
          holding || confirmed ? "transition-none" : "transition-transform duration-500 ease-out-expo",
        )}
        style={{ transform: \`scaleX(\${progress})\` }}
      />
      {/* Duplicate label clipped to the fill so text flips colour exactly where the fill is. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-[var(--hold-fg)]",
          holding || confirmed ? "transition-none" : "transition-[clip-path] duration-500 ease-out-expo",
        )}
        style={{ clipPath: \`inset(0 \${100 - progress * 100}% 0 0)\` }}>
        {confirmed ? <><Check className="animate-zoom-in" /> {confirmedLabel}</> : children}
      </span>
      <span className="flex items-center gap-2">{confirmed ? <><Check /> {confirmedLabel}</> : children}</span>
      <span id={hintId} className="sr-only">{hint}</span>
      <span className="sr-only" role="status" aria-live="polite">{confirmed ? "Confirmed" : ""}</span>
    </AriaButton>
  )
}
`;export{e as default};