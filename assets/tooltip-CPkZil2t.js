var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { OverlayArrow, Tooltip as AriaTooltip, TooltipTrigger as AriaTooltipTrigger, composeRenderProps, type TooltipProps as AriaTooltipProps, type TooltipTriggerComponentProps } from "react-aria-components"
import { cn } from "@/lib/utils"

/**
 * Wraps one focusable trigger (a Button or Link) and a Tooltip. Opens on hover after \`delay\` and immediately on keyboard focus;
 * once one tooltip is open, neighbours open instantly (warm-up).
 */
export function TooltipTrigger({ delay = 500, closeDelay = 150, ...props }: TooltipTriggerComponentProps) {
  return <AriaTooltipTrigger delay={delay} closeDelay={closeDelay} {...props} />
}

export interface TooltipProps extends Omit<AriaTooltipProps, "children"> {
  children: React.ReactNode
  /** Keyboard shortcut shown after the label, e.g. "⌘B" or ["⌘", "B"]. */
  shortcut?: string | string[]
  /** Show the pointer arrow (default true). */
  showArrow?: boolean
  variant?: "inverted" | "popover"
}

/**
 * A short label for an icon button or truncated text. Never put interactive content inside; use HoverCard or Popover for that.
 * The trigger gets aria-describedby automatically.
 */
export function Tooltip({ children, shortcut, showArrow = true, variant = "inverted", offset = 8, className, ...props }: TooltipProps) {
  const keys = typeof shortcut === "string" ? [shortcut] : shortcut
  const inverted = variant === "inverted"
  return (
    <AriaTooltip
      offset={offset}
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "flex max-w-64 items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium leading-snug shadow-md outline-none",
          inverted ? "bg-foreground text-background" : "border bg-popover text-popover-foreground",
          "data-[entering]:animate-zoom-in data-[exiting]:animate-fade-out",
          "data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom data-[placement=left]:origin-right data-[placement=right]:origin-left",
          c,
        ),
      )}
    >
      {showArrow ? (
        <OverlayArrow className="group">
          <svg width={10} height={10} viewBox="0 0 10 10" className={cn("block group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90", inverted ? "fill-foreground" : "fill-popover stroke-border")}>
            <path d="M0 0 L5 5 L10 0" />
          </svg>
        </OverlayArrow>
      ) : null}
      <span>{children}</span>
      {keys?.length ? (
        <span className="flex items-center gap-0.5">
          {keys.map((k) => (
            <kbd key={k} className={cn("inline-flex h-[18px] min-w-[18px] items-center justify-center rounded px-1 font-sans text-[10.5px] font-medium", inverted ? "bg-background/15 text-background/80" : "bg-muted text-muted-foreground")}>
              {k}
            </kbd>
          ))}
        </span>
      ) : null}
    </AriaTooltip>
  )
}
`;export{e as default};