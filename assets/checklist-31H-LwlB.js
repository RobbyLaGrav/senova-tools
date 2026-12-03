var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Disclosure, DisclosurePanel, DisclosureGroup, Button as AriaButton, CheckboxField, CheckboxButton, ProgressBar, type Key } from "react-aria-components"
import { Check, ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface ChecklistItem {
  id: Key
  title: string
  /** Detail shown when the step is expanded. */
  description?: React.ReactNode
  /** Call to action inside the expanded step, e.g. <Button>Connect inbox</Button>. */
  action?: React.ReactNode
  /** Estimated time, e.g. "2 min". */
  duration?: string
  completed?: boolean
}

export interface ChecklistProps extends Omit<React.ComponentProps<"div">, "title" | "onChange"> {
  items: ChecklistItem[]
  title?: React.ReactNode
  description?: React.ReactNode
  /** Controlled completed ids. Uncontrolled uses each item's \`completed\`. */
  completedKeys?: Set<Key>
  onCompletedChange?: (keys: Set<Key>) => void
  /** Initially expanded step. Defaults to the first incomplete one. */
  defaultExpandedKey?: Key
  /** Let users tick steps themselves. Default true. */
  allowToggle?: boolean
}

/**
 * Onboarding checklist: progress header, steps that strike through when done, and expandable detail with a CTA
 * (React Aria Disclosure, one open at a time). Control completion with \`completedKeys\` + \`onCompletedChange\`.
 */
export function Checklist({ items, title = "Get started", description, completedKeys, onCompletedChange, defaultExpandedKey, allowToggle = true, className, ...props }: ChecklistProps) {
  const [inner, setInner] = React.useState<Set<Key>>(() => new Set(items.filter((i) => i.completed).map((i) => i.id)))
  const done = completedKeys ?? inner
  const set = (id: Key, v: boolean) => {
    const next = new Set(done)
    if (v) next.add(id)
    else next.delete(id)
    if (!completedKeys) setInner(next)
    onCompletedChange?.(next)
  }
  const firstOpen = defaultExpandedKey ?? items.find((i) => !done.has(i.id))?.id
  const count = items.filter((i) => done.has(i.id)).length

  return (
    <div data-slot="checklist" className={cn("overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <div className="flex flex-col gap-3 border-b p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold tracking-tight">{title}</h3>
            {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
          </div>
          <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
            <span className="text-foreground">{count}</span> / {items.length}
          </span>
        </div>
        <ProgressBar aria-label="Checklist progress" value={count} maxValue={items.length} className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          {({ percentage }) => <div className="h-full rounded-full bg-gradient-to-r from-brand-from to-brand-to transition-[width] duration-500 ease-out-expo" style={{ width: \`\${percentage}%\` }} />}
        </ProgressBar>
      </div>
      <DisclosureGroup defaultExpandedKeys={firstOpen != null ? [firstOpen] : []} className="flex flex-col p-2">
        {items.map((it) => {
          const isDone = done.has(it.id)
          return (
            <Disclosure key={it.id} id={it.id} className="group rounded-xl transition-colors data-[expanded]:bg-muted/50">
              <div className="flex items-center gap-3 px-3 py-2.5">
                <CheckboxField isSelected={isDone} onChange={(v) => set(it.id, v)} isReadOnly={!allowToggle} aria-label={\`Mark “\${it.title}” \${isDone ? "incomplete" : "complete"}\`}>
                  <CheckboxButton className="group/cb flex outline-none">
                    {({ isSelected }) => (
                      <span
                        className={cn(
                          "flex size-5 items-center justify-center rounded-full border-[1.5px] transition-all duration-200",
                          isSelected ? "border-success bg-success text-success-foreground" : "border-muted-foreground/40 border-dashed bg-background group-data-[hovered]/cb:border-foreground/50",
                          "group-data-[focus-visible]/cb:ring-[3px] group-data-[focus-visible]/cb:ring-ring",
                        )}
                      >
                        {isSelected ? <Check className="size-3 animate-zoom-in" strokeWidth={3} /> : null}
                      </span>
                    )}
                  </CheckboxButton>
                </CheckboxField>
                <AriaButton
                  slot="trigger"
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left text-sm outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <span className={cn("flex-1 truncate font-medium transition-colors", isDone && "text-muted-foreground line-through decoration-muted-foreground/50")}>{it.title}</span>
                  {it.duration && !isDone ? <span className="shrink-0 text-xs text-muted-foreground">{it.duration}</span> : null}
                  <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[expanded]:rotate-180" />
                </AriaButton>
              </div>
              <DisclosurePanel className="h-[var(--disclosure-panel-height)] overflow-clip transition-[height] duration-200 ease-out-expo motion-reduce:transition-none">
                <div className="flex flex-col items-start gap-3 pb-3.5 pl-11 pr-4 text-sm text-muted-foreground">
                  {it.description}
                  {it.action}
                </div>
              </DisclosurePanel>
            </Disclosure>
          )
        })}
      </DisclosureGroup>
    </div>
  )
}
`;export{e as default};