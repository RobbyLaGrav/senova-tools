var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowDown, ArrowUp, Minus } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Select, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface LeaderboardMetric {
  id: string
  label: string
  /** How values are formatted with Intl. Default "number". */
  format?: "number" | "currency" | "compact"
  currency?: string
}

export interface LeaderboardEntry {
  id: string
  name: string
  /** Second line under the name, e.g. the team. */
  team?: string
  avatarSrc?: string
  /** Current value per metric id. */
  values: Record<string, number>
  /** Previous period's values per metric id. An entry without one for the metric shows "New". */
  previousValues?: Record<string, number>
}

export interface LeaderboardProps extends Omit<React.ComponentProps<"div">, "title"> {
  entries: LeaderboardEntry[]
  /** Metrics to rank by. With more than one, a "Rank by" select appears in the header. */
  metrics: LeaderboardMetric[]
  /** Controlled metric id. */
  metric?: string
  defaultMetric?: string
  onMetricChange?: (id: string) => void
  /** The signed-in person: their row is highlighted, and pinned below the list when outside the top N. */
  currentUserId?: string
  /** How many rows to show. Default 10. */
  topN?: number
  title?: React.ReactNode
  /** Extra header controls (a period switch). */
  actions?: React.ReactNode
  locale?: string
}

interface Ranked {
  entry: LeaderboardEntry
  rank: number
  value: number
  /** Positive = moved up. null = new. */
  change: number | null
}

/** Competition ranking (1, 2, 2, 4) by value, highest first. */
function rankBy(list: { id: string; v: number }[]) {
  const sorted = [...list].sort((a, b) => b.v - a.v)
  const ranks = new Map<string, number>()
  sorted.forEach((x, i) => ranks.set(x.id, i > 0 && x.v === sorted[i - 1]!.v ? ranks.get(sorted[i - 1]!.id)! : i + 1))
  return ranks
}

/** Ranks entries by a metric and works out each one's change in rank against \`previousValues\`. */
export function rankEntries(entries: LeaderboardEntry[], metric: string): Ranked[] {
  const now = rankBy(entries.map((e) => ({ id: e.id, v: e.values[metric] ?? 0 })))
  const prevList = entries.filter((e) => e.previousValues?.[metric] != null).map((e) => ({ id: e.id, v: e.previousValues![metric]! }))
  const before = rankBy(prevList)
  return entries
    .map((entry) => {
      const rank = now.get(entry.id)!
      const was = before.get(entry.id)
      return { entry, rank, value: entry.values[metric] ?? 0, change: was == null ? null : was - rank }
    })
    .sort((a, b) => a.rank - b.rank || a.entry.name.localeCompare(b.entry.name))
}

const medal: Record<number, string> = {
  1: "bg-warning/20 text-warning-foreground ring-1 ring-warning/40 dark:text-warning",
  2: "bg-muted-foreground/12 text-foreground ring-1 ring-muted-foreground/25",
  3: "bg-[color-mix(in_oklch,var(--color-warning)_45%,var(--color-destructive))]/14 text-[color-mix(in_oklch,var(--color-warning)_45%,var(--color-destructive))] ring-1 ring-[color-mix(in_oklch,var(--color-warning)_45%,var(--color-destructive))]/30",
}

function RankChange({ change }: { change: number | null }) {
  if (change == null) return <Badge variant="info" size="sm">New</Badge>
  if (change === 0)
    return (
      <span className="inline-flex items-center text-muted-foreground/70">
        <Minus aria-hidden className="size-3.5" />
        <span className="sr-only">No change in rank</span>
      </span>
    )
  const up = change > 0
  const Icon = up ? ArrowUp : ArrowDown
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs font-medium tabular-nums", up ? "text-success" : "text-destructive")}>
      <Icon aria-hidden className="size-3" />
      <span className="sr-only">{up ? "Up" : "Down"}</span>
      {Math.abs(change)}
    </span>
  )
}

