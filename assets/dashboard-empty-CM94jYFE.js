var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import type { Key } from "react-aria-components"
import { BookOpen, LineChart as ChartLine, Code, Inbox, PlayCircle, Plug, Sparkles, Users } from "@/components/ui/icons"
import { Checklist, type ChecklistItem } from "@/components/ui/checklist"
import { EmptyState } from "@/components/ui/empty-state"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: first-run with onboarding",
  description: "The dashboard a brand-new workspace sees: a welcome header with progress, an expandable onboarding checklist, skeleton KPI tiles and purposeful empty states that each point to the next step.",
  category: "Dashboard",
  tags: ["empty state", "onboarding", "first run", "checklist", "getting started", "activation"],
  agent: "Show this instead of the regular dashboard until the workspace has data. Replace STEPS (wire each action to the real flow) and the empty-state copy; completion is controlled so you can persist it.",
  height: 900,
} satisfies Meta

const STEPS: ChecklistItem[] = [
  { id: "workspace", title: "Create your workspace", description: "Name, URL and logo are set. You can change them any time in Settings.", duration: "1 min", completed: true },
  { id: "install", title: "Install the tracking snippet", description: "Add one script tag to your site, or use the Next.js and Shopify integrations. Events show up within seconds.", duration: "3 min" },
  { id: "import", title: "Import customers", description: "Upload a CSV or connect Stripe to backfill 12 months of customers and revenue.", duration: "2 min" },
  { id: "invite", title: "Invite your team", description: "Dashboards are better together. Teammates on the Free plan are unlimited.", duration: "1 min" },
  { id: "alert", title: "Set up your first alert", description: "Get a Slack or email ping when signups drop or a big customer churns.", duration: "2 min" },
]

export default function DashboardEmpty() {
  const [done, setDone] = React.useState<Set<Key>>(() => new Set(["workspace"]))
  const pct = Math.round((done.size / STEPS.length) * 100)
  const complete = (id: string) => setDone((d) => new Set([...d, id]))
  const copySnippet = () => {
    void navigator.clipboard?.writeText('<script defer src="https://cdn.tidepool.dev/t.js" data-site="northwind"><\/script>').catch(() => {})
    complete("install")
    toast.success("Snippet copied", { description: "Paste it before </head> on every page." })
  }
  const connect = (source: string) => {
    complete("import")
    toast.success(\`\${source} connected\`, { description: "Backfilling 12 months of customers and revenue." })
  }
  const actions: Record<string, React.ReactNode> = {
    install: <Button size="xs" onPress={copySnippet}><Code /> Copy snippet</Button>,
    import: <Button size="xs" variant="outline" onPress={() => connect("Stripe")}><Plug /> Connect Stripe</Button>,
    invite: <Button size="xs" variant="outline" onPress={() => { complete("invite"); toast.success("Invite link copied", { description: "Anyone with the link can join as a Member." }) }}><Users /> Invite</Button>,
  }
  const steps = STEPS.map((s) => ({ ...s, action: actions[String(s.id)] }))

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <header className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.08] via-card to-card p-6 sm:p-8">
          <div aria-hidden className="absolute -right-10 -top-10 size-56 rounded-full bg-gradient-to-br from-brand-from/25 to-brand-to/25 blur-3xl" />
          <Badge variant="soft" size="sm"><Sparkles /> Welcome to Tidepool</Badge>
          <h1 className="relative mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Let's get your first numbers on the board</h1>
          <p className="relative mt-2 max-w-xl text-sm text-muted-foreground">Most teams finish setup in under ten minutes. Your dashboard fills in automatically once data starts flowing.</p>
          <div className="relative mt-5 flex max-w-md items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: \`\${pct}%\` }} /></div>
            <span className="text-sm font-medium tabular-nums">{pct}%</span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Checklist className="min-w-0" items={steps} title="Setup guide" description={\`\${done.size} of \${STEPS.length} complete\`} completedKeys={done} onCompletedChange={setDone} defaultExpandedKey="install" />
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-xs">
              <span className="relative flex aspect-video w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-white">
                <PlayCircle className="size-8" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">Tidepool in 4 minutes</p>
                <p className="mt-0.5 text-xs text-muted-foreground">A quick tour of dashboards, alerts and the query builder.</p>
                <Button variant="link" size="sm" className="mt-1" onPress={() => toast.info("Playing the tour", { description: "Tidepool in 4 minutes · opens in the video player." })}>Watch the tour</Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {["Visitors", "Signups", "Revenue", "Retention"].map((k) => (
                <div key={k} className="rounded-2xl border border-dashed bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-muted-foreground/40">—</p>
                  <div className="mt-3 flex h-10 items-end gap-1" aria-hidden>
                    {[30, 50, 40, 65, 45, 70, 55].map((h, i) => <span key={i} className="flex-1 rounded-[3px] bg-muted" style={{ height: \`\${h}%\` }} />)}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 text-sm shadow-xs">
              <BookOpen className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 text-muted-foreground">Prefer to read? The quickstart guide covers every framework.</span>
              <Button variant="ghost" size="xs" onPress={() => toast.info("Opening the quickstart guide", { description: "docs.tidepool.dev/quickstart opens in a new tab." })}>Open docs</Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState
            variant="dashed"
            icon={<ChartLine />}
            title="No traffic yet"
            description="Install the snippet and visit your site. Your first pageview usually appears in under 30 seconds."
            actions={<><Button size="sm" onPress={copySnippet}><Code /> Install snippet</Button><Button size="sm" variant="ghost" onPress={() => toast.success("Test event sent", { description: "pageview · /pricing · it will appear here in a few seconds." })}>Send test event</Button></>}
          />
          <EmptyState
            variant="dashed"
            icon={<Inbox />}
            title="Your activity feed is quiet"
            description="Signups, upgrades and churn events from your product will stream in here as they happen."
            actions={
              <MenuTrigger>
                <Button size="sm" variant="outline"><Plug /> Connect a data source</Button>
                <MenuPopover>
                  <Menu aria-label="Data sources" onAction={(k) => connect(String(k))}>
                    <MenuItem id="Stripe">Stripe</MenuItem>
                    <MenuItem id="Segment">Segment</MenuItem>
                    <MenuItem id="PostgreSQL">PostgreSQL</MenuItem>
                    <MenuItem id="CSV upload">Upload a CSV</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            }
          />
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};