var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  DisclosureGroup,
  Disclosure,
  DisclosurePanel,
  Heading,
  Button as AriaButton,
  composeRenderProps,
  type DisclosureGroupProps,
  type DisclosureProps,
} from "react-aria-components"
import { cva } from "class-variance-authority"
import { ChevronDown, Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type AccordionVariant = "default" | "bordered" | "separated"
const VariantContext = React.createContext<{ variant: AccordionVariant; icon: "chevron" | "plus" }>({ variant: "default", icon: "chevron" })

export interface AccordionProps extends DisclosureGroupProps {
  /** default: divided list. bordered: one card with dividers. separated: a stack of individual cards. */
  variant?: AccordionVariant
  /** Indicator icon: rotating chevron (default) or plus that turns into a cross. */
  icon?: "chevron" | "plus"
}

export const accordionVariants = cva("flex w-full flex-col", {
  variants: {
    variant: {
      default: "divide-y border-y",
      bordered: "divide-y overflow-hidden rounded-xl border bg-card shadow-xs",
      separated: "gap-2",
    },
  },
  defaultVariants: { variant: "default" },
})

/**
 * A stack of collapsible sections (React Aria DisclosureGroup) with smooth height animation.
 * One open at a time by default; \`allowsMultipleExpanded\` for many. \`defaultExpandedKeys\` with item ids opens some initially.
 */
export function Accordion({ variant = "default", icon = "chevron", className, ...props }: AccordionProps) {
  return (
    <VariantContext.Provider value={{ variant, icon }}>
      <DisclosureGroup {...props} className={composeRenderProps(className, (c) => cn(accordionVariants({ variant }), c))} />
    </VariantContext.Provider>
  )
}

export interface AccordionItemProps extends Omit<DisclosureProps, "children"> {
  /** Header text or node. */
  title: React.ReactNode
  /** Optional leading icon in the header. */
  icon?: React.ReactNode
  /** Optional secondary line under the title. */
  subtitle?: React.ReactNode
  /** Heading level for the trigger. Default 3. */
  level?: 2 | 3 | 4 | 5 | 6
  children: React.ReactNode
}

/** One section of an Accordion. Give it a unique \`id\` to control it from the group. */
export function AccordionItem({ title, icon, subtitle, level = 3, className, children, ...props }: AccordionItemProps) {
  const { variant, icon: indicator } = React.useContext(VariantContext)
  return (
    <Disclosure
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "group/accordion",
          variant === "separated" && "rounded-xl border bg-card shadow-xs transition-[box-shadow,border-color] data-[expanded]:shadow-sm",
          c,
        ),
      )}
    >
      <Heading level={level} className="flex">
        <AriaButton
          slot="trigger"
          className={cn(
            "flex flex-1 items-center gap-3 py-4 text-left text-sm font-medium outline-none transition-colors",
            "data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring data-[disabled]:opacity-50",
            variant === "default" ? "rounded-md" : "px-5",
            variant === "separated" ? "rounded-xl" : "",
            variant === "bordered" && "data-[hovered]:bg-muted/40",
          )}
        >
          {icon ? <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
          <span className="flex flex-1 flex-col gap-0.5">
            <span>{title}</span>
            {subtitle ? <span className="text-xs font-normal text-muted-foreground">{subtitle}</span> : null}
          </span>
          {indicator === "plus" ? (
            <Plus aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo group-data-[expanded]/accordion:rotate-45" />
          ) : (
            <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo group-data-[expanded]/accordion:rotate-180" />
          )}
        </AriaButton>
      </Heading>
      <DisclosurePanel className="h-(--disclosure-panel-height) overflow-clip opacity-0 transition-[height,opacity] duration-300 ease-out-expo group-data-[expanded]/accordion:opacity-100">
        <div className={cn("pb-4 text-sm leading-relaxed text-muted-foreground", variant !== "default" && "px-5", icon && "pl-16", icon && variant === "default" && "pl-11")}>{children}</div>
      </DisclosurePanel>
    </Disclosure>
  )
}
`;export{e as default};