var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { Heading } from "react-aria-components"
import { ArrowDownRight, ArrowUpRight, CalendarClock, FileDown, Link2, Lock, Share2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { CopyButton } from "@/components/ui/copy-button"
import { Input } from "@/components/ui/text-field"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Switch } from "@/components/ui/switch"
import { Toaster, toast } from "@/components/ui/toast"
import { ComboChart } from "@/components/ui/combo-chart"
import { BulletChart } from "@/components/ui/bullet-chart"
import { BarList } from "@/components/ui/bar-list"
import { CohortTable, type Cohort } from "@/components/ui/cohort-table"
import { ChangePreview, type FieldChange } from "@/components/ui/change-preview"
import { ProvenanceTag } from "@/components/ui/provenance-tag"
import {
  SuggestionActions, SuggestionBody, SuggestionCard, SuggestionChanges, SuggestionContent, SuggestionEvidence,
  SuggestionEvidenceItem, SuggestionFooter, SuggestionHeader, SuggestionTitle,
} from "@/components/ui/suggestion-card"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight monthly sales report",
  description: "The monthly sales report written as a briefing in the Daylight theme: an editorial headline and summary whose numbers are computed from the data, a This month / Last month / Quarter switch that recomputes everything, five short sections (revenue against margin, team against target, pipeline, retention, top accounts with photos) each with a one-line takeaway, an assistant suggestion that explains the margin dip with evidence, and Share, Export PDF and a monthly schedule.",
  category: "CRM",
  tags: ["crm", "report", "sales", "monthly", "briefing", "daylight", "assistant", "combo chart", "bullet chart", "cohort", "photography"],
  agent: "Set data-theme=\\"daylight\\" on the root (already done). Replace MONTHS (revenue and margin), DEALS (won deals by rep and month), TARGETS, PIPELINE (open pipeline at each period's end), COHORTS_RAW and ACCOUNTS with your data; every sentence, takeaway and chart is computed from them through summarize(period). The SuggestionCard's onAccept adds a task and a report note and returns an undo function. Wire Share to your link service, Export PDF to your renderer and the Schedule switch to your mailer.",
  height: 1600,
} satisfies Meta

/* ---------------------------------------------------------------- data */

type Rep = "Dana Ortiz" | "Maya Chen" | "Jonah Okafor"
const REPS: Rep[] = ["Maya Chen", "Dana Ortiz", "Jonah Okafor"]
/** Monthly new-business target per rep. */
const TARGETS: Record<Rep, number> = { "Maya Chen": 60000, "Dana Ortiz": 40000, "Jonah Okafor": 35000 }

/** Billed revenue and gross margin (%), Dec 2025 to Nov 2026. Northwind's fiscal year ends in November. */
const MONTHS = [
  { m: "Dec", revenue: 168000, margin: 34.1 },
  { m: "Jan", revenue: 162000, margin: 33.8 },
  { m: "Feb", revenue: 171000, margin: 34.6 },
  { m: "Mar", revenue: 179000, margin: 35.0 },
  { m: "Apr", revenue: 184000, margin: 35.4 },
  { m: "May", revenue: 190000, margin: 35.9 },
  { m: "Jun", revenue: 188000, margin: 35.2 },
  { m: "Jul", revenue: 196000, margin: 36.0 },
  { m: "Aug", revenue: 203000, margin: 36.4 },
  { m: "Sep", revenue: 209000, margin: 36.1 },
  { m: "Oct", revenue: 218000, margin: 36.8 },
  { m: "Nov", revenue: 231000, margin: 33.9 },
]