function useFlip(deps: unknown) {
  const nodes = React.useRef(new Map<string, HTMLElement>())
  const last = React.useRef(new Map<string, number>())
  React.useLayoutEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    nodes.current.forEach((el, id) => {
      const top = el.getBoundingClientRect().top
      const before = last.current.get(id)
      last.current.set(id, top)
      if (reduce || before == null || Math.abs(before - top) < 1) return
      el.animate([{ transform: \`translateY(\${before - top}px)\` }, { transform: "translateY(0)" }], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" })
    })
  }, [deps])
  return (id: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(id, el)
    else nodes.current.delete(id)
  }
}

/**
 * A ranked list (sales reps by revenue): rank with medal tints for the top 3, avatar, value with a bar against the leader,
 * change in rank since last period and the current user's row highlighted (pinned when outside \`topN\`). Ranks by a chosen metric.
 */
export function Leaderboard({
  entries,
  metrics,
  metric: metricProp,
  defaultMetric,
  onMetricChange,
  currentUserId,
  topN = 10,
  title,
  actions,
  locale,
  className,
  ...props
}: LeaderboardProps) {
  const [inner, setInner] = React.useState(defaultMetric ?? metrics[0]?.id ?? "")
  const metricId = metricProp ?? inner
  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0]!
  const ranked = React.useMemo(() => rankEntries(entries, metric.id), [entries, metric.id])
  const leader = Math.max(...ranked.map((r) => r.value), 0) || 1
  const top = ranked.slice(0, topN)
  const me = ranked.find((r) => r.entry.id === currentUserId)
  const pinned = me && !top.includes(me) ? me : null
  const setRef = useFlip(ranked.map((r) => r.entry.id).join() + metric.id)

  const fmt = React.useMemo(() => {
    const f = metric.format ?? "number"
    return new Intl.NumberFormat(locale, f === "currency" ? { style: "currency", currency: metric.currency ?? "USD", maximumFractionDigits: 0 } : f === "compact" ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 0 })
  }, [metric, locale])

  const row = (r: Ranked, isPinned = false) => {
    const mine = r.entry.id === currentUserId
    return (
      <li
        key={r.entry.id + (isPinned ? "-pinned" : "")}
        ref={isPinned ? undefined : setRef(r.entry.id)}
        aria-current={mine ? "true" : undefined}
        className={cn(
          "grid grid-cols-[1.75rem_auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2 py-2",
          mine ? "bg-primary/[0.07] ring-1 ring-inset ring-primary/25" : "transition-colors hover:bg-muted/50",
          isPinned && "shadow-sm",
        )}
      >
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
            medal[r.rank] ?? "text-muted-foreground",
          )}
        >
          <span className="sr-only">Rank </span>
          {r.rank}
        </span>
        <Avatar name={r.entry.name} src={r.entry.avatarSrc} size="sm" />
        <div className="min-w-0">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-sm font-medium">{r.entry.name}</span>
            {mine ? <Badge variant="soft" size="sm">You</Badge> : null}
            {r.entry.team ? <span className="hidden truncate text-xs text-muted-foreground @md:inline">{r.entry.team}</span> : null}
          </div>
          {r.entry.team ? <div className="truncate text-xs text-muted-foreground @md:hidden">{r.entry.team}</div> : null}
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
            <div
              className={cn("h-full rounded-full transition-[width] duration-500 ease-out-expo", mine ? "bg-primary" : r.rank === 1 ? "bg-chart-2" : "bg-chart-2/60")}
              style={{ width: \`\${Math.max(2, (r.value / leader) * 100)}%\` }}
            />
          </div>
        </div>
        <div className="flex min-w-[5.5rem] flex-col items-end gap-0.5">
          <span className="text-sm font-semibold tabular-nums tracking-tight">{fmt.format(r.value)}</span>
          <RankChange change={r.change} />
        </div>
      </li>
    )
  }

  return (
    <div data-slot="leaderboard" className={cn("@container flex flex-col rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      {title || actions || metrics.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          {title ? <h3 className="text-sm font-semibold tracking-tight">{title}</h3> : <span />}
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {metrics.length > 1 ? (
              <Select
                aria-label="Rank by"
                selectedKey={metric.id}
                onSelectionChange={(k) => {
                  if (k == null) return
                  setInner(String(k))
                  onMetricChange?.(String(k))
                }}
                className="w-36 [&_button]:h-8 [&_button]:text-[13px]"
              >
                {metrics.map((m) => (
                  <SelectItem key={m.id} id={m.id}>
                    {m.label}
                  </SelectItem>
                ))}
              </Select>
            ) : null}
          </div>
        </div>
      ) : null}
      <ol aria-label={\`Ranked by \${metric.label}\`} className="flex flex-col gap-0.5 p-2">
        {top.map((r) => row(r))}
      </ol>
      {pinned ? (
        <div className="sticky bottom-0 rounded-b-xl border-t border-dashed bg-card/95 p-2 backdrop-blur">
          <p className="px-2 pb-1 text-[11px] text-muted-foreground">
            Your position · {pinned.rank - topN} {pinned.rank - topN === 1 ? "place" : "places"} outside the top {topN}
          </p>
          <ol aria-label="Your position">{row(pinned, true)}</ol>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};