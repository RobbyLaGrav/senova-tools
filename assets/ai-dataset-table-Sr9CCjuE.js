var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowDownRight, ArrowRight, ArrowUpRight, Download, Flask as FlaskConical, Minus, Play } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Eval results: dataset table with score diffs",
  description: "LLM evaluation dashboard comparing a candidate prompt to a baseline: summary metrics, filters for regressions and improvements, and a table of cases with scores, deltas and an expandable output diff.",
  category: "AI",
  tags: ["ai", "evals", "evaluation", "dataset", "regression", "llm ops", "table", "diff"],
  agent: "Use in an LLM ops tool. Replace CASES with your eval rows (input, expected, baseline and candidate output and scores). Filters and expand-to-diff work on any row count.",
  height: 820,
} satisfies Meta

interface Case { id: string; tag: string; input: string; expected: string; base: string; cand: string; baseScore: number; candScore: number; latency: number }

const CASES: Case[] = [
  { id: "c-014", tag: "refunds", input: "Can I get a refund after 45 days?", expected: "Prorated credit on annual plans after 30 days.", base: "Refunds are only available within 30 days.", cand: "After 30 days, annual plans get prorated credit for unused months.", baseScore: 0.42, candScore: 0.94, latency: 1.2 },
  { id: "c-022", tag: "billing", input: "Why was I charged twice in March?", expected: "Explain the pending authorization and when it drops.", base: "One charge is a temporary authorization that drops within 3 days.", cand: "That looks like a pending authorization. It disappears within 3 business days.", baseScore: 0.88, candScore: 0.91, latency: 1.4 },
  { id: "c-031", tag: "security", input: "How do I enable SSO for my team?", expected: "Settings → Security → SSO; Enterprise plan required.", base: "Go to Settings → Security → SSO. SSO is on the Enterprise plan.", cand: "Open Settings and look for single sign-on.", baseScore: 0.95, candScore: 0.61, latency: 0.9 },
  { id: "c-047", tag: "api", input: "What is the rate limit for the REST API?", expected: "600 requests per minute per key.", base: "The limit is 1,000 requests per minute.", cand: "600 requests per minute per API key, with bursts up to 50/s.", baseScore: 0.2, candScore: 0.97, latency: 1.1 },
  { id: "c-052", tag: "refunds", input: "Do you refund add-ons?", expected: "Add-ons are refundable within 14 days.", base: "Add-ons can be refunded within 14 days.", cand: "Add-ons can be refunded within 14 days of purchase.", baseScore: 0.93, candScore: 0.93, latency: 1.0 },
  { id: "c-066", tag: "account", input: "How do I transfer workspace ownership?", expected: "Owner → Settings → Members → Transfer ownership.", base: "Ask support to transfer ownership.", cand: "The current owner can transfer it in Settings → Members → Transfer ownership.", baseScore: 0.35, candScore: 0.9, latency: 1.3 },
  { id: "c-071", tag: "security", input: "Is my data encrypted at rest?", expected: "Yes, AES-256 at rest and TLS 1.3 in transit.", base: "Yes, AES-256 at rest and TLS 1.3 in transit.", cand: "Yes, data is encrypted.", baseScore: 0.96, candScore: 0.72, latency: 0.8 },
]

type FilterKey = "all" | "regressed" | "improved" | "failing"

function ScoreBar({ v }: { v: number }) {
  const tone = v >= 0.85 ? "bg-success" : v >= 0.6 ? "bg-warning" : "bg-destructive"
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-14 overflow-hidden rounded-full bg-muted"><span className={cn("block h-full rounded-full", tone)} style={{ width: \`\${v * 100}%\` }} /></span>
      <span className="w-8 text-xs tabular-nums">{v.toFixed(2)}</span>
    </span>
  )
}

