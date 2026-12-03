var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { Button as AriaButton } from "react-aria-components"
import { mergeProps, useLocale, useNumberField, type AriaNumberFieldProps } from "react-aria"
import { useNumberFieldState } from "react-stately/useNumberFieldState"
import { Minus, Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const appStepperVariants = cva(
  "relative inline-flex shrink-0 items-center rounded-full border bg-background shadow-xs transition-[border-color,box-shadow] has-[input[data-editing]]:border-ring has-[input[data-editing]]:ring-[3px] has-[input[data-editing]]:ring-ring/30",
  {
    variants: {
      size: {
        sm: "h-8 gap-0.5 p-0.5 [--btn:1.75rem] [--num:2rem] text-[14px]",
        md: "h-10 gap-1 p-1 [--btn:2rem] [--num:2.5rem] text-[16px]",
        lg: "h-12 gap-1 p-1 [--btn:2.5rem] [--num:3rem] text-[19px]",
      },
    },
    defaultVariants: { size: "md" },
  },
)

export interface AppStepperProps extends Omit<AriaNumberFieldProps, "label"> {
  /** Visible label. Without it, pass \`aria-label\`. */
  label?: React.ReactNode
  description?: React.ReactNode
  /** "side": label left, stepper right on one row (settings and booking forms). "top": label above. Default "side". */
  labelPosition?: "side" | "top"
  size?: "sm" | "md" | "lg"
  /** A short buzz per step and a double buzz at a limit, in browsers that support vibration. Never with reduced motion. Default true. */
  haptics?: boolean
  className?: string
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
function buzz(on: boolean, pattern: number | number[]) {
  if (!on || reducedMotion() || typeof navigator === "undefined" || !("vibrate" in navigator)) return
  try {
    navigator.vibrate(pattern)
  } catch {
    /* blocked */
  }
}

/**
 * A − / + quantity stepper on React Aria's number field: press and hold to repeat (it speeds up the longer you hold),
 * tap the number to type one, arrow keys, PageUp/PageDown and Home/End step from the keyboard. The number rolls up or
 * down on change, a soft pulse (and a buzz where supported) confirms each step, and it nudges when it hits min or max.
 */
export function AppStepper({ label, description, labelPosition = "side", size = "md", haptics = true, className, ...props }: AppStepperProps) {
  const { locale } = useLocale()
  const state = useNumberFieldState({ ...props, locale })
  const inputRef = React.useRef<HTMLInputElement>(null)
  const { labelProps, groupProps, inputProps, incrementButtonProps, decrementButtonProps, descriptionProps } = useNumberField(
    { ...props, label, description },
    state,
    inputRef,
  )
  const stateRef = React.useRef(state)
  stateRef.current = state

  const [editing, setEditing] = React.useState(false)
  const value = state.numberValue
  const formatter = React.useMemo(() => new Intl.NumberFormat(locale, props.formatOptions), [locale, props.formatOptions])
  const shown = Number.isNaN(value) ? "–" : formatter.format(value)

  // Remember the last two values for the roll animation, and count changes for the pulse.
  const [roll, setRoll] = React.useState<{ prev: string | null; dir: 1 | -1; n: number }>({ prev: null, dir: 1, n: 0 })
  const [bump, setBump] = React.useState(0)
  const lastValue = React.useRef(value)
  const lastShown = React.useRef(shown)
  React.useEffect(() => {
    const before = lastValue.current
    if (before === value || (Number.isNaN(before) && Number.isNaN(value))) return
    setRoll((r) => ({ prev: lastShown.current, dir: value > before || Number.isNaN(before) ? 1 : -1, n: r.n + 1 }))
    const atEdge = value === props.maxValue || value === props.minValue
    buzz(haptics, atEdge ? [10, 40, 10] : 6)
    if (atEdge) setBump((b) => b + 1)
    lastValue.current = value
    lastShown.current = shown
  }, [value, shown, haptics, props.maxValue, props.minValue])

  // Press and hold: one step at once, then repeats that start slow and speed up.
  const hold = React.useRef<{ t?: ReturnType<typeof setTimeout>; count: number }>({ count: 0 })
  const stop = React.useCallback(() => {
    clearTimeout(hold.current.t)
    hold.current = { count: 0 }
  }, [])
  React.useEffect(() => stop, [stop])
  const start = (dir: 1 | -1) => {
    stop()
    const s = stateRef.current
    if (dir > 0 ? !s.canIncrement : !s.canDecrement) return
    dir > 0 ? s.increment() : s.decrement()
    const tick = (delay: number) => {
      hold.current.t = setTimeout(() => {
        const st = stateRef.current
        if (dir > 0 ? !st.canIncrement : !st.canDecrement) return stop()
        hold.current.count++
        dir > 0 ? st.increment() : st.decrement()
        tick(Math.max(40, delay * 0.76))
      }, delay)
    }
    tick(380)
  }

  const stepButton = (dir: 1 | -1) => {
    const p = dir > 0 ? incrementButtonProps : decrementButtonProps
    return (
      <AriaButton
        aria-label={p["aria-label"]}
        aria-controls={p["aria-controls"]}
        isDisabled={p.isDisabled}
        excludeFromTabOrder
        preventFocusOnPress
        onPressStart={(e) => {
          // Keyboard presses step once per key press; pointers hold to repeat.
          if (e.pointerType === "keyboard" || e.pointerType === "virtual") return
          start(dir)
        }}
        onPressEnd={stop}
        onPress={(e) => {
          if (e.pointerType === "keyboard" || e.pointerType === "virtual") (dir > 0 ? state.increment : state.decrement)()
        }}
        className={cn(
          "flex aspect-square h-full shrink-0 cursor-default select-none items-center justify-center rounded-full text-foreground outline-none [touch-action:manipulation]",
          "transition-[background-color,transform,opacity] duration-150 data-[hovered]:bg-accent data-[pressed]:scale-90 data-[pressed]:bg-accent",
          "data-[disabled]:opacity-30 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          dir > 0 && "bg-primary/10 text-primary data-[hovered]:bg-primary/15 data-[pressed]:bg-primary/20",
        )}
      >
        {dir > 0 ? <Plus aria-hidden className="size-[45%]" strokeWidth={2.25} /> : <Minus aria-hidden className="size-[45%]" strokeWidth={2.25} />}
      </AriaButton>
    )
  }

  const input = mergeProps(inputProps, {
    onPointerDown: () => setEditing(true),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key.length === 1 || e.key === "Backspace" || e.key === "Delete") setEditing(true)
      // The number field commits on Enter itself; just go back to the rolling display.
      if (e.key === "Enter") setEditing(false)
    },
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      if (editing) e.currentTarget.select()
    },
    onBlur: () => setEditing(false),
  })

  const stepper = (
    <div {...groupProps} className={appStepperVariants({ size })}>
      {stepButton(-1)}
      <div className="relative h-full min-w-[var(--num)] overflow-hidden">
        <input
          {...input}
          ref={inputRef}
          data-editing={editing || undefined}
          onClick={(e) => e.currentTarget.select()}
          className={cn(
            "absolute inset-0 w-full cursor-text bg-transparent text-center font-semibold tabular-nums outline-none",
            editing ? "text-foreground" : "text-transparent caret-transparent selection:bg-transparent",
          )}
        />
        {!editing ? (
          <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center font-semibold tabular-nums">
            {roll.prev !== null ? (
              <span
                key={\`out-\${roll.n}\`}
                className="absolute motion-safe:animate-[app-stepper-out_0.28s_cubic-bezier(0.32,0.72,0,1)_forwards] motion-reduce:hidden"
                style={{ ["--dir" as string]: roll.dir }}
              >
                {roll.prev}
              </span>
            ) : null}
            <span
              key={\`in-\${roll.n}-\${bump}\`}
              className={cn(
                roll.n > 0 && "motion-safe:animate-[app-stepper-in_0.28s_cubic-bezier(0.32,0.72,0,1)]",
                bump > 0 && roll.n > 0 && (value === props.maxValue || value === props.minValue) && "motion-safe:animate-[app-stepper-in_0.28s_cubic-bezier(0.32,0.72,0,1),app-stepper-bump_0.36s_0.2s_ease-in-out]",
              )}
              style={{ ["--dir" as string]: roll.dir }}
            >
              {shown}
            </span>
          </span>
        ) : null}
      </div>
      {stepButton(1)}
      {roll.n > 0 ? (
        <span key={\`pulse-\${roll.n}\`} aria-hidden className="pointer-events-none absolute -inset-px rounded-full border-2 border-primary/50 opacity-0 motion-safe:animate-[app-stepper-pulse_0.45s_ease-out]" />
      ) : null}
    </div>
  )

  return (
    <div className={cn("flex", labelPosition === "side" ? "items-center justify-between gap-4" : "flex-col gap-1.5", className)}>
      {label || description ? (
        <div className="min-w-0">
          {label ? <label {...labelProps} className="block text-[14px] font-medium leading-tight">{label}</label> : null}
          {description ? <p {...descriptionProps} className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}
      {stepper}
      <style>{\`@keyframes app-stepper-in{from{transform:translateY(calc(var(--dir)*70%));opacity:0}}@keyframes app-stepper-out{to{transform:translateY(calc(var(--dir)*-70%));opacity:0}}@keyframes app-stepper-pulse{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.14,1.3)}}@keyframes app-stepper-bump{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}\`}</style>
    </div>
  )
}
`;export{e as default};