type AccountId = "brightline" | "oakridge" | "harbor" | "halcyon" | "fieldwork" | "lumen" | "cedar"
/** Won deals (new business and expansions). \`month\` indexes MONTHS. */
const DEALS: { account: AccountId; rep: Rep; amount: number; month: number }[] = [
  { account: "brightline", rep: "Maya Chen", amount: 41200, month: 6 },
  { account: "cedar", rep: "Dana Ortiz", amount: 9800, month: 6 },
  { account: "oakridge", rep: "Jonah Okafor", amount: 22400, month: 6 },
  { account: "halcyon", rep: "Maya Chen", amount: 31800, month: 7 },
  { account: "lumen", rep: "Dana Ortiz", amount: 28600, month: 7 },
  { account: "fieldwork", rep: "Jonah Okafor", amount: 30100, month: 7 },
  { account: "brightline", rep: "Maya Chen", amount: 36500, month: 8 },
  { account: "harbor", rep: "Dana Ortiz", amount: 37900, month: 8 },
  { account: "oakridge", rep: "Jonah Okafor", amount: 29300, month: 8 },
  { account: "halcyon", rep: "Maya Chen", amount: 38400, month: 9 },
  { account: "brightline", rep: "Maya Chen", amount: 15600, month: 9 },
  { account: "cedar", rep: "Dana Ortiz", amount: 14200, month: 9 },
  { account: "harbor", rep: "Dana Ortiz", amount: 19500, month: 9 },
  { account: "lumen", rep: "Dana Ortiz", amount: 8600, month: 9 },
  { account: "oakridge", rep: "Jonah Okafor", amount: 26000, month: 9 },
  { account: "brightline", rep: "Maya Chen", amount: 41500, month: 10 },
  { account: "harbor", rep: "Dana Ortiz", amount: 24000, month: 10 },
  { account: "fieldwork", rep: "Dana Ortiz", amount: 12750, month: 10 },
  { account: "oakridge", rep: "Jonah Okafor", amount: 21900, month: 10 },
  { account: "brightline", rep: "Maya Chen", amount: 52800, month: 11 },
  { account: "halcyon", rep: "Maya Chen", amount: 24000, month: 11 },
  { account: "cedar", rep: "Dana Ortiz", amount: 18400, month: 11 },
  { account: "lumen", rep: "Dana Ortiz", amount: 9200, month: 11 },
  { account: "harbor", rep: "Dana Ortiz", amount: 6400, month: 11 },
  { account: "oakridge", rep: "Jonah Okafor", amount: 31500, month: 11 },
  { account: "fieldwork", rep: "Jonah Okafor", amount: 8700, month: 11 },
]

/** Open pipeline by stage at the end of a month: [value, deals]. */
const STAGES = ["Talking", "Proposal", "Negotiating", "Verbal yes"] as const
const PIPELINE: Record<number, [number, number][]> = {
  8: [[29000, 3], [64100, 3], [40300, 2], [12000, 1]],
  10: [[38200, 4], [92400, 4], [61700, 3], [18400, 1]],
  11: [[41600, 4], [76800, 3], [44250, 2], [24000, 1]],
}

type Account = { name: string; kind: string; owner: Rep; revenue: number[]; margin: number[] }
/** Monthly billed revenue and gross margin (%), Jun to Nov. */
const ACCOUNTS: Record<AccountId, Account> = {
  brightline: { name: "Brightline Property", kind: "14 buildings", owner: "Maya Chen", revenue: [31200, 32800, 34100, 35400, 36600, 38200], margin: [37, 38, 38, 39, 38, 39] },
  oakridge: { name: "Oakridge Apartments", kind: "220 units", owner: "Jonah Okafor", revenue: [17400, 18100, 19600, 20300, 21000, 22400], margin: [35, 36, 36, 37, 37, 37] },
  harbor: { name: "Harbor Labs", kind: "Biotech lab", owner: "Dana Ortiz", revenue: [0, 0, 12600, 17800, 19900, 21400], margin: [0, 0, 39, 38, 36, 21] },
  halcyon: { name: "Halcyon Coworking", kind: "3 floors", owner: "Maya Chen", revenue: [12100, 13800, 14200, 15100, 15600, 16300], margin: [34, 35, 35, 36, 36, 36] },
  fieldwork: { name: "Fieldwork Studio", kind: "Design studio", owner: "Jonah Okafor", revenue: [0, 9600, 10400, 10800, 11600, 12800], margin: [0, 31, 31, 31, 29, 14] },
  lumen: { name: "Lumen Clinics", kind: "3 clinics", owner: "Dana Ortiz", revenue: [0, 8900, 9400, 10600, 11100, 11800], margin: [0, 41, 41, 40, 41, 40] },
  cedar: { name: "Cedar & Stone", kind: "Landscape & masonry", owner: "Dana Ortiz", revenue: [6800, 7100, 7300, 8200, 8600, 9100], margin: [33, 33, 34, 34, 33, 34] },
}
const ACCOUNT_OFFSET = 6 // ACCOUNTS revenue[0] is MONTHS[6] (Jun)

