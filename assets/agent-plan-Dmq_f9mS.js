var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosurePanel } from "react-aria-components"
import { Check, ChevronRight, Minus, RotateCcw, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { formatDuration, useElapsed } from "@/components/ui/tool-call-card"

export type PlanStepStatus = "queued" | "running" | "done" | "failed" | "skipped"

export interface PlanStep {
  id: string
  title: string
  status: PlanStepStatus
  /** Secondary line: what happened, why it failed or was skipped. */
  detail?: string
  /** Final duration for finished steps. */
  durationMs?: number
  /** When a running step started (for the live timer). */
  startedAt?: number
  substeps?: PlanStep[]
}

export interface AgentPlanProps extends Omit<React.ComponentProps<"div">, "title"> {
  steps: PlanStep[]
  /** Heading, e.g. the goal. Default "Plan". */
  title?: React.ReactNode
  /** When the run started, for the total elapsed timer. */
  startedAt?: number
  /** Final total duration once the run has finished. */
  durationMs?: number
  /** Adds a Retry button on failed steps. */
  onRetry?: (step: PlanStep) => void
}

function StatusIcon({ status, small }: { status: PlanStepStatus; small?: boolean }) {
  const size = small ? "size-4" : "size-5"
  const label = { queued: "Queued", running: "In progress", done: "Done", failed: "Failed", skipped: "Skipped" }[status]
  return (
    <span role="img" aria-label={label} className={cn("relative flex shrink-0 items-center justify-center rounded-full bg-background [&_svg]:size-3", size)}>
      {status === "queued" ? <span className="size-full rounded-full border-[1.5px] border-dashed border-muted-foreground/45" /> : null}
      {status === "running" ? (
        <>
          <span className="absolute inset-0 rounded-full border-[1.5px] border-info/25" />
          <span className="absolute inset-0 animate-spin rounded-full border-[1.5px] border-transparent border-t-info [animation-duration:0.9s]" />
          <span className="size-1.5 rounded-full bg-info" />
        </>
      ) : null}
      {status === "done" ? <span className="flex size-full animate-zoom-in items-center justify-center rounded-full bg-success text-success-foreground"><Check strokeWidth={3} /></span> : null}
      {status === "failed" ? <span className="flex size-full items-center justify-center rounded-full bg-destructive text-destructive-foreground"><X strokeWidth={3} /></span> : null}
      {status === "skipped" ? <span className="flex size-full items-center justify-center rounded-full bg-muted text-muted-foreground"><Minus strokeWidth={3} /></span> : null}
    </span>
  )
}

function StepTime({ step }: { step: PlanStep }) {
  const elapsed = useElapsed(step.status === "running", step.startedAt, 200)
  const ms = step.durationMs ?? (step.status === "running" ? elapsed : undefined)
  if (ms === undefined) return null
  return <span className={cn("shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground", step.status === "running" && "text-info")}>{formatDuration(ms)}</span>
}

function StepRow({ step, onRetry, small }: { step: PlanStep; onRetry?: (s: PlanStep) => void; small?: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-2">
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "leading-5",
            small ? "text-[13px]" : "text-sm font-medium",
            step.status === "queued" && "text-muted-foreground",
            step.status === "skipped" && "text-muted-foreground line-through decoration-muted-foreground/50",
          )}
        >
          {step.title}
        </p>
        {step.detail ? <p className={cn("mt-0.5 text-[13px] leading-snug text-muted-foreground", step.status === "failed" && "text-destructive")}>{step.detail}</p> : null}
        {step.status === "failed" && onRetry ? (
          <Button size="xs" variant="outline" className="mt-2" onPress={() => onRetry(step)}><RotateCcw /> Retry step</Button>
        ) : null}
      </div>
      <StepTime step={step} />
    </div>
  )
}

