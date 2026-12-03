var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioButton, RadioField, RadioGroup, SelectionIndicator, composeRenderProps, type RadioFieldProps, type RadioGroupProps } from "react-aria-components"
import { cn } from "@/lib/utils"

type Size = "sm" | "md" | "lg"
const SizeContext = React.createContext<Size>("md")

export interface SegmentedControlProps extends Omit<RadioGroupProps, "orientation"> {
  size?: Size
  /** Stretch to the container width with equal segments. */
  fullWidth?: boolean
  children: React.ReactNode
}

/**
 * iOS-style segmented control: a pill slides to the selected option. A radio group underneath, so arrow keys move the selection.
 * Children are SegmentedControlItem with a \`value\`; needs a \`label\` via aria-label when there is no visible label.
 */
export function SegmentedControl({ size = "md", fullWidth, className, children, ...props }: SegmentedControlProps) {
  return (
    <SizeContext.Provider value={size}>
      <RadioGroup
        {...props}
        orientation="horizontal"
        className={composeRenderProps(className, (c) =>
          cn(
            "relative inline-flex items-center gap-0.5 rounded-xl bg-muted p-1 data-[disabled]:opacity-50",
            size === "sm" && "rounded-lg p-0.5",
            fullWidth ? "flex w-full [&>*]:flex-1" : "w-fit",
            c,
          ),
        )}
      >
        {children}
      </RadioGroup>
    </SizeContext.Provider>
  )
}

export interface SegmentedControlItemProps extends Omit<RadioFieldProps, "children"> {
  children?: React.ReactNode
  /** Leading icon. Icon-only items need an \`aria-label\`. */
  icon?: React.ReactNode
  "aria-label"?: string
}

/** One segment of a SegmentedControl. Requires a unique \`value\`. */
export function SegmentedControlItem({ children, icon, className, "aria-label": ariaLabel, ...props }: SegmentedControlItemProps) {
  const size = React.useContext(SizeContext)
  return (
    <RadioField {...props} className={composeRenderProps(className, (c) => cn("relative flex", c))}>
      <RadioButton
        aria-label={ariaLabel}
        className={cn(
          "group/seg relative z-0 flex w-full cursor-default select-none items-center justify-center gap-1.5 whitespace-nowrap font-medium text-muted-foreground outline-none",
          "transition-colors duration-200 data-[hovered]:text-foreground data-[selected]:text-foreground",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          size === "sm" ? "h-7 rounded-md px-2.5 text-xs [&_svg]:size-3.5" : size === "lg" ? "h-10 rounded-lg px-4 text-sm [&_svg]:size-4" : "h-8 rounded-lg px-3 text-sm [&_svg]:size-4",
        )}
      >
        <SelectionIndicator
          className={cn(
            "absolute inset-0 -z-10 bg-background shadow-sm ring-1 ring-foreground/5 transition-[translate,width,height] duration-300 ease-out-expo dark:bg-white/12 dark:ring-white/10",
            size === "sm" ? "rounded-md" : "rounded-lg",
            "group-data-[pressed]/seg:scale-[0.97]",
          )}
        />
        {icon}
        {children}
      </RadioButton>
    </RadioField>
  )
}
`;export{e as default};