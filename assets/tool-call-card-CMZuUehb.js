var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosurePanel } from "react-aria-components"
import { AlertTriangle, ChevronDown, CircleCheck, CircleX, Clock, Wrench } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/ui/copy-button"
import { TokenLine, tokenLines, tokenize, type CodeLanguage } from "@/components/ui/code-block"

export type ToolCallStatus = "pending" | "running" | "done" | "error"

/** "840ms", "4.2s", "1m 12s". */
export function formatDuration(ms: number) {
  if (ms < 1000) return \`\${Math.max(0, Math.round(ms))}ms\`
  if (ms < 60_000) return \`\${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s\`
  const m = Math.floor(ms / 60_000)
  return \`\${m}m \${Math.round((ms % 60_000) / 1000)}s\`
}

/** Milliseconds since \`since\` (a timestamp, or mount time when omitted), ticking while \`running\`. */
export function useElapsed(running: boolean, since?: number, interval = 100) {
  const start = React.useRef(since ?? 0)
  const [now, setNow] = React.useState(0)
  React.useEffect(() => {
    if (since !== undefined) start.current = since
    else if (!start.current) start.current = Date.now()
  }, [since])
  React.useEffect(() => {
    if (!start.current) start.current = since ?? Date.now()
    setNow(Date.now())
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [running, interval, since])
  return now && start.current ? Math.max(0, now - start.current) : 0
}

function stringify(value: unknown): { code: string; language: CodeLanguage } {
  if (typeof value === "string") {
    try { return { code: JSON.stringify(JSON.parse(value), null, 2), language: "json" } } catch { return { code: value, language: "text" } }
  }
  return { code: JSON.stringify(value, null, 2) ?? "undefined", language: "json" }
}

function summarize(args: unknown) {
  if (args == null) return ""
  if (typeof args === "string") return args
  if (typeof args === "object") {
    const first = Object.values(args as Record<string, unknown>).find((v) => typeof v === "string" || typeof v === "number")
    return first != null ? String(first) : ""
  }
  return String(args)
}

/** A compact code panel with token colouring, a label and a copy button. */
function Payload({ label, value, maxHeight = 220 }: { label: string; value: unknown; maxHeight?: number }) {
  const { code, language } = stringify(value)
  const lines = React.useMemo(() => tokenLines(tokenize(code, language)), [code, language])
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
        <CopyButton value={code} size="icon-xs" aria-label={\`Copy \${label.toLowerCase()}\`} className="-my-1 text-muted-foreground" />
      </div>
      <pre className="overflow-auto rounded-lg border bg-muted/40 px-3 py-2 font-mono text-[12px] leading-5 [scrollbar-width:thin]" style={{ maxHeight }}>
        <code className="grid min-w-max">
          {lines.map((t, i) => <span key={i}><TokenLine tokens={t} /></span>)}
        </code>
      </pre>
    </div>
  )
}

const statusText: Record<ToolCallStatus, string> = { pending: "Waiting", running: "Running", done: "Done", error: "Failed" }

export interface ToolCallCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The tool's machine name, e.g. "search_docs". Shown in mono. */
  name: string
  /** Human label, e.g. "Searched the help center". Defaults to the name. */
  title?: React.ReactNode
  /** Icon for the tool tile. Default: a wrench. */
  icon?: React.ReactNode
  status: ToolCallStatus
  /** Arguments sent to the tool (object or JSON string). */
  args?: unknown
  /** What the tool returned (object, JSON string or plain text). */
  result?: unknown
  /** Error message when status is "error". */
  error?: string
  /** Final duration in ms. While running, elapsed time ticks from \`startedAt\` (or mount). */
  durationMs?: number
  startedAt?: number
  /** One-line summary next to the title. Defaults to the first string argument. */
  summary?: React.ReactNode
  defaultExpanded?: boolean
  isExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}

/**
 * One agent tool invocation: icon tile, tool name, a summary of its input, a status pill with live timing, and a
 * collapsible panel with the arguments and result as coloured JSON (copyable). Running calls show an indeterminate line.
 */
export function ToolCallCard({
  name, title, icon, status, args, result, error, durationMs, startedAt, summary, defaultExpanded, isExpanded, onExpandedChange, className, ...props
}: ToolCallCardProps) {
  const running = status === "running"
  const elapsed = useElapsed(running, startedAt)
  const shownTime = durationMs ?? (running || elapsed ? elapsed : undefined)
  const line = summary ?? summarize(args)

  return (
    <Disclosure
      defaultExpanded={defaultExpanded}
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
      className={cn(
        "group/tool @container/tool-call relative w-full overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-colors",
        status === "error" && "border-destructive/35",
        className,
      )}
    >
      <div data-slot="tool-call-card" data-status={status} {...props}>
        {running ? (
          <span aria-hidden className="absolute inset-x-0 top-0 h-px overflow-hidden">
            <span className="block h-full w-1/3 animate-[senova-tool-scan_1.4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-info to-transparent" />
            <style href="senova-tool-call" precedence="senova">{"@keyframes senova-tool-scan{from{transform:translateX(-100%)}to{transform:translateX(300%)}}"}</style>
          </span>
        ) : null}
        <AriaButton
          slot="trigger"
          className="flex w-full cursor-default items-center gap-3 px-3 py-2.5 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring data-[hovered]:bg-muted/40"
        >
          <span
            aria-hidden
            className={cn(
              "relative flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground [&_svg]:size-4",
              running && "text-info",
              status === "error" && "border-destructive/30 bg-destructive/5 text-destructive",
            )}
          >
            {icon ?? <Wrench />}
            {running ? <span className="absolute inset-0 rounded-lg ring-1 ring-info/40 animate-pulse-soft" /> : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-medium tracking-tight">{title ?? name}</span>
              {line ? <span className="min-w-0 break-words text-sm text-muted-foreground">{line}</span> : null}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground/80">{name}</span>
          </span>
          <span
            className={cn(
              "flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium tabular-nums [&_svg]:size-3.5",
              status === "pending" && "bg-muted text-muted-foreground",
              status === "running" && "bg-info/10 text-info",
              status === "done" && "bg-success/10 text-success",
              status === "error" && "bg-destructive/10 text-destructive",
            )}
          >
            {status === "pending" ? <Clock /> : status === "running" ? (
              <span className="relative flex size-3.5 items-center justify-center"><span className="size-3 animate-spin rounded-full border-[1.5px] border-current border-t-transparent" /></span>
            ) : status === "done" ? <CircleCheck /> : <CircleX />}
            {/* In a narrow card (a side panel) the pill keeps just its icon so the title and summary get the room. */}
            <span className="sr-only @sm/tool-call:not-sr-only">{statusText[status]}</span>
            {shownTime !== undefined && status !== "pending" ? <span className="hidden font-normal opacity-75 @sm/tool-call:inline">{formatDuration(shownTime)}</span> : null}
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo group-data-[expanded]/tool:rotate-180" />
        </AriaButton>
        <DisclosurePanel className="h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 ease-out-expo">
          <div className="grid gap-3 border-t px-3 py-3 @xl/tool-call:grid-cols-2">
            {args !== undefined ? <Payload label="Arguments" value={args} /> : null}
            {status === "error" ? (
              <div className="min-w-0">
                <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-destructive">Error</span>
                <div className="flex gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-[13px] text-destructive">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span className="font-mono text-[12px] leading-5">{error ?? "The tool failed without a message."}</span>
                </div>
              </div>
            ) : result !== undefined && status === "done" ? (
              <Payload label="Result" value={result} />
            ) : (
              <div className="min-w-0">
                <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Result</span>
                <div className="flex flex-col gap-2 rounded-lg border border-dashed px-3 py-3" aria-label={status === "pending" ? "Waiting to run" : "Waiting for result"}>
                  {[80, 62, 71].map((w, i) => (
                    <span key={i} className="h-2.5 animate-pulse-soft rounded-full bg-muted" style={{ width: \`\${w}%\`, animationDelay: \`\${i * 150}ms\` }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </DisclosurePanel>
      </div>
    </Disclosure>
  )
}
`;export{e as default};