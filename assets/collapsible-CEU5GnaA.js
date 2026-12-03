var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Disclosure,
  DisclosurePanel,
  Button as AriaButton,
  composeRenderProps,
  type DisclosureProps,
  type DisclosurePanelProps,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface CollapsibleProps extends DisclosureProps {}

/**
 * A single show/hide region (React Aria Disclosure). Compose CollapsibleTrigger and CollapsibleContent inside.
 * Uncontrolled with \`defaultExpanded\`, controlled with \`isExpanded\` + \`onExpandedChange\`. For several sections use Accordion.
 */
export function Collapsible({ className, ...props }: CollapsibleProps) {
  return <Disclosure {...props} className={composeRenderProps(className, (c) => cn("group/collapsible flex flex-col", c))} />
}

export interface CollapsibleTriggerProps extends AriaButtonProps {
  /** Show the rotating chevron at the end. Default true. */
  showChevron?: boolean
}

/** The button that toggles a Collapsible. Unstyled except for focus ring and chevron; style it like any button. */
export function CollapsibleTrigger({ className, showChevron = true, children, ...props }: CollapsibleTriggerProps) {
  return (
    <AriaButton
      slot="trigger"
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "flex items-center gap-2 rounded-md text-left text-sm font-medium outline-none transition-colors",
          "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-50",
          c,
        ),
      )}
    >
      {composeRenderProps(children, (kids) => (
        <>
          {kids}
          {showChevron ? (
            <ChevronDown aria-hidden className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo group-data-[expanded]/collapsible:rotate-180" />
          ) : null}
        </>
      ))}
    </AriaButton>
  )
}

/** The content that expands and collapses with a smooth height animation. Searchable with the browser's find (hidden="until-found"). */
export function CollapsibleContent({ className, children, ...props }: DisclosurePanelProps) {
  return (
    <DisclosurePanel
      {...props}
      className={composeRenderProps(className, (c) =>
        cn("h-(--disclosure-panel-height) overflow-clip transition-[height,opacity] duration-300 ease-out-expo group-data-[expanded]/collapsible:opacity-100 opacity-0", c),
      )}
    >
      {children}
    </DisclosurePanel>
  )
}
`;export{e as default};