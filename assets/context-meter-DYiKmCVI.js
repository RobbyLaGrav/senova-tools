var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger, Meter } from "react-aria-components"
import { AlertTriangle } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover } from "@/components/ui/popover"

export interface ContextSegment {
  /** Stable key, e.g. "system". */
  id: string
  /** Label, e.g. "System prompt". */
  label: string
  tokens: number
}

const SEGMENT_TONES = [
  { bar: "bg-chart-2", stroke: "stroke-chart-2" },
  { bar: "bg-chart-3", stroke: "stroke-chart-3" },
  { bar: "bg-chart-5", stroke: "stroke-chart-5" },
  { bar: "bg-chart-4", stroke: "stroke-chart-4" },
  { bar: "bg-chart-1", stroke: "stroke-chart-1" },
]

const fmt = (n: number) => (n >= 1_000_000 ? \`\${+(n / 1_000_000).toFixed(2)}M\` : n >= 10_000 ? \`\${Math.round(n / 1000)}K\` : n >= 1000 ? \`\${+(n / 1000).toFixed(1)}K\` : \`\${n}\`)

export interface ContextMeterProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What fills the window, in order: system, history, files, tools… */
  segments: ContextSegment[]
  /** The model's context window in tokens. */
  limit: number
  /** "ring" (large ring + legend), "bar" (segmented bar + legend) or "compact" (a tiny ring button that opens the breakdown). Default "ring". */
  variant?: "ring" | "bar" | "compact"
  /** Fraction at which the warning appears. Default 0.8. */
  warnAt?: number
  /** Called by the "Compact now" action in the warning. */
  onCompact?: () => void
  /** Label for the meter. Default "Context window". */
  label?: string
}

function useUsage(segments: ContextSegment[], limit: number, warnAt: number) {
  const used = segments.reduce((s, x) => s + x.tokens, 0)
  const pct = Math.min(1, used / limit)
  const level: "ok" | "warn" | "full" = pct >= 0.97 ? "full" : pct >= warnAt ? "warn" : "ok"
  return { used, pct, level }
}

function Ring({ segments, limit, size, thickness, level }: { segments: ContextSegment[]; limit: number; size: number; thickness: number; level: string }) {
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  const gap = segments.length > 1 && size > 40 ? 2.5 : 0
  let acc = 0
  return (
    <svg width={size} height={size} viewBox={\`0 0 \${size} \${size}\`} aria-hidden className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className={cn("stroke-muted", level === "full" && "stroke-destructive/15")} />
      {segments.map((s, i) => {
        const len = Math.max(0, (s.tokens / limit) * c - gap)
        const off = -acc
        acc += (s.tokens / limit) * c
        return (
          <circle
            key={s.id}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={thickness}
            strokeLinecap={size > 40 ? "round" : "butt"}
            strokeDasharray={\`\${Math.min(len, c)} \${c}\`}
            strokeDashoffset={off}
            className={cn(SEGMENT_TONES[i % SEGMENT_TONES.length].stroke, "transition-[stroke-dasharray,stroke-dashoffset] duration-700 ease-out-expo")}
          />
        )
      })}
    </svg>
  )
}

function Legend({ segments, limit }: { segments: ContextSegment[]; limit: number }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {segments.map((s, i) => (
        <li key={s.id} className="flex items-center gap-2.5">
          <span aria-hidden className={cn("size-2 shrink-0 rounded-[3px]", SEGMENT_TONES[i % SEGMENT_TONES.length].bar)} />
          <span className="flex-1 truncate text-muted-foreground">{s.label}</span>
          <span className="font-medium tabular-nums">{fmt(s.tokens)}</span>
          <span className="w-11 text-right text-xs tabular-nums text-muted-foreground">{((s.tokens / limit) * 100).toFixed(1)}%</span>
        </li>
      ))}
    </ul>
  )
}

function Warning({ level, pct, onCompact }: { level: "ok" | "warn" | "full"; pct: number; onCompact?: () => void }) {
  if (level === "ok") return null
  const full = level === "full"
  return (
    <div role="status" className={cn("flex items-start gap-2.5 rounded-xl border p-3 text-sm animate-slide-in-top", full ? "border-destructive/30 bg-destructive/5" : "border-warning/40 bg-warning/10")}>
      <AlertTriangle aria-hidden className={cn("mt-0.5 size-4 shrink-0", full ? "text-destructive" : "text-warning-foreground dark:text-warning")} />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{full ? "Context is full" : \`Context is \${Math.round(pct * 100)}% full\`}</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          {full ? "New messages will push out the oldest ones. Compact to keep the important parts." : "Older messages will be summarised soon to make room."}
        </p>
      </div>
      {onCompact ? <Button size="xs" variant={full ? "default" : "outline"} onPress={onCompact} className="shrink-0">Compact now</Button> : null}
    </div>
  )
}

/**
 * How full a model's context window is, broken down by what fills it (system prompt, history, files, tools), with a
 * warning and an optional "Compact now" action near the limit. Ring, bar, or a compact ring button for composers.
 */
export function ContextMeter({ segments, limit, variant = "ring", warnAt = 0.8, onCompact, label = "Context window", className, ...props }: ContextMeterProps) {
  const { used, pct, level } = useUsage(segments, limit, warnAt)
  const valueText = \`\${fmt(used)} of \${fmt(limit)} tokens\`
  const tone = level === "full" ? "text-destructive" : level === "warn" ? "text-warning-foreground dark:text-warning" : "text-foreground"

  if (variant === "compact") {
    return (
      <div data-slot="context-meter" className={cn("inline-flex", className)} {...props}>
        <DialogTrigger>
          <AriaButton
            aria-label={\`\${label}: \${Math.round(pct * 100)}% used\`}
            className="flex h-8 cursor-default items-center gap-1.5 rounded-full px-2 text-xs font-medium tabular-nums text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          >
            <Ring segments={segments} limit={limit} size={18} thickness={3} level={level} />
            <span className={cn(level !== "ok" && tone)}>{Math.round(pct * 100)}%</span>
          </AriaButton>
          <Popover aria-label={label} placement="top" className="w-80">
            <ContextMeter segments={segments} limit={limit} variant="bar" warnAt={warnAt} onCompact={onCompact} label={label} />
          </Popover>
        </DialogTrigger>
      </div>
    )
  }

  return (
    <div data-slot="context-meter" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      <Meter value={used} maxValue={limit} aria-label={label} valueLabel={valueText} className={cn(variant === "ring" ? "flex flex-wrap items-center justify-center gap-5" : "flex flex-col gap-2")}>
        {variant === "ring" ? (
          <>
            <div className="relative shrink-0">
              <Ring segments={segments} limit={limit} size={116} thickness={10} level={level} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={cn("text-2xl font-semibold tracking-tight tabular-nums", tone)}>{Math.round(pct * 100)}%</span>
                <span className="text-[11px] text-muted-foreground">of {fmt(limit)}</span>
              </div>
            </div>
            {/* The legend keeps a readable width; in a narrow card it drops below the ring instead of truncating. */}
            <div className="min-w-[13rem] flex-1">
              <p className="mb-2.5 flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{label}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{fmt(limit - used > 0 ? limit - used : 0)} left</span>
              </p>
              <Legend segments={segments} limit={limit} />
            </div>
          </>
        ) : (
          <>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium">{label}</span>
              <span className="tabular-nums text-muted-foreground"><span className={cn("font-medium", tone)}>{fmt(used)}</span> / {fmt(limit)}</span>
            </div>
            <div aria-hidden className="relative flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-muted">
              {segments.map((s, i) => (
                <span key={s.id} className={cn("h-full transition-[width] duration-700 ease-out-expo first:rounded-l-full", SEGMENT_TONES[i % SEGMENT_TONES.length].bar)} style={{ width: \`\${(s.tokens / limit) * 100}%\` }} />
              ))}
              <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: \`\${warnAt * 100}%\` }} />
            </div>
            <Legend segments={segments} limit={limit} />
          </>
        )}
      </Meter>
      <Warning level={level} pct={pct} onCompact={onCompact} />
    </div>
  )
}
`;export{e as default};