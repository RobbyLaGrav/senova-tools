var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Disclosure, DisclosurePanel, Heading } from "react-aria-components"
import { ChevronRight, Minus, Plus, Target, TrendingDown, TrendingUp } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { Progress } from "@/components/ui/progress"
import { Sparkline } from "@/components/ui/sparkline"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "OKRs: objectives with key result progress",
  description: "Quarterly OKRs: company and team tabs, objectives with confidence and overall progress rings, expandable key results with current vs target, trend sparklines and quick check-in steppers.",
  category: "Productivity",
  tags: ["okr", "goals", "objectives", "key results", "progress", "planning", "check-in"],
  agent: "Use as a goals page. Replace OBJECTIVES; each key result has start, current and target. The +/− buttons simulate a check-in; save it to your goals API.",
  height: 840,
} satisfies Meta

interface KR { id: string; title: string; start: number; current: number; target: number; unit: string; owner: string; trend: number[] }
interface Obj { id: string; title: string; team: string; owner: string; confidence: "High" | "Medium" | "Low"; krs: KR[] }

const OBJECTIVES: Obj[] = [
  { id: "o1", title: "Make onboarding effortless for new teams", team: "Company", owner: "Maya Chen", confidence: "High", krs: [
    { id: "k1", title: "Raise week-1 activation", start: 31, current: 44, target: 55, unit: "%", owner: "Lily Chen", trend: [31, 33, 35, 38, 40, 43, 44] },
    { id: "k2", title: "Cut time to first dashboard", start: 14, current: 6, target: 3, unit: " min", owner: "Kai Brennan", trend: [14, 12, 11, 9, 8, 7, 6] },
    { id: "k3", title: "Onboarding CSAT", start: 3.9, current: 4.5, target: 4.6, unit: "/5", owner: "Ana Lima", trend: [3.9, 4, 4.1, 4.2, 4.4, 4.4, 4.5] },
  ] },
  { id: "o2", title: "Become the trusted choice for enterprise", team: "Company", owner: "Jonas Weber", confidence: "Medium", krs: [
    { id: "k4", title: "Close enterprise ARR", start: 0, current: 1.4, target: 3, unit: "M", owner: "Priya Shah", trend: [0, 0.2, 0.4, 0.7, 0.9, 1.2, 1.4] },
    { id: "k5", title: "Ship SOC 2 Type II and EU residency", start: 0, current: 1, target: 2, unit: " of 2", owner: "Mo Farah", trend: [0, 0, 0, 1, 1, 1, 1] },
  ] },
  { id: "o3", title: "Build a product people recommend", team: "Company", owner: "Lily Chen", confidence: "Low", krs: [
    { id: "k6", title: "NPS", start: 32, current: 36, target: 50, unit: "", owner: "Aiko Tanaka", trend: [32, 31, 33, 34, 34, 35, 36] },
    { id: "k7", title: "Referral signups per month", start: 120, current: 210, target: 600, unit: "", owner: "Ana Lima", trend: [120, 130, 150, 160, 180, 200, 210] },
  ] },
]
const progressOf = (k: KR) => Math.max(0, Math.min(100, ((k.current - k.start) / (k.target - k.start)) * 100))
const CONF = { High: "success", Medium: "warning", Low: "destructive" } as const

export default function ProdOkrs() {
  const [objs, setObjs] = React.useState(OBJECTIVES)
  const [tab, setTab] = React.useState("company")
  const step = (oid: string, kid: string, dir: 1 | -1) => setObjs((all) => all.map((o) => (o.id !== oid ? o : { ...o, krs: o.krs.map((k) => {
    if (k.id !== kid) return k
    const inc = Math.abs(k.target - k.start) / 10
    const next = +(k.current + dir * inc * Math.sign(k.target - k.start)).toFixed(k.target < 10 ? 1 : 0)
    return { ...k, current: next, trend: [...k.trend.slice(1), next] }
  }) })))
  const overall = Math.round(objs.flatMap((o) => o.krs).reduce((n, k) => n + progressOf(k), 0) / objs.flatMap((o) => o.krs).length)

  return (
    <div className="min-h-[840px] bg-muted/30 px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Target className="size-5" /></span>
          <div className="min-w-0 flex-1"><p className="text-sm text-muted-foreground">Lumen · Q4 2026 · 5 weeks left</p><h1 className="text-2xl font-semibold tracking-tight">Objectives & key results</h1></div>
          <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-2"><ProgressCircle value={overall} size="sm" aria-label="Overall progress" /><div><p className="text-xs text-muted-foreground">Overall</p><p className="text-sm font-semibold">Expected 78%</p></div></div>
        </div>
        <Tabs variant="pills" selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="mt-6">
          <TabList aria-label="Scope">
            <Tab id="company">Company</Tab><Tab id="product">Product</Tab><Tab id="eng">Engineering</Tab><Tab id="mine">Mine</Tab>
          </TabList>
        </Tabs>

        <div className="mt-5 grid gap-4">
          {objs.map((o, oi) => {
            const p = Math.round(o.krs.reduce((n, k) => n + progressOf(k), 0) / o.krs.length)
            return (
              <Disclosure key={o.id} defaultExpanded={oi < 2} className="group rounded-2xl border bg-card shadow-xs">
                <Heading>
                  <AriaButton slot="trigger" className="flex w-full items-center gap-4 rounded-2xl p-4 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring sm:p-5">
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[expanded]:rotate-90" />
                    <ProgressCircle value={p} size="sm" aria-label={\`\${o.title} progress\`} tone={p >= 70 ? "success" : p >= 40 ? "primary" : "warning"} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold tracking-tight">{o.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Avatar name={o.owner} size="xs" />{o.owner} · {o.krs.length} key results</span>
                    </span>
                    <Badge variant={CONF[o.confidence]} className="hidden sm:inline-flex">{o.confidence} confidence</Badge>
                  </AriaButton>
                </Heading>
                <DisclosurePanel>
                  <ul className="divide-y border-t">
                    {o.krs.map((k) => {
                      const kp = progressOf(k)
                      const up = k.trend[k.trend.length - 1]! >= k.trend[0]! === k.target >= k.start
                      return (
                        <li key={k.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_120px_auto] sm:items-center sm:px-5 sm:pl-14">
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{k.title}</p>
                            <div className="mt-2 flex items-center gap-3">
                              <Progress aria-label={\`\${k.title} progress\`} value={kp} size="sm" tone={kp >= 70 ? "success" : kp >= 40 ? "primary" : "warning"} className="flex-1" />
                              <span className="w-10 text-right text-xs font-medium tabular-nums">{Math.round(kp)}%</span>
                            </div>
                            <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">{k.start}{k.unit} → <span className="font-medium text-foreground">{k.current}{k.unit}</span> · target {k.target}{k.unit} · {k.owner}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Sparkline data={k.trend} width={96} height={32} type="area" color={up ? "var(--color-success)" : "var(--color-destructive)"} label={\`\${k.title} trend\`} />
                            {up ? <TrendingUp className="size-4 text-success" /> : <TrendingDown className="size-4 text-destructive" />}
                          </div>
                          <div className="flex items-center gap-1">
                            <Button size="icon-xs" variant="outline" aria-label="Decrease" onPress={() => step(o.id, k.id, -1)}><Minus /></Button>
                            <Button size="icon-xs" variant="outline" aria-label="Increase" onPress={() => step(o.id, k.id, 1)}><Plus /></Button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </DisclosurePanel>
              </Disclosure>
            )
          })}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};