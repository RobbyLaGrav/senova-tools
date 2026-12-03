var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components"
import { CalendarClock, FileText, MessageSquareText, Stethoscope } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: tabs swapping a mockup",
  description: "Tabbed feature showcase for a clinic platform: each tab swaps a different product mockup inside a shared browser frame.",
  category: "Marketing",
  tags: ["features", "tabs", "mockup", "showcase", "health", "interactive"],
  agent: "Use when one product has 3-4 headline surfaces. Built on React Aria Tabs (keyboard accessible). Replace TABS and the panel mockups.",
  height: 820,
} satisfies Meta

const TABS = [
  { id: "schedule", icon: CalendarClock, label: "Scheduling", blurb: "Online booking that fills gaps, not just slots." },
  { id: "notes", icon: FileText, label: "AI notes", blurb: "Visit notes drafted while you talk to the patient." },
  { id: "inbox", icon: MessageSquareText, label: "Patient inbox", blurb: "Every message, refill and form in one queue." },
  { id: "intake", icon: Stethoscope, label: "Intake", blurb: "Forms patients finish on their phone in 3 minutes." },
]

const APPTS = [
  { t: "09:00", n: "Maria Gonzalez", k: "Annual physical", c: "bg-chart-2/15 border-chart-2", row: 0, span: 2 },
  { t: "10:00", n: "Ben Archer", k: "Follow-up", c: "bg-chart-3/15 border-chart-3", row: 2, span: 1 },
  { t: "10:30", n: "Open slot", k: "Auto-filled from waitlist", c: "bg-primary/10 border-primary border-dashed", row: 3, span: 1 },
  { t: "11:30", n: "Yuki Tanaka", k: "Telehealth", c: "bg-chart-5/15 border-chart-5", row: 5, span: 1 },
]

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
      <div className="flex items-center gap-1.5 border-b bg-muted/50 px-4 py-2.5"><span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" /><span className="ml-3 font-mono text-[11px] text-muted-foreground">app.kindred.health</span></div>
      <div className="h-[380px] overflow-hidden p-4 sm:p-6">{children}</div>
    </div>
  )
}