/** New customer accounts signed each month, and how many were still active in each later month. */
const COHORTS_RAW: { label: string; values: number[] }[] = [
  { label: "Dec", values: [18, 16, 15, 14, 14, 13, 13, 12, 12, 12, 11, 11] },
  { label: "Jan", values: [14, 12, 11, 11, 10, 10, 10, 9, 9, 9, 9] },
  { label: "Feb", values: [21, 19, 17, 16, 16, 15, 15, 14, 14, 14] },
  { label: "Mar", values: [19, 17, 16, 15, 14, 14, 13, 13, 13] },
  { label: "Apr", values: [24, 21, 20, 19, 18, 17, 17, 17] },
  { label: "May", values: [17, 16, 15, 14, 14, 13, 13] },
  { label: "Jun", values: [26, 25, 23, 22, 22, 21] },
  { label: "Jul", values: [28, 26, 25, 24, 24] },
  { label: "Aug", values: [22, 21, 20, 19] },
  { label: "Sep", values: [30, 28, 27] },
  { label: "Oct", values: [25, 24] },
  { label: "Nov", values: [31] },
]

type FollowUp = { id: string; title: string; who: Rep; due: string; done?: boolean; assistant?: boolean }
const FOLLOW_UPS: FollowUp[] = [
  { id: "f1", title: "Send Harbor Labs the renewal draft", who: "Dana Ortiz", due: "Thu 3 Dec" },
  { id: "f2", title: "Kickoff call with Oakridge Apartments", who: "Jonah Okafor", due: "Mon 30 Nov" },
]

/* ---------------------------------------------------------------- the maths */

