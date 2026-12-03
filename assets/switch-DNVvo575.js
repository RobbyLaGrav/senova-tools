var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { SwitchButton, SwitchField, composeRenderProps, type SwitchFieldProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription } from "@/components/ui/field"

const track = {
  sm: "h-4 w-7 [--thumb:0.75rem] [--travel:0.75rem]",
  md: "h-5 w-9 [--thumb:1rem] [--travel:1rem]",
  lg: "h-6 w-11 [--thumb:1.25rem] [--travel:1.25rem]",
}

export interface SwitchProps extends Omit<SwitchFieldProps, "children"> {
  /** The label. Omit and pass \`aria-label\` for a bare switch. */
  children?: React.ReactNode
  description?: React.ReactNode
  size?: "sm" | "md" | "lg"
  /** Put the label before the switch and stretch the row (settings lists). */
  labelPosition?: "end" | "start"
}

/**
 * An on/off switch for settings that apply immediately. Announced as a switch with its label and description.
 * Control with \`isSelected\` / \`onChange\`. For choices submitted with a form, prefer Checkbox.
 */
export function Switch({ children, description, size = "md", labelPosition = "end", className, ...props }: SwitchProps) {
  const start = labelPosition === "start"
  return (
    <SwitchField {...props} className={composeRenderProps(className, (c) => cn("flex flex-col gap-1", start && "w-full", c))}>
      <SwitchButton
        className={cn(
          "group/switch flex cursor-default items-center gap-3 text-sm font-medium leading-tight text-foreground outline-none",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          start ? "w-full flex-row-reverse justify-between" : "w-fit",
          size === "sm" && "gap-2 text-xs",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "relative inline-flex shrink-0 items-center rounded-full bg-input p-0.5 shadow-inner transition-[background-color,box-shadow] duration-200",
            "group-data-[hovered]/switch:bg-foreground/20 group-data-[selected]/switch:bg-primary group-data-[selected]/switch:group-data-[hovered]/switch:bg-primary/90",
            "group-data-[focus-visible]/switch:ring-[3px] group-data-[focus-visible]/switch:ring-ring/50",
            track[size],
          )}
        >
          <span
            className={cn(
              "block size-[var(--thumb)] rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-[translate,width] duration-200 ease-out-expo",
              "group-data-[selected]/switch:translate-x-[var(--travel)] group-data-[pressed]/switch:w-[calc(var(--thumb)+0.25rem)]",
              "group-data-[selected]/switch:group-data-[pressed]/switch:translate-x-[calc(var(--travel)-0.25rem)]",
            )}
          />
        </span>
        {children}
      </SwitchButton>
      {description ? <FieldDescription className={cn("leading-snug", start ? "pr-14" : size === "sm" ? "pl-9" : size === "lg" ? "pl-14" : "pl-12")}>{description}</FieldDescription> : null}
    </SwitchField>
  )
}
`;export{e as default};