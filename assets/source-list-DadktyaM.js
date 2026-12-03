var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink, Meter, ToggleButton as AriaToggleButton } from "react-aria-components"
import { cva } from "class-variance-authority"
import { ArrowUpRight, Database, Eye, EyeOff, FileText, Globe, Mail, Phone, type Icon } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type SourceType = "email" | "call" | "file" | "web" | "record"

/** One piece of evidence behind an AI answer. Shared by SourceList and AiSummaryCard so citation numbers line up. */
export interface AnswerSource {
  /** Stable id; citations refer to it. */
  id: string
  type: SourceType
  title: string
  /** Where it lives: "Gmail", "Aircall", "QuickBooks", "Google Drive", "Senova CRM". */
  system?: string
  /** Who wrote, said or owns it. */
  person?: string
  /** Display date, e.g. "Nov 12". */
  date?: string
  /** ISO date, used for "older than N days" notes. */
  dateTime?: string
  /** The passage the answer used. */
  snippet?: string
  /** Phrase(s) inside the snippet to highlight (case-insensitive). */
  highlight?: string | string[]
  /** 0 to 1: how strongly it supports the answer. */
  relevance?: number
  /** Opens the original. */
  href?: string
}

export const SOURCE_TYPES: Record<SourceType, { label: string; plural: string; icon: Icon }> = {
  email: { label: "Email", plural: "Emails", icon: Mail },
  call: { label: "Call", plural: "Calls", icon: Phone },
  file: { label: "File", plural: "Files", icon: FileText },
  web: { label: "Web page", plural: "Web", icon: Globe },
  record: { label: "Record", plural: "Records", icon: Database },
}

export const sourceTypeIconVariants = cva("grid shrink-0 place-items-center rounded-lg [&_svg]:size-[55%]", {
  variants: {
    type: {
      email: "bg-chart-1/12 text-chart-1",
      call: "bg-chart-2/12 text-chart-2",
      file: "bg-chart-3/14 text-chart-3",
      web: "bg-chart-5/12 text-chart-5",
      record: "bg-muted text-foreground/70",
    },
    size: { sm: "size-5 rounded-md", md: "size-8" },
  },
  defaultVariants: { size: "md" },
})

/** A small tinted tile with the icon for a source type (email, call, file, web page, record). */
export function SourceTypeIcon({ type, size, className }: { type: SourceType; size?: "sm" | "md"; className?: string }) {
  const I = SOURCE_TYPES[type].icon
  return <span aria-hidden className={cn(sourceTypeIconVariants({ type, size }), className)}><I /></span>
}