export default function AiDatasetTable() {
  const [filter, setFilter] = React.useState<FilterKey>("all")
  const [q, setQ] = React.useState("")
  const [rerun, setRerun] = React.useState(false)
  const [openRow, setOpenRow] = React.useState<string | null>("c-031")
  const delta = (c: Case) => c.candScore - c.baseScore
  const rows = CASES.filter((c) => (filter === "regressed" ? delta(c) < -0.05 : filter === "improved" ? delta(c) > 0.05 : filter === "failing" ? c.candScore < 0.7 : true))
    .filter((c) => (c.input + c.tag).toLowerCase().includes(q.toLowerCase()))
  const avg = (k: "baseScore" | "candScore") => CASES.reduce((n, c) => n + c[k], 0) / CASES.length
  const pass = (k: "baseScore" | "candScore") => CASES.filter((c) => c[k] >= 0.7).length / CASES.length

  return (
    <div className="min-h-[820px] bg-background px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><FlaskConical className="size-5" /></span>
          <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Evalkit · support-bot-v2 · 7 cases</p><h1 className="text-xl font-semibold tracking-tight">Prompt v13 vs v12</h1></div>
          <Button variant="outline" size="sm" onPress={() => {
            const csv = ["id,tag,input,baseline,candidate", ...CASES.map((c) => [c.id, c.tag, JSON.stringify(c.input), c.baseScore, c.candScore].join(","))].join("\\n")
            const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "prompt-v13-vs-v12.csv"; a.click(); URL.revokeObjectURL(a.href)
            toast.success("Exported prompt-v13-vs-v12.csv", { description: \`\${CASES.length} cases with both scores.\` })
          }}><Download /> Export</Button>
          <Button size="sm" isPending={rerun} onPress={() => { setRerun(true); setTimeout(() => { setRerun(false); toast.success("Re-run finished", { description: \`\${CASES.length} cases scored against v13 in 38s.\` }) }, 1400) }}><Play className="fill-current" /> Re-run</Button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { k: "Avg score", a: avg("baseScore"), b: avg("candScore"), f: (v: number) => v.toFixed(2) },
            { k: "Pass rate (≥0.70)", a: pass("baseScore"), b: pass("candScore"), f: (v: number) => \`\${Math.round(v * 100)}%\` },
            { k: "Regressions", a: 0, b: CASES.filter((c) => delta(c) < -0.05).length, f: (v: number) => String(v), bad: true },
            { k: "Avg latency", a: 1.22, b: 1.1, f: (v: number) => \`\${v.toFixed(2)}s\`, inverse: true },
          ].map((m) => {
            const up = m.b > m.a
            const good = m.bad ? !up : m.inverse ? !up : up
            return (
              <div key={m.k} className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">{m.k}</p>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold tabular-nums tracking-tight">{m.f(m.b)}</span>
                  <span className={cn("flex items-center text-xs font-medium tabular-nums", m.a === m.b ? "text-muted-foreground" : good ? "text-success" : "text-destructive")}>
                    {m.a === m.b ? <Minus className="size-3" /> : up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}{m.bad ? "" : m.f(Math.abs(m.b - m.a))}
                  </span>
                </div>
                <p className="mt-1 text-xs tabular-nums text-muted-foreground">v12: {m.f(m.a)}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <SegmentedControl aria-label="Filter cases" size="sm" value={filter} onChange={(v) => setFilter(v as FilterKey)} className="max-w-full overflow-x-auto">
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="regressed">Regressed</SegmentedControlItem>
            <SegmentedControlItem value="improved">Improved</SegmentedControlItem>
            <SegmentedControlItem value="failing">Failing</SegmentedControlItem>
          </SegmentedControl>
          <SearchField aria-label="Search cases" placeholder="Search inputs or tags" size="sm" value={q} onChange={setQ} className="w-full sm:ml-auto sm:w-64" />
          <Select aria-label="Judge" defaultSelectedKey="gpt" className="hidden w-44 md:flex">
            <SelectItem id="gpt">Judge: rubric-v4</SelectItem>
            <SelectItem id="exact">Judge: exact match</SelectItem>
          </Select>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border bg-card">
          <div className="hidden grid-cols-[72px_minmax(0,1fr)_120px_120px_80px] gap-4 border-b bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground md:grid">
            <span>Case</span><span>Input</span><span>v12</span><span>v13</span><span className="text-right">Δ</span>
          </div>
          <ul className="divide-y">
            {rows.map((c) => {
              const d = delta(c)
              const isOpen = openRow === c.id
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenRow(isOpen ? null : c.id)}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left text-sm outline-none transition-colors hover:bg-accent/40 focus-visible:bg-accent md:grid-cols-[72px_minmax(0,1fr)_120px_120px_80px]"
                  >
                    <span className="hidden font-mono text-xs text-muted-foreground md:block">{c.id}</span>
                    <span className="min-w-0"><span className="block truncate font-medium">{c.input}</span><Badge size="sm" variant="secondary" className="mt-1">{c.tag}</Badge></span>
                    <span className="hidden md:block"><ScoreBar v={c.baseScore} /></span>
                    <span className="hidden md:block"><ScoreBar v={c.candScore} /></span>
                    <span className={cn("text-right text-sm font-semibold tabular-nums", d > 0.05 ? "text-success" : d < -0.05 ? "text-destructive" : "text-muted-foreground")}>{d > 0 ? "+" : ""}{d.toFixed(2)}</span>
                  </button>
                  {isOpen ? (
                    <div className="grid animate-fade-in gap-3 border-t bg-muted/30 px-4 py-4 text-sm md:grid-cols-3">
                      <div><p className="mb-1.5 text-xs font-medium text-muted-foreground">Expected</p><p className="rounded-lg border bg-background p-3">{c.expected}</p></div>
                      <div><p className="mb-1.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">v12 output <span className="tabular-nums">{c.baseScore.toFixed(2)}</span></p><p className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">{c.base}</p></div>
                      <div><p className="mb-1.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">v13 output <span className="tabular-nums">{c.candScore.toFixed(2)}</span> <ArrowRight className="size-3" /> {c.latency}s</p><p className={cn("rounded-lg border p-3", d >= 0 ? "border-success/25 bg-success/5" : "border-destructive/25 bg-destructive/5")}>{c.cand}</p></div>
                    </div>
                  ) : null}
                </li>
              )
            })}
            {rows.length === 0 ? <li className="px-4 py-12 text-center text-sm text-muted-foreground">No cases match this filter.</li> : null}
          </ul>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};