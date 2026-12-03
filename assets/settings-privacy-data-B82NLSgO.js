var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Archive, Check, Cookie, Database, Download, FileJson, FileSpreadsheet, Globe, Lock, ShieldCheck } from "@/components/ui/icons"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { Select, SelectItem } from "@/components/ui/select"
import { CheckboxGroup } from "@/components/ui/checkbox-group"
import { Checkbox } from "@/components/ui/checkbox"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: privacy and data controls",
  description: "Privacy settings: data export with format choice and a progress-to-download flow, retention policies per data type, cookie preferences with locked essentials, data residency and past export requests.",
  category: "Settings",
  tags: ["settings", "privacy", "gdpr", "data export", "retention", "cookies", "compliance"],
  agent: "Use at /settings/privacy. Start a real export job from 'Request export' (the progress here is simulated), persist retention and cookie choices, and show your actual data region. Necessary cookies cannot be disabled.",
  height: 960,
} satisfies Meta

const COOKIES = [
  { id: "necessary", title: "Strictly necessary", desc: "Sign-in, security and load balancing. Always on.", locked: true },
  { id: "preferences", title: "Preferences", desc: "Remember language, theme and layout choices." },
  { id: "analytics", title: "Analytics", desc: "Anonymous usage stats that help us improve the product." },
  { id: "marketing", title: "Marketing", desc: "Measure campaigns and show relevant offers on other sites." },
]

const PAST = [
  { date: "Oct 2, 2026", what: "Full workspace · JSON", size: "182 MB", by: "Ida Berg" },
  { date: "Jun 14, 2026", what: "Contacts · CSV", size: "4.1 MB", by: "Ida Berg" },
]

