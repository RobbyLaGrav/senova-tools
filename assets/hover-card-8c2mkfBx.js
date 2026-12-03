var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { OverlayArrow, Popover as AriaPopover, PreviewTrigger, composeRenderProps, type PopoverProps as AriaPopoverProps, type PreviewTriggerProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { popoverSurface } from "@/components/ui/popover"

export interface HoverCardTriggerProps extends PreviewTriggerProps {}

/**
 * Wraps a focusable trigger (usually a Link) and a HoverCardContent. Opens after \`delay\` on hover, on keyboard focus
 * and on long press; Tab from the trigger moves into the card, Escape closes it. Built on React Aria PreviewTrigger.
 */
export function HoverCardTrigger({ delay = 500, closeDelay = 250, ...props }: HoverCardTriggerProps) {
  return <PreviewTrigger delay={delay} closeDelay={closeDelay} {...props} />
}

export interface HoverCardContentProps extends Omit<AriaPopoverProps, "children"> {
  children: React.ReactNode
  showArrow?: boolean
}

/** The floating card. May hold interactive content (buttons, links): it stays open while the pointer or focus is inside. */
export function HoverCardContent({ children, showArrow = true, className, offset = 10, ...props }: HoverCardContentProps) {
  return (
    <AriaPopover offset={offset} {...props} className={composeRenderProps(className, (c) => cn(popoverSurface, "w-80 p-4 text-sm outline-none", c))}>
      {showArrow ? (
        <OverlayArrow className="group">
          <svg width={14} height={14} viewBox="0 0 14 14" className="block fill-popover stroke-border group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90">
            <path d="M0 0 L7 7 L14 0" />
          </svg>
        </OverlayArrow>
      ) : null}
      {children}
    </AriaPopover>
  )
}
`;export{e as default};