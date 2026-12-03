var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowUpRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

export interface CitationSource {
  /** Page title. */
  title: string
  /** Full URL. */
  url: string
  /** Display site, e.g. "fieldnote.io". Defaults to the URL's host. */
  site?: string
  /** A short quote from the page that supports the claim. */
  snippet?: string
  /** Published date label, e.g. "Mar 4, 2026". */
  date?: string
  /** Replaces the generated site mark (e.g. a favicon <img>). */
  icon?: React.ReactNode
}

const TONES = [
  "bg-chart-1/15 text-chart-1",
  "bg-chart-2/15 text-chart-2",
  "bg-chart-3/15 text-chart-3",
  "bg-chart-4/20 text-[color-mix(in_oklch,var(--chart-4)_70%,var(--foreground))]",
  "bg-chart-5/15 text-chart-5",
]

const hostOf = (s: CitationSource) => {
  if (s.site) return s.site
  try { return new URL(s.url).hostname.replace(/^www\\./, "") } catch { return s.url }
}

/** A small square mark for a source: its icon, or the site's initial in a colour derived from the domain. */
export function SourceMark({ source, className }: { source: CitationSource; className?: string }) {
  const host = hostOf(source)
  let h = 0
  for (const c of host) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return (
    <span aria-hidden className={cn("flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-[4px] text-[9px] font-bold uppercase", !source.icon && TONES[h % TONES.length], className)}>
      {source.icon ?? host[0]}
    </span>
  )
}

function SourcePreview({ index, source }: { index: number; source: CitationSource }) {
  return (
    <>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <SourceMark source={source} />
        <span className="truncate font-medium text-foreground/80">{hostOf(source)}</span>
        {source.date ? <><span aria-hidden>·</span><span className="shrink-0">{source.date}</span></> : null}
        <span className="ml-auto shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] tabular-nums">[{index}]</span>
      </div>
      <AriaLink
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group/src mt-2 block rounded-sm font-semibold leading-snug tracking-tight text-foreground outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
      >
        {source.title}
        <ArrowUpRight aria-hidden className="ml-1 inline size-3.5 align-[-2px] text-muted-foreground transition-transform group-data-[hovered]/src:-translate-y-px group-data-[hovered]/src:translate-x-px" />
      </AriaLink>
      {source.snippet ? (
        <p className="mt-2 border-l-2 border-primary/40 pl-2.5 text-[13px] leading-relaxed text-muted-foreground">{source.snippet}</p>
      ) : null}
    </>
  )
}

export interface CitationProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The number shown in the chip (1-based). */
  index: number
  source: CitationSource
  /** Show the site name next to the number. */
  showSite?: boolean
}

/**
 * An inline numbered source chip that sits in running text. Hover, focus or long press opens a card with the site,
 * title, date and a supporting snippet; it's a real link, so Enter opens the source.
 */
export function Citation({ index, source, showSite, className, ...props }: CitationProps) {
  return (
    <span data-slot="citation" className={cn("inline-flex align-baseline", className)} {...props}>
      <HoverCardTrigger delay={250} closeDelay={200}>
        <AriaLink
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={\`Source \${index}: \${source.title}\`}
          className={cn(
            "relative -top-[0.1em] mx-0.5 inline-flex h-[1.3em] min-w-[1.3em] cursor-pointer items-center justify-center gap-1 rounded-md bg-muted px-1 text-[0.72em] font-semibold tabular-nums text-muted-foreground no-underline outline-none transition-colors",
            "data-[hovered]:bg-primary data-[hovered]:text-primary-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
          )}
        >
          {showSite ? <span className="max-w-24 truncate font-medium">{hostOf(source)}</span> : null}
          {index}
        </AriaLink>
        <HoverCardContent placement="top" className="w-80">
          <SourcePreview index={index} source={source} />
        </HoverCardContent>
      </HoverCardTrigger>
    </span>
  )
}

export interface SourcesListProps extends Omit<React.ComponentProps<"div">, "title"> {
  sources: CitationSource[]
  /** "cards" (a scrollable row of tiles) or "list" (numbered rows). Default "cards". */
  variant?: "cards" | "list"
  /** Heading. Default "Sources". */
  title?: React.ReactNode
}

/** The sources behind an answer, numbered to match its Citation chips, as a row of cards or a compact list. Every item is a link. */
export function SourcesList({ sources, variant = "cards", title = "Sources", className, ...props }: SourcesListProps) {
  return (
    <div data-slot="sources-list" className={cn("w-full", className)} {...props}>
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="flex -space-x-1">
          {sources.slice(0, 4).map((s) => <SourceMark key={s.url} source={s} className="ring-2 ring-background" />)}
        </span>
        {title} <span className="tabular-nums">· {sources.length}</span>
      </div>
      {variant === "cards" ? (
        <ol className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-2">
          {sources.map((s, i) => (
            <li key={s.url}>
              <AriaLink
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full cursor-pointer flex-col gap-2 rounded-xl border bg-card p-3 outline-none transition-[background-color,border-color,transform] data-[hovered]:-translate-y-px data-[hovered]:border-foreground/20 data-[hovered]:bg-muted/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                <span className="break-words text-[13px] font-medium leading-snug">{s.title}</span>
                <span className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                  <SourceMark source={s} />
                  <span className="truncate" title={hostOf(s)}>{hostOf(s)}</span>
                  <span className="ml-auto font-mono text-[10px] tabular-nums">{i + 1}</span>
                </span>
              </AriaLink>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="flex flex-col divide-y rounded-xl border bg-card">
          {sources.map((s, i) => (
            <li key={s.url}>
              <AriaLink
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex cursor-pointer items-start gap-3 px-3 py-2.5 outline-none transition-colors first:rounded-t-xl data-[hovered]:bg-muted/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
              >
                <span className="mt-0.5 w-4 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-medium">{s.title}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <SourceMark source={s} /> {hostOf(s)}{s.date ? \` · \${s.date}\` : ""}
                  </span>
                </span>
                <ArrowUpRight aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              </AriaLink>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
`;export{e as default};