/** Text with every occurrence of \`highlight\` wrapped in a <mark>. */
export function HighlightedSnippet({ text, highlight, className }: { text: string; highlight?: string | string[]; className?: string }) {
  const terms = (Array.isArray(highlight) ? highlight : highlight ? [highlight] : []).filter(Boolean)
  if (!terms.length) return <span className={className}>{text}</span>
  const re = new RegExp(\`(\${terms.map((t) => t.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")).join("|")})\`, "gi")
  const parts = text.split(re)
  return (
    <span className={className}>
      {parts.map((p, i) => (i % 2 ? <mark key={i} className="rounded-[3px] bg-warning/25 px-0.5 text-foreground">{p}</mark> : <React.Fragment key={i}>{p}</React.Fragment>))}
    </span>
  )
}

/** "Gmail · Priya Shah · Nov 12" */
export function sourceOrigin(s: AnswerSource) {
  return [s.system, s.person, s.date].filter(Boolean).join(" · ")
}

export interface SourceListProps extends Omit<React.ComponentProps<"div">, "title"> {
  sources: AnswerSource[]
  /** Heading (default "Sources"). */
  title?: React.ReactNode
  /** Ids excluded from the next answer (controlled). */
  excluded?: string[]
  defaultExcluded?: string[]
  onExcludedChange?: (ids: string[]) => void
  /** "comfortable" (default) shows snippets and relevance; "compact" is one tight row per source. */
  density?: "comfortable" | "compact"
  /** Hide the type filter. */
  hideFilter?: boolean
  /** Hide the exclude toggles (read-only list). */
  readOnly?: boolean
  /** Highlight one item, e.g. while its citation chip is hovered. */
  activeId?: string | null
  /** Prefix for item element ids (\`\${idPrefix}-\${source.id}\`), so citations can scroll to them. */
  idPrefix?: string
  /** Called when a source's title is pressed and it has no href. */
  onOpenSource?: (source: AnswerSource) => void
}

/**
 * The sources behind an answer: type icon, title, origin (system, person, date), a snippet with the matched phrase highlighted and a relevance bar.
 * Filter by type and exclude items from the next answer. Numbers follow the \`sources\` order, so they match AiSummaryCard's citation chips.
 */
export function SourceList({
  sources,
  title = "Sources",
  excluded: excludedProp,
  defaultExcluded = [],
  onExcludedChange,
  density = "comfortable",
  hideFilter,
  readOnly,
  activeId,
  idPrefix = "source",
  onOpenSource,
  className,
  ...props
}: SourceListProps) {
  const [inner, setInner] = React.useState(defaultExcluded)
  const excluded = excludedProp ?? inner
  const setExcluded = (ids: string[]) => {
    if (excludedProp === undefined) setInner(ids)
    onExcludedChange?.(ids)
  }
  const toggle = (id: string, on: boolean) => setExcluded(on ? [...excluded.filter((x) => x !== id), id] : excluded.filter((x) => x !== id))

  const [filter, setFilter] = React.useState<"all" | SourceType>("all")
  const types = (Object.keys(SOURCE_TYPES) as SourceType[]).filter((t) => sources.some((s) => s.type === t))
  const shown = sources.map((s, i) => ({ s, n: i + 1 })).filter(({ s }) => filter === "all" || s.type === filter)
  const excludedCount = sources.filter((s) => excluded.includes(s.id)).length
  const compact = density === "compact"

  return (
    <div data-slot="source-list" className={cn("@container/sources flex w-full min-w-0 flex-col gap-3", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          {title}
          <span className="font-normal tabular-nums text-muted-foreground">{sources.length}</span>
        </h3>
        {!hideFilter && types.length > 1 ? (
          <ToggleGroup
            aria-label="Filter sources by type"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[filter]}
            onSelectionChange={(keys) => setFilter(([...keys][0] as "all" | SourceType) ?? "all")}
            variant="soft"
            size="sm"
            className="ml-auto flex-wrap rounded-lg bg-muted p-0.5"
          >
            <ToggleGroupItem id="all" className="h-7 px-2">All</ToggleGroupItem>
            {types.map((t) => {
              const I = SOURCE_TYPES[t].icon
              const count = sources.filter((s) => s.type === t).length
              return (
                <ToggleGroupItem key={t} id={t} aria-label={\`\${SOURCE_TYPES[t].plural} (\${count})\`} className="h-7 gap-1 px-2">
                  <I className="size-3.5" />
                  <span className="hidden @[500px]/sources:inline">{SOURCE_TYPES[t].plural}</span>
                  <span className="tabular-nums opacity-60">{count}</span>
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        ) : null}
      </div>

      <ol className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card" aria-label={typeof title === "string" ? title : "Sources"}>
        {shown.map(({ s, n }) => {
          const off = excluded.includes(s.id)
          const pct = Math.round((s.relevance ?? 0) * 100)
          const titleCls = cn(
            "rounded-sm text-left text-sm font-medium leading-snug outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            off ? "text-muted-foreground line-through decoration-muted-foreground/50" : "text-foreground data-[hovered]:underline",
          )
          return (
            <li
              key={s.id}
              id={\`\${idPrefix}-\${s.id}\`}
              data-active={activeId === s.id || undefined}
              data-excluded={off || undefined}
              className={cn(
                "group/src relative flex scroll-m-3 transition-colors duration-300 data-[active]:bg-info/[0.07]",
                compact ? "items-center gap-2.5 px-3 py-2" : "gap-3 px-3 py-3 sm:px-4",
              )}
            >
              <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-info opacity-0 transition-opacity group-data-[active]/src:opacity-100" />
              <div className={cn("flex shrink-0 items-center", compact ? "gap-2" : "flex-col gap-1.5")}>
                <SourceTypeIcon type={s.type} size={compact ? "sm" : "md"} className={cn("transition-opacity", off && "opacity-40")} />
                <span
                  aria-label={\`Source \${n}\`}
                  className={cn(
                    "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-md bg-muted px-1 text-[11px] font-semibold tabular-nums text-muted-foreground transition-colors",
                    "group-data-[active]/src:bg-info group-data-[active]/src:text-info-foreground",
                    compact && "order-first",
                  )}
                >
                  {n}
                </span>
              </div>
              <div className={cn("min-w-0 flex-1 transition-opacity", off && "opacity-60")}>
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    {s.href ? (
                      <AriaLink href={s.href} target="_blank" rel="noopener noreferrer" className={cn(titleCls, "cursor-pointer")}>
                        {s.title}
                        <ArrowUpRight aria-hidden className="ml-0.5 inline size-3.5 align-[-2px] text-muted-foreground" />
                      </AriaLink>
                    ) : onOpenSource ? (
                      <Button variant="link" onPress={() => onOpenSource(s)} className={cn(titleCls, "h-auto whitespace-normal p-0 font-medium text-foreground")}>{s.title}</Button>
                    ) : (
                      <span className={titleCls}>{s.title}</span>
                    )}
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                      <span className="sr-only">{SOURCE_TYPES[s.type].label} from </span>
                      {sourceOrigin(s)}
                    </div>
                  </div>
                  {!readOnly ? (
                    <AriaToggleButton
                      isSelected={off}
                      onChange={(v) => toggle(s.id, v)}
                      aria-label={off ? \`Include \${s.title} in the next answer\` : \`Exclude \${s.title} from the next answer\`}
                      className={cn(
                        "inline-flex h-7 shrink-0 cursor-default items-center gap-1 rounded-md border px-2 text-xs font-medium outline-none transition-colors",
                        "border-transparent text-muted-foreground data-[hovered]:border-border data-[hovered]:bg-accent data-[hovered]:text-foreground",
                        "data-[selected]:border-border data-[selected]:bg-muted data-[selected]:text-foreground",
                        "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-3.5",
                      )}
                    >
                      {off ? <EyeOff /> : <Eye />}
                      <span className={cn(!off && "hidden @[480px]/sources:inline")}>{off ? "Excluded" : "Exclude"}</span>
                    </AriaToggleButton>
                  ) : null}
                </div>
                {s.snippet && !compact ? (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                    <HighlightedSnippet text={s.snippet} highlight={s.highlight} />
                  </p>
                ) : null}
                {s.relevance != null && !compact ? (
                  <Meter value={pct} aria-label={\`Relevance of source \${n}\`} className="mt-2 flex items-center gap-2">
                    {({ percentage }) => (
                      <>
                        <span className="h-1 w-24 overflow-hidden rounded-full bg-muted">
                          <span
                            className={cn("block h-full rounded-full transition-[width] duration-500", off ? "bg-muted-foreground/40" : percentage >= 70 ? "bg-info" : percentage >= 40 ? "bg-info/65" : "bg-info/40")}
                            style={{ width: \`\${percentage}%\` }}
                          />
                        </span>
                        <span className="text-[11px] tabular-nums text-muted-foreground">{pct}% match</span>
                      </>
                    )}
                  </Meter>
                ) : null}
              </div>
            </li>
          )
        })}
        {shown.length === 0 ? <li className="px-4 py-6 text-center text-sm text-muted-foreground">No sources of this type.</li> : null}
      </ol>

      {!readOnly && excludedCount > 0 ? (
        <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          <EyeOff className="size-3.5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="font-medium text-foreground">{excludedCount} excluded</span> · not used the next time this answer is generated.
          </span>
          <Button variant="link" size="xs" onPress={() => setExcluded([])} className="text-xs">Include all</Button>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};