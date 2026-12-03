var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Popover as AriaPopover, Dialog as AriaDialog, DialogTrigger, OverlayArrow, type PopoverProps as AriaPopoverProps, type DialogProps, composeRenderProps } from "react-aria-components"
import { cn } from "@/lib/utils"

/** Floating surface styles shared by Popover, Select, ComboBox, Menu and friends. */
export const popoverSurface = cn(
  "rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none",
  "data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out",
  "data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom data-[placement=left]:origin-right data-[placement=right]:origin-left",
)

export { DialogTrigger as PopoverTrigger }

export interface PopoverProps extends Omit<AriaPopoverProps, "children"> {
  children: React.ReactNode
  showArrow?: boolean
  /** Accessible label for the popover dialog when it has no heading. */
  "aria-label"?: string
  dialogProps?: DialogProps
}

/**
 * A non-modal floating panel anchored to a trigger. Wrap a Button and Popover in PopoverTrigger.
 * Focus is contained, Escape closes, and it flips to stay on screen.
 */
export function Popover({ children, showArrow, className, dialogProps, offset = 8, ...props }: PopoverProps) {
  return (
    <AriaPopover offset={offset} {...props} className={composeRenderProps(className, (c) => cn(popoverSurface, "p-4", c))}>
      {showArrow ? (
        <OverlayArrow className="group">
          <svg width={12} height={12} viewBox="0 0 12 12" className="block fill-popover stroke-border group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90">
            <path d="M0 0 L6 6 L12 0" />
          </svg>
        </OverlayArrow>
      ) : null}
      <AriaDialog aria-label={props["aria-label"]} {...dialogProps} className="outline-none">{children}</AriaDialog>
    </AriaPopover>
  )
}

/** A bare popover (no inner dialog) for listboxes and menus. Used internally by Select, ComboBox and Menu. */
export function PopoverSurface({ className, offset = 6, ...props }: AriaPopoverProps) {
  return <AriaPopover offset={offset} {...props} className={composeRenderProps(className, (c) => cn(popoverSurface, c))} />
}
`;export{e as default};