function Schedule() {
  return (
    <div className="grid h-full grid-cols-[3rem_1fr] gap-x-3 text-xs">
      <div className="grid grid-rows-7 text-muted-foreground">{["9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "12:00"].map((h) => <span key={h} className="font-mono text-[10px]">{h}</span>)}</div>
      <div className="relative grid grid-rows-7 border-l">
        {Array.from({ length: 7 }).map((_, i) => <div key={i} className="border-t border-dashed" />)}
        {APPTS.map((a) => (
          <div key={a.t} className={cn("absolute inset-x-2 rounded-lg border-l-4 px-3 py-1.5", a.c)} style={{ top: \`calc(\${(a.row / 7) * 100}% + 2px)\`, height: \`calc(\${(a.span / 7) * 100}% - 4px)\` }}>
            <p className="truncate font-medium">{a.n}</p><p className="truncate text-[10px] text-muted-foreground">{a.t} · {a.k}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function Notes() {
  return (
    <div className="grid h-full gap-4 md:grid-cols-[1fr_1.2fr]">
      <div className="hidden rounded-xl bg-muted/50 p-4 text-xs md:block">
        <p className="flex items-center gap-2 font-medium"><span className="size-2 rounded-full bg-destructive animate-pulse-soft" />Listening · 07:42</p>
        <div className="mt-4 grid gap-3 text-muted-foreground">
          <p><span className="font-medium text-foreground">Dr. Shah:</span> Any change in the headaches since we adjusted the dose?</p>
          <p><span className="font-medium text-foreground">Patient:</span> Fewer, maybe twice a week now, mostly afternoons.</p>
          <p><span className="font-medium text-foreground">Dr. Shah:</span> Good. Let’s keep it and recheck blood pressure in a month.</p>
        </div>
      </div>
      <div className="rounded-xl border p-4 text-xs">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">Draft · SOAP note</p>
        {[["Subjective", "Headaches reduced to ~2×/week, afternoon onset, since dose change."], ["Objective", "BP 128/82. Neuro exam unremarkable."], ["Assessment", "Tension-type headache, improving."], ["Plan", "Continue current dose. BP recheck in 4 weeks."]].map(([k, v]) => (
          <div key={k} className="mt-3"><p className="font-semibold">{k}</p><p className="mt-0.5 text-muted-foreground">{v}</p></div>
        ))}
      </div>
    </div>
  )
}

function InboxPanel() {
  const msgs = [{ n: "Aisha Bello", m: "Can I get my metformin refilled before Friday?", tag: "Refill", t: "2m" }, { n: "Tom Fischer", m: "Uploaded my insurance card, front and back.", tag: "Docs", t: "18m" }, { n: "Lena Park", m: "Is the 3pm telehealth link the same as last time?", tag: "Visit", t: "1h" }, { n: "Carlos Mena", m: "Lab results question about cholesterol", tag: "Labs", t: "3h" }]
  return (
    <ul className="grid gap-2">
      {msgs.map((m, i) => (
        <li key={m.n} className={cn("flex items-center gap-3 rounded-xl border p-3", i === 0 && "border-primary/40 bg-primary/5")}>
          <Avatar name={m.n} size="sm" />
          <div className="min-w-0 flex-1"><p className="text-xs font-medium">{m.n}</p><p className="truncate text-xs text-muted-foreground">{m.m}</p></div>
          <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[10px] sm:inline">{m.tag}</span><span className="text-[10px] text-muted-foreground">{m.t}</span>
        </li>
      ))}
    </ul>
  )
}

function Intake() {
  return (
    <div className="mx-auto h-full max-w-[220px] rounded-[1.75rem] border-[6px] border-foreground/90 bg-background p-4 text-xs">
      <div className="h-1.5 rounded-full bg-muted"><div className="h-full w-2/3 rounded-full bg-primary" /></div>
      <p className="mt-4 text-sm font-semibold">Any allergies?</p>
      <div className="mt-3 grid gap-2">{["Penicillin", "Latex", "Peanuts", "None that I know of"].map((o, i) => <span key={o} className={cn("rounded-lg border px-3 py-2", i === 0 && "border-primary bg-primary/10 font-medium")}>{o}</span>)}</div>
      <span className="mt-4 block rounded-lg bg-primary py-2 text-center font-medium text-primary-foreground">Continue</span>
    </div>
  )
}

const PANELS: Record<string, () => React.ReactNode> = { schedule: Schedule, notes: Notes, inbox: InboxPanel, intake: Intake }

export default function FeaturesTabs() {
  return (
    <section className="bg-muted/30 px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">The whole clinic, in one calm tab</h2>
          <p className="mt-4 text-pretty text-muted-foreground sm:text-lg">Kindred replaces your scheduler, scribe, inbox and intake forms. Your staff gets an hour back every day.</p>
        </div>
        <Tabs defaultSelectedKey="schedule" className="mt-12">
          <TabList aria-label="Product areas" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {TABS.map((t) => (
              <Tab key={t.id} id={t.id} className={cn("group cursor-default rounded-xl border border-transparent p-4 text-left outline-none transition-colors", "data-[hovered]:bg-background/60 data-[selected]:border-border data-[selected]:bg-background data-[selected]:shadow-sm data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring")}>
                <span className="flex items-center gap-2 text-sm font-medium"><t.icon className="size-4 text-muted-foreground group-data-[selected]:text-primary" />{t.label}</span>
                <span className="mt-1 hidden text-xs text-muted-foreground sm:block">{t.blurb}</span>
              </Tab>
            ))}
          </TabList>
          {TABS.map((t) => {
            const P = PANELS[t.id]
            return <TabPanel key={t.id} id={t.id} className="mt-6 outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring rounded-2xl animate-fade-in"><Frame><P /></Frame></TabPanel>
          })}
        </Tabs>
      </div>
    </section>
  )
}
`;export{e as default};