export default function SettingsPrivacyData() {
  const [format, setFormat] = React.useState("json")
  const [exportState, setExportState] = React.useState<"idle" | "running" | "ready">("idle")
  const [progress, setProgress] = React.useState(0)
  const [cookies, setCookies] = React.useState<Record<string, boolean>>({ necessary: true, preferences: true, analytics: true, marketing: false })

  React.useEffect(() => {
    if (exportState !== "running") return
    const t = setInterval(() => {
      setProgress((p) => {
        const n = Math.min(100, p + 9)
        if (n >= 100) setExportState("ready")
        return n
      })
    }, 220)
    return () => clearInterval(t)
  }, [exportState])

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
        <header className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-success/12 text-success"><ShieldCheck className="size-5" /></span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Privacy &amp; data</h1>
            <p className="mt-1 text-sm text-muted-foreground">You own your data. Export it, control how long we keep it and choose what we track.</p>
          </div>
        </header>

        <section className="rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-semibold tracking-tight"><Download className="size-4 text-muted-foreground" /> Export your data</h2>
            <Badge variant="outline" size="sm">GDPR Art. 20</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">A copy of every doc, comment, file and member record in Fjord Analytics. Large exports can take a few minutes.</p>
          <RadioCards aria-label="Export format" value={format} onChange={setFormat} columns={3} className="mt-4">
            <RadioCard value="json" title="JSON" description="Complete, machine-readable" icon={<FileJson className="size-4" />} />
            <RadioCard value="csv" title="CSV" description="One file per table" icon={<FileSpreadsheet className="size-4" />} />
            <RadioCard value="zip" title="Markdown + files" description="Readable archive" icon={<Archive className="size-4" />} />
          </RadioCards>
          <div className="mt-4 rounded-xl bg-muted/50 p-4">
            {exportState === "idle" ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">We'll email ida@fjord.no when it's ready. Links expire after 7 days.</p>
                <Button size="sm" onPress={() => { setProgress(0); setExportState("running") }}>Request export</Button>
              </div>
            ) : exportState === "running" ? (
              <Progress label={\`Preparing \${format.toUpperCase()} export…\`} showValue value={progress} />
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-sm"><Check className="size-4 text-success" /> Your export is ready · 186 MB</p>
                <div className="flex gap-2">
                  <Button size="sm"><Download /> Download</Button>
                  <Button size="sm" variant="ghost" onPress={() => setExportState("idle")}>Done</Button>
                </div>
              </div>
            )}
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground">Previous exports</p>
            <ul className="mt-2 divide-y text-sm">
              {PAST.map((p) => (
                <li key={p.date} className="flex items-center gap-3 py-2">
                  <span className="w-24 shrink-0 text-muted-foreground">{p.date}</span>
                  <span className="min-w-0 flex-1 truncate">{p.what}</span>
                  <span className="hidden text-xs text-muted-foreground sm:inline">{p.size} · {p.by}</span>
                  <Badge variant="secondary" size="sm">Expired</Badge>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-semibold tracking-tight"><Database className="size-4 text-muted-foreground" /> Data retention</h2>
          <p className="mt-1 text-sm text-muted-foreground">Automatically delete data after a set period. Deleted data can't be recovered.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Select label="Deleted docs (trash)" defaultSelectedKey="30">
              <SelectItem id="7">7 days</SelectItem>
              <SelectItem id="30">30 days</SelectItem>
              <SelectItem id="90">90 days</SelectItem>
            </Select>
            <Select label="Audit log" defaultSelectedKey="365">
              <SelectItem id="90">90 days</SelectItem>
              <SelectItem id="365">1 year</SelectItem>
              <SelectItem id="1095">3 years</SelectItem>
              <SelectItem id="forever">Keep forever</SelectItem>
            </Select>
            <Select label="Analytics events" defaultSelectedKey="395">
              <SelectItem id="90">90 days</SelectItem>
              <SelectItem id="395">13 months</SelectItem>
              <SelectItem id="760">25 months</SelectItem>
            </Select>
            <Select label="Inactive guest accounts" defaultSelectedKey="180">
              <SelectItem id="90">After 90 days</SelectItem>
              <SelectItem id="180">After 6 months</SelectItem>
              <SelectItem id="never">Never</SelectItem>
            </Select>
          </div>
          <CheckboxGroup aria-label="AI training" className="mt-5" defaultValue={[]}>
            <Checkbox value="ai" description="We never train on your data without opt-in. Helps improve search and summaries.">Allow anonymised content to improve AI features</Checkbox>
          </CheckboxGroup>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-semibold tracking-tight"><Cookie className="size-4 text-muted-foreground" /> Cookie preferences</h2>
          <ul className="mt-3 divide-y">
            {COOKIES.map((c) => (
              <li key={c.id} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-medium">{c.title}{c.locked ? <Lock className="size-3 text-muted-foreground" aria-label="Required" /> : null}</p>
                  <p className="text-xs text-muted-foreground">{c.desc}</p>
                </div>
                <Switch aria-label={c.title} isSelected={cookies[c.id]} isDisabled={c.locked} onChange={(v) => setCookies((s) => ({ ...s, [c.id]: v }))} />
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2 border-t pt-4">
            <Button size="sm" variant="outline" onPress={() => setCookies({ necessary: true, preferences: false, analytics: false, marketing: false })}>Reject optional</Button>
            <Button size="sm" variant="outline" onPress={() => setCookies({ necessary: true, preferences: true, analytics: true, marketing: true })}>Accept all</Button>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info/12 text-info"><Globe className="size-5" /></span>
          <div className="flex-1">
            <p className="text-sm font-medium">Data residency: European Union (Frankfurt)</p>
            <p className="text-sm text-muted-foreground">All content and backups stay in eu-central-1. Sub-processors are listed in our DPA.</p>
          </div>
          <Button variant="ghost" size="sm" onPress={() => toast.info("Data Processing Agreement", { description: "DPA v4.2 (EU SCCs, 14 sub-processors) opens as a PDF in a new tab." })}>View DPA</Button>
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};