var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type ChangeTone = "positive" | "negative" | "neutral"
export type ChangeKind = "changed" | "added" | "removed"

export interface FieldChange {
  /** Stable key; defaults to the field name. */
  id?: string
  /** The field's label, e.g. "Stage". */
  field: string
  /** Old value. Omit for an added row. */
  from?: React.ReactNode
  /** New value. Omit for a removed row. */
  to?: React.ReactNode
  /** Colour of the new value: positive (success), negative (destructive) or neutral (default). */
  tone?: ChangeTone
  /** Inferred from \`from\`/\`to\` when omitted. */
  kind?: ChangeKind
}

export const kindOf = (c: FieldChange): ChangeKind => c.kind ?? (c.from == null ? "added" : c.to == null ? "removed" : "changed")

/** "3 changes · 1 added · 1 removed": a one-line count of a change list. */
export function summarizeChanges(changes: FieldChange[]) {
  const n = { changed: 0, added: 0, removed: 0 }
  for (const c of changes) n[kindOf(c)]++
  return [n.changed && \`\${n.changed} \${n.changed === 1 ? "change" : "changes"}\`, n.added && \`\${n.added} added\`, n.removed && \`\${n.removed} removed\`].filter(Boolean).join(" · ")
}

const toneText: Record<ChangeTone, string> = { positive: "text-success", negative: "text-destructive", neutral: "text-foreground" }

export const changePreviewVariants = cva("text-[13px] leading-snug", {
  variants: {
    variant: {
      inline: "flex flex-wrap items-baseline gap-x-5 gap-y-1.5",
      stacked: "grid grid-cols-[minmax(5.5rem,max-content)_minmax(0,1fr)] gap-x-4 overflow-hidden rounded-lg border bg-card",
    },
  },
  defaultVariants: { variant: "stacked" },
})

export interface ChangePreviewProps extends Omit<React.ComponentProps<"div">, "children">, VariantProps<typeof changePreviewVariants> {
  changes: FieldChange[]
  /** A line under the list. Pass \`true\` for an automatic count ("2 changes · 1 added"). */
  summary?: React.ReactNode
}

function Value({ change }: { change: FieldChange }) {
  const kind = kindOf(change)
  const tone = change.tone ?? (kind === "removed" ? "negative" : kind === "added" ? "positive" : "neutral")
  if (kind === "added")
    return (
      <span className="inline-flex flex-wrap items-baseline gap-1.5">
        <span className="rounded bg-success/12 px-1 text-[10.5px] font-semibold uppercase tracking-wide text-success">Added</span>
        <ins className={cn("font-medium no-underline", toneText[tone])}>{change.to}</ins>
      </span>
    )
  if (kind === "removed")
    return (
      <span className="inline-flex flex-wrap items-baseline gap-1.5">
        <span className="rounded bg-destructive/10 px-1 text-[10.5px] font-semibold uppercase tracking-wide text-destructive">Removed</span>
        <del className="text-muted-foreground decoration-muted-foreground/70">{change.from}</del>
      </span>
    )
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
      <del className="text-muted-foreground decoration-muted-foreground/70">{change.from}</del>
      <ArrowRight aria-hidden className="size-3 shrink-0 self-center text-muted-foreground/70" />
      <span className="sr-only">to</span>
      <ins className={cn("font-semibold no-underline", toneText[tone])}>{change.to}</ins>
    </span>
  )
}

/**
 * A compact list of field changes: field, old value struck through, arrow, new value (tinted by \`tone\`), plus added and
 * removed rows. \`variant="inline"\` flows on one wrapping line; \`stacked\` is a small two-column table.
 */
export function ChangePreview({ changes, summary, variant, className, ...props }: ChangePreviewProps) {
  const v = variant ?? "stacked"
  const line = summary === true ? summarizeChanges(changes) : summary
  return (
    <div data-slot="change-preview" className={cn("flex min-w-0 flex-col gap-2", className)} {...props}>
      <dl className={changePreviewVariants({ variant: v })}>
        {changes.map((c, i) =>
          v === "inline" ? (
            <div key={c.id ?? c.field} className="flex min-w-0 items-baseline gap-1.5">
              <dt className="shrink-0 text-muted-foreground">{c.field}</dt>
              <dd className="min-w-0">
                <Value change={c} />
              </dd>
            </div>
          ) : (
            <div key={c.id ?? c.field} className={cn("col-span-2 grid grid-cols-subgrid items-baseline px-3 py-2", i > 0 && "border-t", kindOf(c) === "added" && "bg-success/[0.04]", kindOf(c) === "removed" && "bg-destructive/[0.03]")}>
              <dt className="text-muted-foreground">{c.field}</dt>
              <dd className="min-w-0">
                <Value change={c} />
              </dd>
            </div>
          ),
        )}
      </dl>
      {line ? <p className="text-xs text-muted-foreground">{line}</p> : null}
    </div>
  )
}
`;export{e as default};