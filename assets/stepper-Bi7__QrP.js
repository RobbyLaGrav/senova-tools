var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { AlertCircle, Check } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface StepItem {
  title: React.ReactNode
  description?: React.ReactNode
  /** Custom icon for the marker (shown for upcoming/current steps). */
  icon?: React.ReactNode
  /** Mark this step as failed. */
  isError?: boolean
  /** Prevent jumping to this step when the stepper is clickable. */
  isDisabled?: boolean
}

export type StepState = "complete" | "current" | "upcoming" | "error"

export interface StepperProps extends Omit<React.ComponentProps<"ol">, "onChange"> {
  steps: StepItem[]
  /** Zero-based index of the current step. Steps before it are complete. */
  currentStep: number
  orientation?: "horizontal" | "vertical"
  /** Makes steps buttons. By default only completed steps are clickable (set \`allowSkipAhead\` to allow any). */
  onStepChange?: (index: number) => void
  allowSkipAhead?: boolean
  /** Marker size. Default "md". */
  size?: "sm" | "md"
  /** Accessible label for the list. Default "Progress". */
  "aria-label"?: string
}

/**
 * Shows progress through a multi-step flow (checkout, onboarding, setup) with complete, current, upcoming and error states.
 * Horizontal or vertical; pass \`onStepChange\` to let users jump back to completed steps.
 */
export function Stepper({ steps, currentStep, orientation = "horizontal", onStepChange, allowSkipAhead, size = "md", className, "aria-label": ariaLabel = "Progress", ...props }: StepperProps) {
  const vertical = orientation === "vertical"
  return (
    <ol
      aria-label={ariaLabel}
      data-orientation={orientation}
      className={cn("flex w-full", vertical ? "flex-col" : "flex-row items-start", className)}
      {...props}
    >
      {steps.map((step, i) => {
        const state: StepState = step.isError ? "error" : i < currentStep ? "complete" : i === currentStep ? "current" : "upcoming"
        const last = i === steps.length - 1
        const clickable = !!onStepChange && !step.isDisabled && i !== currentStep && (allowSkipAhead || i < currentStep)
        const marker = (
          <span
            data-state={state}
            className={cn(
              "relative z-10 flex shrink-0 items-center justify-center rounded-full border-2 font-semibold tabular-nums transition-[background-color,border-color,color,box-shadow] duration-300",
              size === "sm" ? "size-6 text-[11px] [&_svg]:size-3.5" : "size-8 text-xs [&_svg]:size-4",
              state === "complete" && "border-primary bg-primary text-primary-foreground",
              state === "current" && "border-primary bg-background text-primary shadow-[0_0_0_4px] shadow-primary/15",
              state === "upcoming" && "border-border bg-background text-muted-foreground",
              state === "error" && "border-destructive bg-destructive text-destructive-foreground",
            )}
          >
            {state === "complete" ? <Check aria-hidden strokeWidth={3} /> : state === "error" ? <AlertCircle aria-hidden /> : (step.icon ?? i + 1)}
          </span>
        )
        const text = (
          <span className={cn("flex min-w-0 flex-col gap-0.5", vertical ? "pb-8 pt-1" : "mt-3 items-center px-2 text-center", vertical && last && "pb-0")}>
            <span className={cn("text-sm font-medium", state === "upcoming" ? "text-muted-foreground" : "text-foreground", state === "error" && "text-destructive")}>{step.title}</span>
            {step.description ? <span className="text-xs text-muted-foreground">{step.description}</span> : null}
          </span>
        )
        const srState = <span className="sr-only">{state === "complete" ? " (completed)" : state === "error" ? " (error)" : state === "upcoming" ? " (not started)" : ""}</span>
        const content = (
          <>
            {marker}
            {text}
            {srState}
          </>
        )
        const inner = clickable ? (
          <AriaButton
            onPress={() => onStepChange?.(i)}
            className={cn(
              "group flex rounded-lg outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
              vertical ? "flex-row gap-4 text-left" : "flex-col items-center",
              "data-[hovered]:[&_[data-state]]:shadow-[0_0_0_4px] data-[hovered]:[&_[data-state]]:shadow-primary/20",
            )}
          >
            {content}
          </AriaButton>
        ) : (
          <div className={cn("flex", vertical ? "flex-row gap-4" : "flex-col items-center")}>{content}</div>
        )
        return (
          <li key={i} aria-current={state === "current" ? "step" : undefined} className={cn("relative", vertical ? "flex" : "flex flex-1 justify-center")}>
            {!last ? (
              <span
                aria-hidden
                className={cn(
                  "absolute overflow-hidden rounded-full bg-border",
                  vertical
                    ? cn("w-0.5", size === "sm" ? "left-[11px] top-7 bottom-1" : "left-[15px] top-9 bottom-1")
                    : cn("h-0.5", size === "sm" ? "left-[calc(50%+18px)] right-[calc(-50%+18px)] top-[11px]" : "left-[calc(50%+22px)] right-[calc(-50%+22px)] top-[15px]"),
                )}
              >
                <span className={cn("absolute inset-0 origin-left bg-primary transition-transform duration-500 ease-out-expo", vertical && "origin-top", i < currentStep ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0")} />
              </span>
            ) : null}
            {inner}
          </li>
        )
      })}
    </ol>
  )
}
`;export{e as default};