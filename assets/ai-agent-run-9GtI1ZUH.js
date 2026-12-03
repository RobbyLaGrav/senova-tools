var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosurePanel, Heading } from "react-aria-components"
import { Check, ChevronRight, Circle, Clock, FileSpreadsheet, FileText, Globe, Pause, Play, RotateCcw, Search, Square, Terminal, Wrench } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Progress } from "@/components/ui/progress"
import { Markdown } from "@/components/ui/markdown"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Agent run: live plan, tool calls and logs",
  description: "An autonomous agent task view: plan steps that tick through live states, collapsible tool calls with inputs and outputs, a streaming log console and a final result with artifacts.",
  category: "AI",
  tags: ["ai", "agent", "autonomous", "tool calls", "logs", "plan", "workflow", "run"],
  agent: "Use to show a long-running agent job. Feed STEPS status from your run events (SSE/websocket); each tool call renders its JSON input/output. Replace RESULT with the agent's final answer.",
  height: 820,
} satisfies Meta

interface ToolCall { tool: string; icon: typeof Globe; input: string; output: string; ms: number }
interface Step { title: string; detail: string; calls: ToolCall[]; logs: string[] }

const TASK = "Find the 5 fastest-growing B2B fintechs in Europe, pull their latest funding, and draft a one-page brief."
const STEPS: Step[] = [
  { title: "Understand the request", detail: "Clarified scope: Series A–C, EU-headquartered, 2025–26 growth.", calls: [], logs: ["planner: decomposed task into 5 steps", "planner: success criteria = 5 companies with sources"] },
  { title: "Search for candidates", detail: "Queried 3 sources, found 41 candidate companies.", calls: [
    { tool: "web.search", icon: Search, input: '{ "q": "fastest growing B2B fintech Europe 2026", "limit": 20 }', output: '{ "results": 20, "top": ["sifted.eu", "techcrunch.com", "dealroom.co"] }', ms: 1240 },
    { tool: "browser.open", icon: Globe, input: '{ "url": "https://dealroom.co/lists/fintech-growth" }', output: '{ "status": 200, "extracted_rows": 41 }', ms: 2810 },
  ], logs: ["web.search → 20 results (1.24s)", "browser.open dealroom.co → 41 rows extracted"] },
  { title: "Rank by growth signals", detail: "Scored on headcount growth, web traffic and funding velocity.", calls: [
    { tool: "python.run", icon: Terminal, input: "df.sort_values('growth_score', ascending=False).head(5)", output: "Pennylane 94 · Qonto 91 · Mollie 88 · Payhawk 86 · Spendesk 82", ms: 640 },
  ], logs: ["python.run: computed growth_score for 41 rows", "ranking: kept top 5"] },
  { title: "Verify funding data", detail: "Cross-checked rounds against two independent sources.", calls: [
    { tool: "web.search", icon: Search, input: '{ "q": "Pennylane latest funding round 2026" }', output: '{ "round": "Series D", "amount": "€75M", "date": "2026-03" }', ms: 980 },
  ], logs: ["verify: 5/5 companies have 2+ sources", "verify: flagged 1 conflicting valuation (Qonto)"] },
  { title: "Draft the brief", detail: "Wrote a one-page brief with table and citations.", calls: [
    { tool: "docs.create", icon: FileText, input: '{ "title": "EU B2B fintech growth brief" }', output: '{ "doc_id": "brief_8f2c", "words": 612 }', ms: 1530 },
  ], logs: ["docs.create → brief_8f2c (612 words)", "agent: task complete"] },
]
const RESULT = \`**Top 5 fastest-growing EU B2B fintechs (Nov 2026)**

| Company | HQ | Latest round | Growth score |
|---|---|---|---|
| Pennylane | Paris | Series D · €75M | 94 |
| Qonto | Paris | Series D ext. · €120M | 91 |
| Mollie | Amsterdam | Series C · €90M | 88 |
| Payhawk | Sofia | Series B ext. · $60M | 86 |
| Spendesk | Paris | Series C · €100M | 82 |

Accounting automation and spend management are leading growth. One valuation conflict for Qonto is noted in the brief.\`

type Status = "done" | "running" | "pending"

export default function AiAgentRun() {
  const [cursor, setCursor] = React.useState(2)
  const [paused, setPaused] = React.useState(false)
  const [elapsed, setElapsed] = React.useState(64)
  const finished = cursor >= STEPS.length

  React.useEffect(() => {
    if (paused || finished) return
    const t = setInterval(() => setCursor((c) => c + 1), 2600)
    const e = setInterval(() => setElapsed((s) => s + 1), 1000)
    return () => { clearInterval(t); clearInterval(e) }
  }, [paused, finished])

  const status = (i: number): Status => (i < cursor ? "done" : i === cursor && !finished ? "running" : "pending")
  const logs = STEPS.slice(0, Math.min(cursor + 1, STEPS.length)).flatMap((s, i) => s.logs.slice(0, i < cursor ? undefined : 1).map((l) => ({ l, i })))
  const fmt = (s: number) => \`\${Math.floor(s / 60)}:\${String(s % 60).padStart(2, "0")}\`

  return (
    <div className="min-h-[820px] bg-muted/30">
      <header className="border-b bg-background px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background"><Wrench className="size-4" /></span>
          <div className="min-w-[min(16rem,100%)] flex-1">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">Runway · Research agent <span aria-hidden>·</span> run #2841</div>
            <h1 className="text-pretty break-words text-base font-semibold tracking-tight sm:text-lg">{TASK}</h1>
          </div>
          <div className="flex items-center gap-2">
            {finished ? <Badge variant="success" dot>Completed</Badge> : paused ? <Badge variant="warning" dot>Paused</Badge> : <Badge variant="info"><Spinner className="size-3" /> Running</Badge>}
            <span className="flex items-center gap-1 text-sm tabular-nums text-muted-foreground"><Clock className="size-3.5" />{fmt(elapsed)}</span>
            {finished ? (
              <Button size="sm" variant="outline" onPress={() => { setCursor(0); setElapsed(0); setPaused(false) }}><RotateCcw /> Re-run</Button>
            ) : (
              <>
                <Button size="sm" variant="outline" onPress={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}{paused ? "Resume" : "Pause"}</Button>
                <Button size="sm" variant="destructive" aria-label="Stop run" onPress={() => setCursor(STEPS.length)}><Square className="fill-current" /></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-label="Plan" className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold tracking-tight">Plan</h2>
            <span className="text-xs tabular-nums text-muted-foreground">{Math.min(cursor, STEPS.length)} of {STEPS.length} steps</span>
          </div>
          <Progress aria-label="Run progress" value={(Math.min(cursor, STEPS.length) / STEPS.length) * 100} size="xs" className="mb-6" />
          <ol className="relative">
            {STEPS.map((s, i) => {
              const st = status(i)
              return (
                <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < STEPS.length - 1 ? <span aria-hidden className={cn("absolute left-[11px] top-7 bottom-1 w-px", st === "done" ? "bg-primary/40" : "bg-border")} /> : null}
                  <span className={cn("relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors", st === "done" && "bg-primary text-primary-foreground", st === "running" && "bg-primary/10 text-primary ring-4 ring-primary/10", st === "pending" && "border bg-background text-muted-foreground")}>
                    {st === "done" ? <Check className="size-3.5" strokeWidth={3} /> : st === "running" ? <Spinner className="size-3.5" /> : <Circle className="size-2 fill-current" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-sm font-medium", st === "pending" && "text-muted-foreground")}>{s.title}</p>
                    {st !== "pending" ? <p className="mt-0.5 text-sm text-muted-foreground">{st === "running" ? "Working…" : s.detail}</p> : null}
                    {st !== "pending" && s.calls.length ? (
                      <div className="mt-3 grid gap-2">
                        {s.calls.map((c, k) => (
                          <Disclosure key={k} className="group rounded-xl border bg-background">
                            <Heading>
                              <AriaButton slot="trigger" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm outline-none data-[hovered]:bg-accent/50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                                <ChevronRight className="size-3.5 text-muted-foreground transition-transform group-data-[expanded]:rotate-90" />
                                <c.icon className="size-3.5 text-muted-foreground" />
                                <code className="font-mono text-xs font-medium">{c.tool}</code>
                                <span className="ml-auto text-xs tabular-nums text-muted-foreground">{st === "running" && k === s.calls.length - 1 ? "running" : \`\${(c.ms / 1000).toFixed(2)}s\`}</span>
                              </AriaButton>
                            </Heading>
                            <DisclosurePanel>
                              <div className="grid gap-2 px-3 pb-3 text-xs">
                              <div><p className="mb-1 font-medium text-muted-foreground">Input</p><pre className="overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono">{c.input}</pre></div>
                              <div><p className="mb-1 font-medium text-muted-foreground">Output</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-muted px-3 py-2 font-mono">{c.output}</pre></div>
                              </div>
                            </DisclosurePanel>
                          </Disclosure>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <section aria-label="Output" className="flex min-w-0 flex-col gap-6">
          <div className="overflow-hidden rounded-2xl border bg-zinc-950 shadow-xs">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-xs text-zinc-400">
              <Terminal className="size-3.5" /> Live console
              <span className="ml-auto flex items-center gap-1.5">{!finished && !paused ? <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> : null}{logs.length} events</span>
            </div>
            <div className="h-56 overflow-y-auto p-4 font-mono text-xs leading-6 text-zinc-300">
              {logs.map(({ l, i }, k) => (
                <div key={k} className="flex gap-3"><span className="select-none text-zinc-600">{String(k + 1).padStart(2, "0")}</span><span className={cn(i === cursor && "text-sky-300")}>{l}</span></div>
              ))}
              {!finished ? <span className="inline-block h-3.5 w-2 animate-blink bg-zinc-400" /> : null}
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold tracking-tight">Result</h2>{finished ? <Badge variant="success" size="sm">Ready</Badge> : <Badge variant="secondary" size="sm">Pending</Badge>}</div>
            {finished ? (
              <div className="animate-fade-in">
                <Markdown size="sm" className="max-w-none [&_table]:text-xs">{RESULT}</Markdown>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {[{ n: "EU fintech brief.docx", i: FileText }, { n: "growth-scores.csv", i: FileSpreadsheet }].map((a) => (
                    <div key={a.n} className="flex items-center gap-2.5 rounded-xl border p-2.5 text-sm"><span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><a.i className="size-4" /></span><span className="truncate font-medium">{a.n}</span></div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-2.5" aria-label="Result pending">
                {["w-3/4", "w-full", "w-5/6", "w-2/3"].map((w, k) => <span key={k} className={cn("h-3 animate-pulse rounded bg-muted", w)} />)}
                <p className="mt-2 text-xs text-muted-foreground">The final answer and files appear here when every step finishes.</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[{ k: "Tool calls", v: STEPS.slice(0, cursor + 1).reduce((n, s) => n + s.calls.length, 0) }, { k: "Sources", v: finished ? 14 : 3 + cursor * 2 }, { k: "Cost", v: \`$\${(0.04 + cursor * 0.031).toFixed(2)}\` }].map((m) => (
              <div key={m.k} className="rounded-2xl border bg-card p-4 shadow-xs"><p className="text-xs text-muted-foreground">{m.k}</p><p className="mt-1 text-xl font-semibold tabular-nums tracking-tight">{m.v}</p></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
`;export{e as default};