type Period = "this" | "last" | "quarter"
const PERIODS: Record<Period, { months: number[]; prior: number[]; name: string; title: string; prev: string; asOf: string; chart: "months" | "quarters" }> = {
  this: { months: [11], prior: [10], name: "November", title: "November at Northwind", prev: "October", asOf: "1–29 Nov 2026", chart: "months" },
  last: { months: [10], prior: [9], name: "October", title: "October at Northwind", prev: "September", asOf: "1–31 Oct 2026", chart: "months" },
  quarter: { months: [9, 10, 11], prior: [6, 7, 8], name: "fiscal Q4", title: "The fourth quarter at Northwind", prev: "Q3", asOf: "Sep–Nov 2026", chart: "quarters" },
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const pct = (a: number, b: number) => (b ? (a / b) * 100 : 0)
const money = (v: number) => formatCurrency(Math.round(v / 100) * 100)
const short = (v: number) => (v >= 1000 ? \`$\${(v / 1000).toFixed(v >= 100000 ? 0 : 1).replace(/\\.0$/, "")}k\` : \`$\${v}\`)
const firstName = (n: string) => n.split(" ")[0]

function revenueOf(months: number[]) {
  const revenue = sum(months.map((i) => MONTHS[i]!.revenue))
  const margin = sum(months.map((i) => MONTHS[i]!.revenue * MONTHS[i]!.margin)) / revenue
  return { revenue, margin }
}

function summarize(period: Period) {
  const p = PERIODS[period]
  const now = revenueOf(p.months)
  const before = revenueOf(p.prior)
  const end = p.months[p.months.length - 1]!
  const priorEnd = p.prior[p.prior.length - 1]!

  const won = DEALS.filter((d) => p.months.includes(d.month))
  const booked = sum(won.map((d) => d.amount))
  const reps = REPS.map((name) => {
    const value = sum(won.filter((d) => d.rep === name).map((d) => d.amount))
    const target = TARGETS[name] * p.months.length
    return { name, value, target, attainment: pct(value, target) }
  })
  const teamTarget = sum(reps.map((r) => r.target))
  const leader = [...reps].sort((a, b) => b.attainment - a.attainment)[0]!

  const byAccount = new Map<AccountId, number>()
  for (const d of won) byAccount.set(d.account, (byAccount.get(d.account) ?? 0) + d.amount)
  const [topNewId, topNew] = [...byAccount.entries()].sort((a, b) => b[1] - a[1])[0]!

  const accounts = (Object.keys(ACCOUNTS) as AccountId[]).map((id) => {
    const a = ACCOUNTS[id]
    const at = (ms: number[], key: "revenue" | "margin") => ms.map((m) => a[key][m - ACCOUNT_OFFSET] ?? 0)
    const rev = sum(at(p.months, "revenue"))
    const prevRev = sum(at(p.prior, "revenue"))
    const marg = rev ? sum(p.months.map((m) => (a.revenue[m - ACCOUNT_OFFSET] ?? 0) * (a.margin[m - ACCOUNT_OFFSET] ?? 0))) / rev : 0
    return { id, ...a, rev, prevRev, marg, change: prevRev ? pct(rev - prevRev, prevRev) : null }
  }).sort((a, b) => b.rev - a.rev)

  const stages = PIPELINE[end]!
  const prevStages = PIPELINE[priorEnd] ?? PIPELINE[8]!
  const open = sum(stages.map((s) => s[0]))
  const prevOpen = sum(prevStages.map((s) => s[0]))
  const biggest = stages.reduce((bi, s, i) => (s[0] > stages[bi]![0] ? i : bi), 0)

  const chart = p.chart === "months"
    ? MONTHS.slice(end - 5, end + 1).map((m) => ({ month: m.m, revenue: m.revenue, margin: m.margin }))
    : [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]].map((ms, q) => { const r = revenueOf(ms); return { month: \`Q\${q + 1}\`, revenue: r.revenue, margin: Math.round(r.margin * 10) / 10 } })

  return { p, now, before, booked, reps, teamTarget, leader, topNewId, topNew, accounts, stages, open, prevOpen, biggest, chart, end }
}

/** Margin points each account cost the whole business, month over month (revenue-weighted). */
function marginDrag(id: AccountId, month: number) {
  const a = ACCOUNTS[id]
  const i = month - ACCOUNT_OFFSET
  return ((a.revenue[i] ?? 0) * ((a.margin[i - 1] ?? 0) - (a.margin[i] ?? 0))) / MONTHS[month]!.revenue
}

function cohortsFor(period: Period): { cohorts: Cohort[]; label: (i: number) => string; short: (i: number) => string } {
  const asOf = PERIODS[period].months.at(-1)!
  if (period === "quarter") {
    // Quarterly cohorts: three signup months each, measured every three months.
    const cohorts = [0, 1, 2, 3].map((q) => {
      const members = COHORTS_RAW.slice(q * 3, q * 3 + 3)
      const values: number[] = []
      for (let k = 0; ; k++) {
        const cells = members.map((c) => c.values[k * 3])
        if (cells.some((v) => v == null)) break
        values.push(sum(cells as number[]))
      }
      return { label: \`Q\${q + 1}\`, size: sum(members.map((c) => c.values[0]!)), values }
    })
    return { cohorts, label: (i) => \`Quarter \${i}\`, short: (i) => \`Q+\${i}\` }
  }
  const cohorts = COHORTS_RAW.slice(asOf - 5, asOf + 1).map((c, r, all) => ({
    label: c.label,
    size: c.values[0]!,
    values: c.values.slice(0, all.length - r),
  }))
  return { cohorts, label: (i) => \`Month \${i}\`, short: (i) => \`M\${i}\` }
}

/* ---------------------------------------------------------------- parts */

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const x of [t.ready, t.finished, t.updateCallbackDone]) x.catch(() => {})
}

/** A number inside a sentence: bold, tabular, foreground. */
function N({ children, tone }: { children: React.ReactNode; tone?: "up" | "down" | "warn" }) {
  return <b className={cn("font-semibold tabular-nums", tone === "up" ? "text-success" : tone === "warn" ? "text-warning" : "text-foreground")}>{children}</b>
}

function Delta({ value, suffix = "%" }: { value: number | null; suffix?: string }) {
  if (value == null) return <span className="text-muted-foreground">New</span>
  const up = value >= 0
  const I = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn("inline-flex items-center gap-0.5 tabular-nums", up ? "text-success" : "text-warning")}>
      <I aria-hidden className="size-3.5" />{up ? "+" : "−"}{Math.abs(value).toFixed(1)}{suffix}
    </span>
  )
}

function Section({ n, id, title, takeaway, children }: { n: number; id: string; title: string; takeaway: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t py-8 sm:py-10 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
      <div className="min-w-0">
        <div className="text-xs tabular-nums text-muted-foreground">{String(n).padStart(2, "0")}</div>
        <h2 id={id} className="mt-1 font-display text-[22px] leading-tight tracking-[-0.01em]">{title}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-foreground/70">{takeaway}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/* ---------------------------------------------------------------- block */

export default function CrmDaylightReports() {
  const [period, setPeriod] = React.useState<Period>("this")
  const [scheduled, setScheduled] = React.useState(false)
  const [note, setNote] = React.useState(false)
  const [followUps, setFollowUps] = React.useState(FOLLOW_UPS)
  const s = React.useMemo(() => summarize(period), [period])
  const coh = React.useMemo(() => cohortsFor(period), [period])

  const marginDelta = s.now.margin - s.before.margin
  const revDelta = pct(s.now.revenue - s.before.revenue, s.before.revenue)
  const pipeDelta = pct(s.open - s.prevOpen, s.prevOpen)
  const teamValue = sum(s.reps.map((r) => r.value))
  const atTarget = s.reps.filter((r) => r.value >= r.target)
  const top = s.accounts.slice(0, 5)
  const topShareNew = pct(s.topNew, s.booked)
  const topNewName = ACCOUNTS[s.topNewId].name

  // The suggestion is about November's margin dip; its numbers come from the account data.
  const nov = 11
  const harborDrag = marginDrag("harbor", nov)
  const fieldDrag = marginDrag("fieldwork", nov)
  const novDip = MONTHS[10]!.margin - MONTHS[11]!.margin
  const explained = harborDrag + fieldDrag
  const marginRow = (id: AccountId) => { const m = ACCOUNTS[id].margin; return { from: \`\${m[4]}%\`, to: \`\${m[5]}%\` } }
  const EVIDENCE: FieldChange[] = [
    { field: "Harbor Labs", ...marginRow("harbor"), tone: "negative" },
    { field: "Fieldwork Studio", ...marginRow("fieldwork"), tone: "negative" },
    { field: "All other accounts", from: "37%", to: "37%" },
  ]
  const CHANGES: FieldChange[] = [
    { field: "Task", to: "Pricing review for Harbor Labs and Fieldwork Studio · Dana, Fri 4 Dec" },
    { field: "Report note", to: "Margin dip traced to two accounts on 2025 rates" },
  ]

  // Cohort takeaway: share kept after 3 periods, recent cohorts against older ones.
  const keptAt = (k: number, cs: Cohort[]) => { const reached = cs.filter((c) => c.values[k] != null); return reached.length ? pct(sum(reached.map((c) => c.values[k] as number)), sum(reached.map((c) => c.size))) : null }
  const m1 = keptAt(1, coh.cohorts)
  const m3 = keptAt(Math.min(3, coh.cohorts[0]!.values.length - 1), coh.cohorts)

  const onPeriod = (v: string) => transition(() => setPeriod(v as Period))

  const acceptSuggestion = () => {
    const task: FollowUp = { id: "pricing", title: "Pricing review for Harbor Labs and Fieldwork Studio", who: "Dana Ortiz", due: "Fri 4 Dec", assistant: true }
    transition(() => { setFollowUps((f) => [task, ...f]); setNote(true) })
    return () => transition(() => { setFollowUps((f) => f.filter((x) => x.id !== "pricing")); setNote(false) })
  }

  const shareUrl = \`https://northwind.senova.app/reports/sales-\${period === "quarter" ? "fy26-q4" : period === "this" ? "2026-11" : "2026-10"}\`

  return (
    <div data-theme="daylight" className="min-h-svh bg-background text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-[12px] font-semibold text-primary-foreground">N</span>
            <span className="text-muted-foreground">Reports</span><span className="text-muted-foreground/60">/</span>
            <span className="truncate font-medium">Monthly sales</span>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-x-2 gap-y-2">
            <Switch size="sm" isSelected={scheduled} onChange={(v) => {
              setScheduled(v)
              if (v) toast.success("Scheduled monthly", { description: "Emailed to Dana, Maya and Jonah on the 1st at 08:00. Next: Tue 1 Dec." })
              else toast("Monthly email turned off")
            }} className="mr-1 text-[13px]">Schedule monthly</Switch>
            <PopoverTrigger>
              <Button variant="outline" size="sm"><Share2 /> Share</Button>
              <Popover placement="bottom end" className="w-[min(340px,calc(100vw-32px))]">
                <Heading slot="title" className="text-sm font-semibold">Share this report</Heading>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" /> Anyone at Northwind with the link can view it.</p>
                <div className="mt-3 flex gap-2">
                  <Input aria-label="Report link" readOnly value={shareUrl} className="h-8 min-w-0 text-xs" onFocus={(e) => e.currentTarget.select()} />
                  <CopyButton value={shareUrl} variant="outline" size="sm" label="Copy" copiedLabel="Copied" onCopy={() => toast.success("Link copied", { description: "Paste it in Slack or an email." })} />
                </div>
                <div className="mt-3 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <Link2 className="size-3.5" /> The link always shows the {PERIODS[period].name} figures.
                </div>
              </Popover>
            </PopoverTrigger>
            <Button size="sm" onPress={() => toast.success(\`Exported \${period === "quarter" ? "Northwind-FY26-Q4" : \`Northwind-\${PERIODS[period].name}-2026\`}-sales.pdf\`, { description: "6 pages · charts, takeaways and the top accounts table." })}><FileDown /> Export PDF</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 pb-20 sm:px-8">
        {/* Editorial header */}
        <div className="grid gap-8 pb-8 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <p className="text-[13px] text-muted-foreground">Sales report · <span className="tabular-nums">{s.p.asOf}</span> · prepared Sat 29 Nov</p>
              <SegmentedControl aria-label="Period" size="sm" value={period} onChange={onPeriod} className="sm:ml-auto">
                <SegmentedControlItem value="this">This month</SegmentedControlItem>
                <SegmentedControlItem value="last">Last month</SegmentedControlItem>
                <SegmentedControlItem value="quarter">Quarter</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <div style={{ viewTransitionName: "rp-summary" }}>
              <h1 className="mt-5 font-display text-[38px] leading-[1.05] tracking-[-0.02em] sm:text-[52px]">{s.p.title}</h1>
              <p className="mt-5 max-w-[680px] font-display text-[19px] leading-[1.55] text-foreground/75 sm:text-[21px]">
                In {s.p.name} Northwind billed <N>{money(s.now.revenue)}</N>, {revDelta >= 0 ? "up" : "down"} <N tone={revDelta >= 0 ? "up" : "warn"}>{Math.abs(revDelta).toFixed(1)}%</N> on {s.p.prev}, and booked <N>{money(s.booked)}</N> of new work.{" "}
                Gross margin {marginDelta >= 0 ? "rose" : "slipped"} {Math.abs(marginDelta).toFixed(1)} points to <N tone={marginDelta < 0 ? "warn" : undefined}>{s.now.margin.toFixed(1)}%</N>
                {marginDelta < -1 && period === "this" ? <>, most of it at two accounts.</> : "."}{" "}
                {s.leader.name} led the team at <N>{Math.round(s.leader.attainment)}%</N> of target, and <N>{money(s.open)}</N> is open in the pipeline.
              </p>
            </div>
          </div>
          <figure className="hidden lg:block">
            <Photo name="hero" className="aspect-[5/4] w-full rounded-2xl" alt="Northwind's largest site, an office block on the water" />
            <figcaption className="mt-2 text-xs text-muted-foreground">Brightline's Riverside building, Northwind's largest site since June.</figcaption>
          </figure>
        </div>

        {/* The assistant's suggestion */}
        <div className="pb-10">
          <SuggestionCard
            aria-label="Suggested follow-up on the margin dip"
            onAccept={acceptSuggestion}
            acceptedMessage="Pricing review added"
            acceptedDescription="A task for Dana on Fri 4 Dec and a note in this report."
            className="shadow-[0_1px_1px_rgb(0_0_0/0.03),0_12px_32px_-12px_hsl(var(--shadow-color)/0.25)]"
          >
            <SuggestionContent media={<div className="flex -space-x-3"><Photo name="harbor" className="size-14 rounded-[10px] ring-2 ring-card" /><Photo name="fieldwork" className="size-14 rounded-[10px] ring-2 ring-card" /></div>}>
              <SuggestionHeader noticedAt="07:40" />
              <SuggestionTitle>Harbor Labs and Fieldwork Studio explain most of November's margin dip</SuggestionTitle>
              <SuggestionBody>
                Margin fell {novDip.toFixed(1)} points this month; these two accounts explain {explained.toFixed(1)} of them. Both still bill on the 2025 rate card while crew hours went up: weekend lab cleans at Harbor, the new second floor at Fieldwork.
              </SuggestionBody>
              <SuggestionEvidence>
                <li className="w-full">
                  <p className="mb-1.5 text-xs text-muted-foreground">Gross margin, October → November</p>
                  <ChangePreview aria-label="Margins month over month" changes={EVIDENCE} variant="stacked" className="max-w-[440px]" />
                </li>
                <SuggestionEvidenceItem kind="note">Crew hours at the two sites rose 41% in November; their invoices rose 7%.</SuggestionEvidenceItem>
              </SuggestionEvidence>
            </SuggestionContent>
            <SuggestionFooter>
              <SuggestionChanges changes={CHANGES} />
              <SuggestionActions acceptLabel="Add review and note" />
            </SuggestionFooter>
          </SuggestionCard>
        </div>

        <div key={period} className="animate-fade-in">
          {/* 1. Revenue against margin */}
          <Section n={1} id="rp-revenue" title="Revenue against margin"
            takeaway={period === "this"
              ? <>Revenue hit a new high while margin fell to its lowest since January. Without Harbor Labs and Fieldwork it would be <N>{(s.now.margin + explained).toFixed(1)}%</N>.</>
              : <>Revenue {revDelta >= 0 ? "grew" : "fell"} <N>{Math.abs(revDelta).toFixed(1)}%</N> on {s.p.prev} and margin {marginDelta >= 0 ? "held up" : "slipped"} at <N>{s.now.margin.toFixed(1)}%</N>.</>}>
            <div className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <div><span className="text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{money(s.now.revenue)}</span> <span className="text-xs text-muted-foreground">billed</span></div>
                <div className="text-[13px]"><span className="font-medium tabular-nums">{s.now.margin.toFixed(1)}%</span> <span className="text-muted-foreground">margin</span> <Delta value={marginDelta} suffix=" pts" /></div>
              </div>
              <ComboChart
                className="mt-3"
                data={s.chart}
                index="month"
                bars={[{ key: "revenue", label: "Revenue", color: "color-mix(in oklab, var(--foreground) 78%, var(--card))" }]}
                lines={[{ key: "margin", label: "Gross margin", color: "var(--chart-3)" }]}
                valueFormat="currency"
                lineFormat="percent"
                lineMinValue={30}
                lineMaxValue={38}
                height={240}
                barSize={28}
                label={s.p.chart === "months" ? "Monthly revenue and gross margin" : "Quarterly revenue and gross margin"}
              />
            </div>
            {note ? (
              <aside aria-label="Report note" style={{ viewTransitionName: "rp-note" }} className="mt-3 rounded-xl border border-info/25 bg-info/[0.06] px-4 py-3 text-[13.5px] leading-relaxed">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="font-semibold">Note: margin dip traced to two accounts</span>
                  <ProvenanceTag kind="assistant" name="Assistant" at="now" size="sm" detail="Added by the assistant, approved by Dana Ortiz" />
                </div>
                <p className="text-foreground/75">Harbor Labs and Fieldwork Studio are still on 2025 rates while crew hours rose; together they cost {explained.toFixed(1)} margin points in November. Dana is reviewing their pricing on Fri 4 Dec.</p>
              </aside>
            ) : null}
          </Section>

          {/* 2. Team against target */}
          <Section n={2} id="rp-team" title="Team against target"
            takeaway={<>{atTarget.length ? <>{atTarget.map((r) => firstName(r.name)).join(" and ")} {atTarget.length === 1 ? "is" : "are"} past target</> : <>Nobody reached target</>}; the team booked <N>{Math.round(pct(teamValue, s.teamTarget))}%</N> of its {money(s.teamTarget)} goal.</>}>
            <div className="grid gap-5 rounded-2xl border bg-card p-4 sm:p-5">
              {s.reps.map((r) => (
                <div key={r.name} className="flex items-start gap-3">
                  <Avatar name={r.name} size="xs" className="mt-0.5 hidden sm:inline-flex" />
                  <BulletChart
                    className="min-w-0 flex-1"
                    label={r.name}
                    description={\`\${s.p.months.length > 1 ? "Quarter" : "Monthly"} target \${short(r.target)}\`}
                    value={r.value}
                    target={r.target}
                    ranges={[r.target * 0.7, r.target * 0.9, Math.max(r.target * 1.3, r.value * 1.08)]}
                    valueFormat={short}
                    color="var(--foreground)"
                    ratingLabels={{ poor: "Behind", ok: "Close", good: "On target" }}
                  />
                </div>
              ))}
            </div>
          </Section>

          {/* 3. Pipeline */}
          <Section n={3} id="rp-pipeline" title="Pipeline by stage"
            takeaway={<>{STAGES[s.biggest]} holds <N>{Math.round(pct(s.stages[s.biggest]![0], s.open))}%</N> of open pipeline. Overall it is {pipeDelta >= 0 ? "up" : "down"} <N tone={pipeDelta >= 0 ? "up" : "warn"}>{Math.abs(pipeDelta).toFixed(0)}%</N> on the end of {s.p.prev}.</>}>
            <div className="rounded-2xl border bg-card p-4 sm:p-5">
              <BarList
                aria-label="Open pipeline by stage"
                nameLabel="Stage"
                valueLabel="Open value"
                sortOrder="none"
                valueFormat="currency"
                color="var(--foreground)"
                data={s.stages.map(([value, deals], i) => ({ name: STAGES[i]!, value, meta: \`\${deals} \${deals === 1 ? "deal" : "deals"}\` }))}
                onSelect={(item) => toast(\`\${item.name}: \${formatCurrency(item.value)}\`, { description: "Opens the deals board filtered to this stage." })}
              />
              <div className="mt-3 flex justify-between border-t pt-3 text-[13px]">
                <span className="text-muted-foreground">Open at the end of {s.p.name}</span>
                <span className="font-semibold tabular-nums">{formatCurrency(s.open)}</span>
              </div>
            </div>
          </Section>

          {/* 4. Retention */}
          <Section n={4} id="rp-retention" title="Customer retention"
            takeaway={<>Of the accounts signed in the last {period === "quarter" ? "year" : "six months"}, <N>{Math.round(m1 ?? 100)}%</N> are still with us a {period === "quarter" ? "quarter" : "month"} later{m3 != null && coh.cohorts[0]!.values.length > 3 ? <> and <N>{Math.round(m3)}%</N> after three</> : null}.</>}>
            <div className="rounded-2xl border bg-card p-4 sm:p-5">
              <CohortTable
                cohorts={coh.cohorts}
                periodLabel={coh.label}
                periodShortLabel={coh.short}
                unit="accounts"
                color="var(--chart-3)"
                label={period === "quarter" ? "Account retention by signup quarter" : "Account retention by signup month"}
                title={<p className="text-[13px] text-muted-foreground">{period === "quarter" ? "Accounts by signup quarter" : "Accounts by signup month"}</p>}
              />
            </div>
          </Section>

          {/* 5. Top accounts */}
          <Section n={5} id="rp-accounts" title="Top accounts"
            takeaway={<>{topNewName.split(" ")[0]} alone is <N>{Math.round(topShareNew)}%</N> of new revenue and {Math.round(pct(s.accounts.find((a) => a.id === s.topNewId)!.rev, s.now.revenue))}% of everything billed.</>}>
            <div className="overflow-hidden rounded-2xl border bg-card">
              <table className="w-full text-left text-[13px]">
                <thead className="text-xs text-muted-foreground">
                  <tr className="border-b">
                    <th scope="col" className="px-4 py-2.5 font-medium">Account</th>
                    <th scope="col" className="hidden px-4 py-2.5 font-medium md:table-cell">Owner</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium">Billed</th>
                    <th scope="col" className="hidden px-4 py-2.5 text-right font-medium sm:table-cell">vs {s.p.prev}</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium">Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((a) => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="px-4 py-2.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <Photo name={a.id} className="size-9 shrink-0 rounded-lg" />
                          <div className="min-w-0 leading-tight">
                            <div className="truncate font-semibold">{a.name}</div>
                            <div className="truncate text-xs text-muted-foreground">{a.kind}</div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-2.5 md:table-cell"><span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={a.owner} size="xs" />{a.owner}</span></td>
                      <td className="px-4 py-2.5 text-right font-medium tabular-nums">{formatCurrency(a.rev)}</td>
                      <td className="hidden px-4 py-2.5 text-right sm:table-cell"><Delta value={a.change} /></td>
                      <td className={cn("px-4 py-2.5 text-right tabular-nums", a.marg < 25 ? "font-medium text-warning" : "text-foreground/80")}>{a.marg.toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>

        {/* Follow-ups */}
        <section aria-labelledby="rp-next" className="grid gap-4 border-t py-8 sm:py-10 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
          <div>
            <div className="text-xs text-muted-foreground">Next</div>
            <h2 id="rp-next" className="mt-1 font-display text-[22px] leading-tight tracking-[-0.01em]">Follow-ups</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-foreground/70">{followUps.filter((f) => !f.done).length} open before the next report.</p>
          </div>
          <ul className="divide-y rounded-2xl border bg-card">
            {followUps.map((f) => (
              <li key={f.id} style={{ viewTransitionName: \`rp-\${f.id}\` }} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <Checkbox isSelected={!!f.done} onChange={(v) => setFollowUps((all) => all.map((x) => (x.id === f.id ? { ...x, done: v } : x)))} className="min-w-0 flex-1">
                  <span className={cn("text-[13.5px]", f.done && "text-muted-foreground line-through")}>{f.title}</span>
                </Checkbox>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {f.assistant ? <ProvenanceTag kind="assistant" name="Assistant" size="sm" hideTime /> : null}
                  <Avatar name={f.who} size="xs" />
                  <span className="inline-flex items-center gap-1 tabular-nums"><CalendarClock className="size-3.5" />{f.due}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};