var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosurePanel, composeRenderProps, type DisclosureProps } from "react-aria-components"
import { BrainCircuit, ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { useElapsed } from "@/components/ui/tool-call-card"

export interface ReasoningStep {
  id: string
  /** Short headline of the step, e.g. "Comparing the two invoices". */
  title: string
  /** Optional longer thought shown under the title. */
  detail?: string
}

export interface ReasoningTraceProps extends Omit<DisclosureProps, "children"> {
  steps: ReasoningStep[]
  /** True while the model is still thinking: shimmering label, live timer, last step pulsing. */
  thinking?: boolean
  /** Final thinking time in seconds. While thinking, a live counter runs from mount (or \`startedAt\`). */
  durationSec?: number
  startedAt?: number
  /** Label while thinking. Default "Thinking". */
  thinkingLabel?: string
}

/**
 * A collapsible "Thought for 12s" disclosure for a model's reasoning. While thinking the label shimmers, a timer runs
 * and the newest step previews inline; expanded, steps stream onto a rail. Collapsed by default so answers stay focused.
 */
export function ReasoningTrace({ steps, thinking = false, durationSec, startedAt, thinkingLabel = "Thinking", className, ...props }: ReasoningTraceProps) {
  const elapsed = useElapsed(thinking, startedAt, 1000)
  const secs = durationSec ?? Math.max(1, Math.round(elapsed / 1000))
  const last = steps[steps.length - 1]

  return (
    <Disclosure {...props} className={composeRenderProps(className, (c) => cn("group/reasoning w-full", c))}>
      <AriaButton
        slot="trigger"
        className="-mx-1.5 flex max-w-full cursor-default items-center gap-2 rounded-lg px-1.5 py-1 text-left text-sm outline-none transition-colors data-[hovered]:bg-muted/60 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
      >
        <span aria-hidden className={cn("relative flex size-5 shrink-0 items-center justify-center text-muted-foreground", thinking && "text-foreground")}>
          <BrainCircuit className="size-4" />
          {thinking ? <span className="absolute inset-0 animate-ping-slow rounded-full bg-primary/15" /> : null}
        </span>
        {thinking ? (
          <ShimmerText className="shrink-0 font-medium">{thinkingLabel}</ShimmerText>
        ) : (
          <span className="shrink-0 font-medium text-muted-foreground group-data-[hovered]:text-foreground">Thought for {secs}s</span>
        )}
        {thinking ? <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{secs}s</span> : null}
        {thinking && last ? (
          <span key={last.id} className="min-w-0 animate-fade-in truncate text-sm text-muted-foreground group-data-[expanded]/reasoning:hidden">
            <span aria-hidden className="mr-2 text-muted-foreground/40">·</span>
            {last.title}
          </span>
        ) : null}
        <ChevronRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo group-data-[expanded]/reasoning:rotate-90" />
      </AriaButton>
      <DisclosurePanel className="h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 ease-out-expo">
        <ol className="relative ml-2.5 mt-1.5 flex flex-col gap-3 border-l pb-1 pl-5" aria-live={thinking ? "polite" : undefined}>
          {steps.map((s, i) => {
            const active = thinking && i === steps.length - 1
            return (
              <li key={s.id} className="relative animate-slide-in-top">
                <span
                  aria-hidden
                  className={cn(
                    "absolute -left-[24.5px] top-[7px] size-[9px] rounded-full border-2 border-background bg-muted-foreground/40",
                    active && "bg-primary shadow-[0_0_0_3px_color-mix(in_oklch,var(--primary)_20%,transparent)]",
                  )}
                />
                <p className="text-sm font-medium leading-6">{active ? <ShimmerText>{s.title}</ShimmerText> : s.title}</p>
                {s.detail ? <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{s.detail}</p> : null}
              </li>
            )
          })}
          {!thinking && steps.length ? (
            <li className="relative text-[13px] text-muted-foreground">
              <span aria-hidden className="absolute -left-[24.5px] top-[5px] size-[9px] rounded-full border-2 border-background bg-success" />
              Done
            </li>
          ) : null}
        </ol>
      </DisclosurePanel>
    </Disclosure>
  )
}
`;export{e as default};