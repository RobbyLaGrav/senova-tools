var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Toolbar as AriaToolbar,
  Group,
  Separator as AriaSeparator,
  Button as AriaButton,
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  Tooltip,
  TooltipTrigger,
  composeRenderProps,
  type ToolbarProps as AriaToolbarProps,
  type GroupProps,
  type SeparatorProps,
  type ButtonProps as AriaButtonProps,
  type ToggleButtonProps as AriaToggleButtonProps,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
} from "react-aria-components"
import { cn } from "@/lib/utils"

export interface ToolbarProps extends AriaToolbarProps {
  /** "default": bordered surface. "ghost": no surface, for embedding in headers. "floating": elevated pill. */
  variant?: "default" | "ghost" | "floating"
}

/**
 * A group of controls with arrow-key navigation between them (React Aria Toolbar): one Tab stop, arrows move inside.
 * Compose ToolbarGroup, ToolbarButton, ToolbarToggle, ToolbarToggleGroup and ToolbarSeparator. Needs an aria-label.
 */
export function Toolbar({ variant = "default", className, ...props }: ToolbarProps) {
  return (
    <AriaToolbar
      {...props}
      className={composeRenderProps(className, (c, { orientation }) =>
        cn(
          "flex w-fit gap-1",
          orientation === "vertical" ? "flex-col items-stretch" : "flex-row flex-wrap items-center",
          variant === "default" && "rounded-xl border bg-card p-1 shadow-xs",
          variant === "floating" && "rounded-full border bg-popover p-1 shadow-lg",
          c,
        ),
      )}
    />
  )
}

/** A labelled cluster of related tools inside a Toolbar. */
export function ToolbarGroup({ className, ...props }: GroupProps) {
  return <Group {...props} className={composeRenderProps(className, (c) => cn("flex items-center gap-0.5", c))} />
}

/** A thin divider between ToolbarGroups. Orientation follows the toolbar automatically. */
export function ToolbarSeparator({ className, ...props }: SeparatorProps) {
  return (
    <AriaSeparator
      {...props}
      className={cn("mx-1 h-5 w-px shrink-0 self-center border-0 bg-border aria-[orientation=horizontal]:mx-0 aria-[orientation=horizontal]:my-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-5", className)}
    />
  )
}

const toolStyles = cn(
  "inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted-foreground outline-none transition-[background-color,color,scale] duration-150",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-95",
  "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
  "[&_svg]:size-4 [&_svg]:shrink-0",
)

function WithTooltip({ tooltip, shortcut, children }: { tooltip?: string; shortcut?: string; children: React.ReactElement }) {
  if (!tooltip) return children
  return (
    <TooltipTrigger delay={500} closeDelay={0}>
      {children}
      <Tooltip offset={8} className="flex items-center gap-2 rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
        {tooltip}
        {shortcut ? <kbd className="font-mono text-[10px] opacity-60">{shortcut}</kbd> : null}
      </Tooltip>
    </TooltipTrigger>
  )
}

export interface ToolbarButtonProps extends AriaButtonProps {
  /** Tooltip text; also used as aria-label for icon-only buttons when none is given. */
  tooltip?: string
  /** Keyboard shortcut hint shown in the tooltip, e.g. "⌘B". */
  shortcut?: string
}

/** A momentary tool (undo, insert link). Icon-only buttons should set \`tooltip\` (doubles as the label). */
export function ToolbarButton({ tooltip, shortcut, className, ...props }: ToolbarButtonProps) {
  return (
    <WithTooltip tooltip={tooltip} shortcut={shortcut}>
      <AriaButton aria-label={props["aria-label"] ?? tooltip} {...props} className={composeRenderProps(className, (c) => cn(toolStyles, c))} />
    </WithTooltip>
  )
}

export interface ToolbarToggleProps extends AriaToggleButtonProps {
  tooltip?: string
  shortcut?: string
}

const toggleStyles = "data-[selected]:bg-primary/10 data-[selected]:text-primary data-[selected]:data-[hovered]:bg-primary/15"

/** An on/off tool (bold, italic). Use inside a ToolbarToggleGroup for mutually exclusive options (alignment). */
export function ToolbarToggle({ tooltip, shortcut, className, ...props }: ToolbarToggleProps) {
  return (
    <WithTooltip tooltip={tooltip} shortcut={shortcut}>
      <AriaToggleButton aria-label={props["aria-label"] ?? tooltip} {...props} className={composeRenderProps(className, (c) => cn(toolStyles, toggleStyles, c))} />
    </WithTooltip>
  )
}

/** A set of ToolbarToggles with single or multiple selection (selectionMode). */
export function ToolbarToggleGroup({ className, ...props }: AriaToggleButtonGroupProps) {
  return <AriaToggleButtonGroup {...props} className={composeRenderProps(className, (c) => cn("flex items-center gap-0.5", c))} />
}
`;export{e as default};