/** Opens by itself when its step starts running or fails, and stays under the person's control otherwise. */
function SubstepDisclosure({ status, children }: { status: PlanStepStatus; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(status === "running" || status === "failed")
  React.useEffect(() => {
    if (status === "running" || status === "failed") setOpen(true)
  }, [status])
  return (
    <Disclosure isExpanded={open} onExpandedChange={setOpen} className="group/sub min-w-0 flex-1">
      {children}
    </Disclosure>
  )
}

/**
 * A live checklist of an agent's plan: queued, running, done, failed and skipped steps on a rail that fills as work
 * completes, nested sub-steps, per-step and total timing, and an optional Retry on failures. Announces changes politely.
 */
export function AgentPlan({ steps, title = "Plan", startedAt, durationMs, onRetry, className, ...props }: AgentPlanProps) {
  const done = steps.filter((s) => s.status === "done" || s.status === "skipped").length
  const running = steps.some((s) => s.status === "running")
  const failed = steps.some((s) => s.status === "failed")
  const total = useElapsed(running, startedAt, 1000)
  const totalMs = durationMs ?? (startedAt ? total : undefined)
  const current = steps.find((s) => s.status === "running")

  return (
    <div data-slot="agent-plan" className={cn("w-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <div className="flex items-center gap-3 px-4 pb-3 pt-3.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-tight">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground" aria-live="polite">
            {failed ? "Stopped on a failed step" : running && current ? \`Working on: \${current.title}\` : done === steps.length ? "All steps complete" : "Waiting to start"}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="text-sm font-medium tabular-nums">{done}<span className="text-muted-foreground">/{steps.length}</span></span>
          {totalMs !== undefined ? <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{formatDuration(totalMs)}</span> : null}
        </div>
      </div>
      <div aria-hidden className="flex gap-1 px-4">
        {steps.map((s) => (
          <span
            key={s.id}
            className={cn(
              "h-1 flex-1 rounded-full bg-muted transition-colors duration-500",
              s.status === "done" && "bg-success",
              s.status === "running" && "animate-pulse-soft bg-info",
              s.status === "failed" && "bg-destructive",
              s.status === "skipped" && "bg-muted-foreground/30",
            )}
          />
        ))}
      </div>
      <ol className="px-4 pb-3 pt-3">
        {steps.map((s, i) => {
          const last = i === steps.length - 1
          const hasSubs = !!s.substeps?.length
          return (
            <li key={s.id} className="relative flex gap-3 pb-3 last:pb-0">
              {!last ? (
                <span aria-hidden className={cn("absolute left-[9.5px] top-6 bottom-0 w-px", s.status === "done" || s.status === "skipped" ? "bg-success/50" : "bg-border")} />
              ) : null}
              <StatusIcon status={s.status} />
              {hasSubs ? (
                <SubstepDisclosure status={s.status}>
                  <div className="flex items-start gap-1">
                    <StepRow step={s} onRetry={onRetry} />
                  </div>
                  <AriaButton
                    slot="trigger"
                    className="mt-1 flex cursor-default items-center gap-1 rounded text-xs text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                  >
                    <ChevronRight aria-hidden className="size-3 transition-transform duration-200 group-data-[expanded]/sub:rotate-90" />
                    {s.substeps!.filter((x) => x.status === "done").length} of {s.substeps!.length} sub-steps
                  </AriaButton>
                  <DisclosurePanel className="h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 ease-out-expo">
                    <ol className="mt-2 flex flex-col gap-2 rounded-xl bg-muted/40 p-2.5">
                      {s.substeps!.map((sub) => (
                        <li key={sub.id} className="flex animate-fade-in items-start gap-2.5">
                          <span className="mt-0.5"><StatusIcon status={sub.status} small /></span>
                          <StepRow step={sub} small />
                        </li>
                      ))}
                    </ol>
                  </DisclosurePanel>
                </SubstepDisclosure>
              ) : (
                <StepRow step={s} onRetry={onRetry} />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
`;export{e as default};