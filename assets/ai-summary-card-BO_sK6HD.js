var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink, ToggleButton as AriaToggleButton } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowUpRight, Clock, RefreshCw, ThumbsDown, ThumbsUp } from "@/components/ui/icons"
import { cn, scrollWithin } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { CopyButton } from "@/components/ui/copy-button"
import { HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Popover } from "@/components/ui/popover"
import { AssistantMark } from "@/components/ui/provenance-tag"
import { SkeletonText } from "@/components/ui/skeleton"
import { SourceList, SourceTypeIcon, SOURCE_TYPES, HighlightedSnippet, sourceOrigin, type AnswerSource } from "@/components/ui/source-list"
import { StreamingText } from "@/components/ui/streaming-text"
import { TextArea } from "@/components/ui/text-field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { toast } from "@/components/ui/toast"

export type { AnswerSource } from "@/components/ui/source-list"

/** One bullet of a summary and the ids of the sources that back it. */
export interface SummaryPoint {
  id: string
  text: string
  /** Source ids, in the order the chips should appear. */
  citations: string[]
}

export type SummaryFeedback = { rating: "up" | "down"; reasons?: string[]; comment?: string }

export const aiSummaryCardVariants = cva("w-full min-w-0 rounded-2xl text-card-foreground", {
  variants: {
    variant: {
      card: "border bg-card shadow-xs",
      inset: "border border-info/20 bg-info/[0.035]",
    },
  },
  defaultVariants: { variant: "card" },
})

const FEEDBACK_REASONS = ["Inaccurate", "Missing something", "Out of date", "Wrong sources"]

function formatAgo(ms: number) {
  const s = Math.max(0, ms / 1000)
  if (s < 45) return "just now"
  const m = Math.round(s / 60)
  if (m < 60) return \`\${m} min ago\`
  const h = Math.round(m / 60)
  if (h < 24) return \`\${h} h ago\`
  const d = Math.round(h / 24)
  return \`\${d} day\${d === 1 ? "" : "s"} ago\`
}

const toMs = (t: Date | string | number) => (t instanceof Date ? t.getTime() : typeof t === "number" ? t : Date.parse(t))

export interface SummaryCitationProps {
  /** 1-based number, matching the source's position in the list. */
  index: number
  source: AnswerSource
  /** Press the chip (e.g. reveal the source in a list). Without it the chip links to \`source.href\`. */
  onPress?: () => void
  onHoverChange?: (hovered: boolean) => void
  className?: string
}

/** A numbered citation chip. Hover or focus previews the source (title, snippet, where it came from). */
export function SummaryCitation({ index, source, onPress, onHoverChange, className }: SummaryCitationProps) {
  const chip = cn(
    "relative -top-px mx-0.5 inline-flex h-[18px] min-w-[18px] cursor-pointer items-center justify-center rounded-md bg-muted px-1 align-middle text-[11px] font-semibold tabular-nums text-muted-foreground no-underline outline-none transition-colors",
    "data-[hovered]:bg-info data-[hovered]:text-info-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
    className,
  )
  const label = \`Source \${index}: \${source.title}\`
  const hover = { onHoverStart: () => onHoverChange?.(true), onHoverEnd: () => onHoverChange?.(false) }
  return (
    <HoverCardTrigger delay={250} closeDelay={150}>
      {onPress || !source.href ? (
        <AriaButton aria-label={label} onPress={onPress} {...hover} className={chip}>{index}</AriaButton>
      ) : (
        <AriaLink href={source.href} target="_blank" rel="noopener noreferrer" aria-label={label} {...hover} className={chip}>{index}</AriaLink>
      )}
      <HoverCardContent placement="top" className="w-80 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <SourceTypeIcon type={source.type} size="sm" />
          <span className="min-w-0 truncate">{sourceOrigin(source) || SOURCE_TYPES[source.type].label}</span>
          <span className="ml-auto shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] tabular-nums">[{index}]</span>
        </div>
        {source.href ? (
          <AriaLink href={source.href} target="_blank" rel="noopener noreferrer" className="mt-2 block cursor-pointer rounded-sm font-semibold leading-snug tracking-tight outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
            {source.title}
            <ArrowUpRight aria-hidden className="ml-1 inline size-3.5 align-[-2px] text-muted-foreground" />
          </AriaLink>
        ) : (
          <div className="mt-2 font-semibold leading-snug tracking-tight">{source.title}</div>
        )}
        {source.snippet ? (
          <p className="mt-2 border-l-2 border-info/40 pl-2.5 text-[13px] leading-relaxed text-muted-foreground">
            <HighlightedSnippet text={source.snippet} highlight={source.highlight} />
          </p>
        ) : null}
      </HoverCardContent>
    </HoverCardTrigger>
  )
}

export interface AiSummaryCardProps extends Omit<React.ComponentProps<"section">, "title">, VariantProps<typeof aiSummaryCardVariants> {
  /** Heading (default "Summary"). */
  title?: React.ReactNode
  /** What it summarises, shown next to the heading (e.g. the account name). */
  subject?: React.ReactNode
  points: SummaryPoint[]
  /** Every source the points may cite; numbers follow this order. */
  sources: AnswerSource[]
  /** When this summary was generated. */
  generatedAt: Date | string | number
  /**
   * Make a fresh summary. Return the new points (or a promise of them); the card shows a thinking state, then reveals them like a stream.
   * Return nothing to replay the current points.
   */
  onRegenerate?: () => SummaryPoint[] | void | Promise<SummaryPoint[] | void>
  /** Called with thumbs up, or thumbs down plus any reasons and comment. */
  onFeedback?: (feedback: SummaryFeedback) => void
  /** Show a note when any cited source is older than this many days (default 30; null turns it off). */
  staleAfterDays?: number | null
  /** Show the "Show sources" expander (default true). Turn off when a SourceList sits next to the card. */
  showSourcesToggle?: boolean
  /** Replaces the default list inside "Show sources" (e.g. a full SourceList with exclude toggles). */
  sourcesPanel?: React.ReactNode
  /** Controlled "Show sources" state. */
  sourcesExpanded?: boolean
  onSourcesExpandedChange?: (expanded: boolean) => void
  /** A citation chip was pressed. Default: expand "Show sources" and scroll to that item. */
  onCitationPress?: (source: AnswerSource, index: number) => void
  /** The source whose chip is hovered (to highlight it in a paired SourceList). */
  onActiveSourceChange?: (id: string | null) => void
  /** Element id prefix of the paired SourceList's items (default "source"). */
  sourceIdPrefix?: string
}

/**
 * An AI-written summary with honest provenance: cited bullets with source previews, "Generated from N sources · time", regenerate with a
 * streaming reveal, thumbs feedback with reasons, copy, a "Show sources" expander and a note when sources are old. Pair with SourceList.
 */
export function AiSummaryCard({
  title = "Summary",
  subject,
  points: pointsProp,
  sources,
  generatedAt,
  onRegenerate,
  onFeedback,
  staleAfterDays = 30,
  showSourcesToggle = true,
  sourcesPanel,
  sourcesExpanded,
  onSourcesExpandedChange,
  onCitationPress,
  onActiveSourceChange,
  sourceIdPrefix = "source",
  variant,
  className,
  ...props
}: AiSummaryCardProps) {
  const [points, setPoints] = React.useState(pointsProp)
  React.useEffect(() => setPoints(pointsProp), [pointsProp])
  const [generated, setGenerated] = React.useState(() => toMs(generatedAt))
  React.useEffect(() => setGenerated(toMs(generatedAt)), [generatedAt])
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [generated])

  const [phase, setPhase] = React.useState<"idle" | "thinking" | "streaming">("idle")
  const [revealed, setRevealed] = React.useState(Infinity)
  const [rating, setRating] = React.useState<"up" | "down" | null>(null)
  const [feedbackOpen, setFeedbackOpen] = React.useState(false)
  const [reasons, setReasons] = React.useState<string[]>([])
  const [comment, setComment] = React.useState("")
  const downRef = React.useRef<HTMLButtonElement>(null)

  const [innerExpanded, setInnerExpanded] = React.useState(false)
  const expanded = sourcesExpanded ?? innerExpanded
  const setExpanded = (v: boolean) => {
    if (sourcesExpanded === undefined) setInnerExpanded(v)
    onSourcesExpandedChange?.(v)
  }
  const [active, setActive] = React.useState<string | null>(null)
  const setActiveSource = (id: string | null) => {
    setActive(id)
    onActiveSourceChange?.(id)
  }

  const indexOf = React.useMemo(() => new Map(sources.map((s, i) => [s.id, i + 1])), [sources])
  const byId = React.useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources])
  const cited = React.useMemo(() => {
    const ids = new Set(points.flatMap((p) => p.citations).filter((id) => byId.has(id)))
    return sources.filter((s) => ids.has(s.id))
  }, [points, sources, byId])
  const stale = React.useMemo(() => {
    if (staleAfterDays == null || now == null) return []
    const cutoff = now - staleAfterDays * 86_400_000
    return cited.filter((s) => s.dateTime && Date.parse(s.dateTime) < cutoff)
  }, [cited, staleAfterDays, now])

  const busy = phase !== "idle"
  const regenerate = async () => {
    if (busy) return
    setPhase("thinking")
    setRating(null)
    setReasons([])
    setComment("")
    const started = Date.now()
    let next: SummaryPoint[] | void
    try {
      next = await onRegenerate?.()
    } catch {
      setPhase("idle")
      toast.error("Couldn't regenerate the summary", { description: "The previous summary is still shown." })
      return
    }
    await new Promise((r) => setTimeout(r, Math.max(0, 900 - (Date.now() - started))))
    if (next) setPoints(next)
    setRevealed(0)
    setPhase("streaming")
  }
  const onPointDone = (i: number, total: number) => {
    if (i + 1 >= total) {
      setRevealed(Infinity)
      setPhase("idle")
      setGenerated(Date.now())
    } else setRevealed(i + 1)
  }

  const pressCitation = (s: AnswerSource, n: number) => {
    if (onCitationPress) return onCitationPress(s, n)
    setExpanded(true)
    setActiveSource(s.id)
    setTimeout(() => scrollWithin(document.getElementById(\`\${sourceIdPrefix}-\${s.id}\`), "nearest", "smooth"), 320)
  }

  const plainText = () =>
    [
      typeof title === "string" ? title : "Summary",
      ...points.map((p) => \`• \${p.text} \${p.citations.map((c) => \`[\${indexOf.get(c)}]\`).join("")}\`),
      "",
      "Sources:",
      ...cited.map((s) => \`[\${indexOf.get(s.id)}] \${s.title}\${sourceOrigin(s) ? \` (\${sourceOrigin(s)})\` : ""}\`),
    ].join("\\n")

  const rateUp = (on: boolean) => {
    setRating(on ? "up" : null)
    if (on) {
      onFeedback?.({ rating: "up" })
      toast.success("Thanks, glad it helped", { description: "Your feedback helps tune future summaries." })
    }
  }
  const sendDown = () => {
    setRating("down")
    setFeedbackOpen(false)
    onFeedback?.({ rating: "down", reasons, comment: comment.trim() || undefined })
    toast("Feedback sent", { description: reasons.length ? \`Noted: \${reasons.join(", ").toLowerCase()}.\` : "Thanks for telling us." })
  }

  const metaLine = phase === "thinking"
    ? \`Reading \${cited.length || sources.length} sources…\`
    : phase === "streaming"
      ? "Writing summary…"
      : \`Generated from \${cited.length} source\${cited.length === 1 ? "" : "s"} · \${now == null ? "just now" : formatAgo(now - generated)}\`

  return (
    <section data-slot="ai-summary-card" aria-busy={busy || undefined} className={cn(aiSummaryCardVariants({ variant }), className)} {...props}>
      <header className="flex items-start gap-3 px-4 pt-4 sm:px-5">
        <AssistantMark size={26} className={cn("mt-0.5 transition-transform", busy && "animate-pulse-soft")} />
        <div className="min-w-0 flex-1">
          <h3 className="flex min-w-0 items-baseline gap-2 text-[15px] font-semibold tracking-tight">
            {title}
            {subject ? <span className="min-w-0 truncate text-sm font-normal text-muted-foreground">{subject}</span> : null}
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground" aria-live="polite">
            <span className="whitespace-nowrap font-medium text-info">AI-generated</span>
            <span aria-hidden>·</span>
            <span className="tabular-nums">{metaLine}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <TooltipTrigger delay={300}>
            <Button variant="ghost" size="icon-sm" aria-label="Regenerate summary" isDisabled={busy} onPress={regenerate}>
              <RefreshCw className={cn(busy && "animate-spin")} />
            </Button>
            <Tooltip>Regenerate</Tooltip>
          </TooltipTrigger>
          <TooltipTrigger delay={300}>
            <CopyButton value={plainText} aria-label="Copy summary" isDisabled={busy} />
            <Tooltip>Copy with sources</Tooltip>
          </TooltipTrigger>
        </div>
      </header>

      {stale.length > 0 && phase === "idle" ? (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg bg-warning/12 px-3 py-2 text-xs leading-relaxed text-warning-foreground sm:mx-5 dark:text-warning">
          <Clock className="mt-px size-3.5 shrink-0" />
          <span>
            {stale.length === 1 ? "1 source is" : \`\${stale.length} sources are\`} older than {staleAfterDays} days
            {" "}(oldest: {stale.reduce((a, b) => (Date.parse(a.dateTime!) < Date.parse(b.dateTime!) ? a : b)).title}). Newer activity may not be reflected.
          </span>
        </div>
      ) : null}

      <div className="px-4 pb-4 pt-3 sm:px-5">
        {phase === "thinking" ? (
          <div className="flex flex-col gap-4 py-1" aria-label="Generating summary">
            <SkeletonText lines={2} />
            <SkeletonText lines={2} />
            <SkeletonText lines={1} className="w-3/4" />
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {points.map((p, i) => {
              if (i > revealed) return null
              const streaming = phase === "streaming" && i === revealed
              const chips = p.citations.filter((c) => byId.has(c))
              return (
                <li key={\`\${p.id}-\${phase === "idle" ? "done" : "s"}\`} className="flex gap-2.5 text-sm leading-relaxed">
                  <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-info/70" />
                  <span className="min-w-0">
                    {streaming ? (
                      <StreamingText text={p.text} speed={60} onComplete={() => onPointDone(i, points.length)} />
                    ) : (
                      <span>{p.text}</span>
                    )}
                    {!streaming ? (
                      <span className={cn("whitespace-nowrap", phase === "streaming" && "animate-fade-in")}>
                        {" "}
                        {chips.map((c) => (
                          <SummaryCitation
                            key={c}
                            index={indexOf.get(c)!}
                            source={byId.get(c)!}
                            onPress={() => pressCitation(byId.get(c)!, indexOf.get(c)!)}
                            onHoverChange={(h) => setActiveSource(h ? c : null)}
                          />
                        ))}
                      </span>
                    ) : null}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Collapsible isExpanded={expanded} onExpandedChange={setExpanded} className="border-t">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 sm:px-4">
          <span className="pl-1 text-xs text-muted-foreground">Helpful?</span>
          <AriaToggleButton
            aria-label="Helpful"
            isSelected={rating === "up"}
            isDisabled={busy}
            onChange={rateUp}
            className="grid size-7 cursor-default place-items-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[selected]:bg-success/12 data-[selected]:text-success data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-50"
          >
            <ThumbsUp className="size-3.5" />
          </AriaToggleButton>
          <AriaToggleButton
            ref={downRef}
            aria-label="Not helpful"
            isSelected={rating === "down" || feedbackOpen}
            isDisabled={busy}
            onChange={(on) => {
              if (on) setFeedbackOpen(true)
              else setRating(null)
            }}
            className="grid size-7 cursor-default place-items-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[selected]:bg-destructive/10 data-[selected]:text-destructive data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-50"
          >
            <ThumbsDown className="size-3.5" />
          </AriaToggleButton>
          {rating === "down" ? <span className="text-xs text-muted-foreground">Thanks, noted.</span> : null}
          <Popover triggerRef={downRef} isOpen={feedbackOpen} onOpenChange={setFeedbackOpen} placement="top start" aria-label="What went wrong?" className="w-80 max-w-[calc(100vw-2rem)]">
            <div className="flex flex-col gap-3">
              <div>
                <div className="text-sm font-semibold tracking-tight">What went wrong?</div>
                <p className="text-xs text-muted-foreground">Optional. Pick any that apply.</p>
              </div>
              <ToggleGroup
                aria-label="Reasons"
                selectionMode="multiple"
                selectedKeys={reasons}
                onSelectionChange={(k) => setReasons([...k].map(String))}
                variant="outline"
                className="flex flex-wrap gap-1.5 border-0 p-0 shadow-none"
              >
                {FEEDBACK_REASONS.map((r) => (
                  <ToggleGroupItem key={r} id={r} className="h-7 rounded-full border px-2.5 text-xs data-[selected]:border-foreground/30">{r}</ToggleGroupItem>
                ))}
              </ToggleGroup>
              <TextArea aria-label="Tell us more" placeholder="Tell us more (optional)" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-16 text-sm" />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onPress={() => setFeedbackOpen(false)}>Cancel</Button>
                <Button size="sm" onPress={sendDown}>Send feedback</Button>
              </div>
            </div>
          </Popover>
          {showSourcesToggle ? <CollapsibleTrigger className="ml-auto h-7 gap-1.5 rounded-md px-2 text-xs text-muted-foreground data-[hovered]:bg-accent data-[hovered]:text-foreground">
            <span className="flex -space-x-1" aria-hidden>
              {cited.slice(0, 3).map((s) => <SourceTypeIcon key={s.id} type={s.type} size="sm" className="ring-2 ring-card" />)}
            </span>
            {expanded ? "Hide sources" : "Show sources"}
          </CollapsibleTrigger> : null}
        </div>
        {showSourcesToggle ? (
          <CollapsibleContent>
            <div className="px-3 pb-4 sm:px-4">
              {sourcesPanel ?? <SourceList sources={sources} readOnly hideFilter density="compact" activeId={active} idPrefix={sourceIdPrefix} title="Sources" />}
            </div>
          </CollapsibleContent>
        ) : null}
      </Collapsible>
    </section>
  )
}
`;export{e as default};