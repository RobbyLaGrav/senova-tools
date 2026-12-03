var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ExternalLink, Plug, Settings2 } from "@/components/ui/icons"
import { GitHubIcon, GoogleIcon } from "@/components/ui/brand-icons"
import { Switch } from "@/components/ui/switch"
import { SearchField } from "@/components/ui/search-field"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: integrations directory",
  description: "Integrations settings with category tabs, search, and a grid of app cards with brand marks, descriptions, connection status and connect toggles, plus a connected count.",
  category: "Settings",
  tags: ["settings", "integrations", "apps", "connect", "marketplace", "oauth"],
  agent: "Use at /settings/integrations. Replace APPS (logos are small inline marks; swap in real brand assets you are licensed to use) and start your OAuth flow when a toggle turns on.",
  height: 880,
} satisfies Meta

type Category = "communication" | "dev" | "productivity" | "data"

interface App {
  id: string
  name: string
  desc: string
  category: Category
  connected: boolean
  mark: React.ReactNode
  tint: string
  popular?: boolean
  account?: string
}

function Letter({ ch, className }: { ch: string; className?: string }) {
  return <span className={cn("text-base font-bold", className)}>{ch}</span>
}

const APPS: App[] = [
  { id: "slack", name: "Slack", desc: "Post updates to channels and create tasks from messages.", category: "communication", connected: true, tint: "bg-chart-5/10", account: "#product-updates", popular: true, mark: <svg viewBox="0 0 24 24" className="size-5" aria-hidden><rect x="10" y="2" width="4" height="9" rx="2" fill="#36C5F0" /><rect x="13" y="10" width="9" height="4" rx="2" fill="#2EB67D" /><rect x="10" y="13" width="4" height="9" rx="2" fill="#ECB22E" /><rect x="2" y="10" width="9" height="4" rx="2" fill="#E01E5A" /></svg> },
  { id: "github", name: "GitHub", desc: "Link pull requests and auto-close issues on merge.", category: "dev", connected: true, tint: "bg-muted", account: "northwind-labs", popular: true, mark: <GitHubIcon className="size-5" /> },
  { id: "google", name: "Google Workspace", desc: "Sync calendars, attach Drive files and sign in with Google.", category: "productivity", connected: false, tint: "bg-muted", mark: <GoogleIcon className="size-5" /> },
  { id: "linear", name: "Linear", desc: "Two-way sync issues, statuses and cycles.", category: "dev", connected: false, tint: "bg-chart-5/10", mark: <svg viewBox="0 0 24 24" className="size-5" aria-hidden><circle cx="12" cy="12" r="9" fill="#5E6AD2" /><path d="M6 13l5 5M6 9.5l8.5 8.5M8 7l9 9" stroke="white" strokeWidth="1.6" strokeLinecap="round" /></svg> },
  { id: "notion", name: "Notion", desc: "Embed live dashboards in Notion pages.", category: "productivity", connected: false, tint: "bg-muted", mark: <Letter ch="N" className="font-serif" /> },
  { id: "zoom", name: "Zoom", desc: "Start meetings from records and attach recordings.", category: "communication", connected: false, tint: "bg-chart-2/10", mark: <svg viewBox="0 0 24 24" className="size-5" aria-hidden><rect x="2" y="6" width="14" height="12" rx="3" fill="#2D8CFF" /><path d="M16 10.5 22 7v10l-6-3.5z" fill="#2D8CFF" /></svg> },
  { id: "stripe", name: "Stripe", desc: "Import customers, invoices and MRR automatically.", category: "data", connected: true, tint: "bg-chart-5/10", account: "acct_1Nw…Q8", popular: true, mark: <Letter ch="S" className="text-[#635BFF]" /> },
  { id: "hubspot", name: "HubSpot", desc: "Sync contacts, companies and deal stages.", category: "data", connected: false, tint: "bg-chart-1/10", mark: <svg viewBox="0 0 24 24" className="size-5" aria-hidden><circle cx="14" cy="13" r="4" fill="none" stroke="#FF7A59" strokeWidth="2.4" /><circle cx="6" cy="5" r="2" fill="#FF7A59" /><path d="M7.5 6.5 11 10" stroke="#FF7A59" strokeWidth="2" /></svg> },
  { id: "snowflake", name: "Snowflake", desc: "Stream events to your warehouse every 15 minutes.", category: "data", connected: false, tint: "bg-chart-2/10", mark: <svg viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" stroke="#29B5E8" strokeWidth="2.2" strokeLinecap="round" /></svg> },
]

const CATEGORIES: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "communication", label: "Communication" },
  { id: "dev", label: "Engineering" },
  { id: "productivity", label: "Productivity" },
  { id: "data", label: "Data & billing" },
]

export default function SettingsIntegrations() {
  const [connected, setConnected] = React.useState<Record<string, boolean>>(() => Object.fromEntries(APPS.map((a) => [a.id, a.connected])))
  const [cat, setCat] = React.useState<string>("all")
  const [query, setQuery] = React.useState("")
  const [autoSync, setAutoSync] = React.useState<Record<string, boolean>>({})
  const [request, setRequest] = React.useState("")
  const apps = APPS.filter((a) => (cat === "all" || a.category === cat) && (a.name + a.desc).toLowerCase().includes(query.toLowerCase()))
  const count = Object.values(connected).filter(Boolean).length

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Integrations</h1>
            <p className="mt-1 text-sm text-muted-foreground">Connect the tools your team already uses. <span className="font-medium text-foreground">{count} connected</span></p>
          </div>
          <SearchField aria-label="Search integrations" placeholder="Search integrations" value={query} onChange={setQuery} className="sm:w-64" />
        </header>

        <Tabs selectedKey={cat} onSelectionChange={(k) => setCat(String(k))} variant="pills">
          <TabList aria-label="Categories">
            {CATEGORIES.map((c) => <Tab key={c.id} id={c.id} count={c.id === "all" ? APPS.length : APPS.filter((a) => a.category === c.id).length}>{c.label}</Tab>)}
          </TabList>
        </Tabs>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a) => {
            const on = connected[a.id]
            return (
              <article key={a.id} className={cn("flex flex-col rounded-2xl border bg-card p-5 shadow-xs transition-[border-color,box-shadow]", on && "border-primary/30 shadow-sm")}>
                <div className="flex items-start justify-between gap-3">
                  <span className={cn("flex size-11 items-center justify-center rounded-xl border", a.tint)}>{a.mark}</span>
                  <Switch aria-label={\`Connect \${a.name}\`} isSelected={on} onChange={(v) => setConnected((c) => ({ ...c, [a.id]: v }))} />
                </div>
                <h2 className="mt-4 flex items-center gap-2 font-semibold tracking-tight">
                  {a.name}
                  {a.popular ? <Badge variant="secondary" size="sm">Popular</Badge> : null}
                </h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{a.desc}</p>
                <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs">
                  {on ? (
                    <span className="flex min-w-0 items-center gap-1.5 text-success"><span className="size-1.5 shrink-0 rounded-full bg-success" /><span className="truncate">Connected{a.account ? \` · \${a.account}\` : ""}</span></span>
                  ) : (
                    <span className="text-muted-foreground">Not connected</span>
                  )}
                  {on ? (
                    <Dialog>
                      <Button variant="ghost" size="xs"><Settings2 /> Configure</Button>
                      <DialogContent size="sm">
                        {({ close }) => (
                          <>
                            <DialogHeader>
                              <DialogTitle>{a.name} settings</DialogTitle>
                              <DialogDescription>Connected{a.account ? \` as \${a.account}\` : ""}.</DialogDescription>
                            </DialogHeader>
                            <div className="flex items-center justify-between gap-4 text-sm">
                              <span>Sync automatically every 15 minutes</span>
                              <Switch aria-label="Sync automatically" isSelected={autoSync[a.id] ?? true} onChange={(v) => setAutoSync((s) => ({ ...s, [a.id]: v }))} />
                            </div>
                            <DialogFooter className="sm:justify-between">
                              <ConfirmPopover
                                title={\`Disconnect \${a.name}?\`}
                                description="Syncing stops right away. You can reconnect at any time."
                                confirmLabel="Disconnect"
                                onConfirm={() => { setConnected((c) => ({ ...c, [a.id]: false })); close(); toast(\`\${a.name} disconnected\`) }}
                              >
                                <Button variant="ghost" className="text-destructive">Disconnect</Button>
                              </ConfirmPopover>
                              <Button onPress={() => { close(); toast.success(\`\${a.name} settings saved\`) }}>Save</Button>
                            </DialogFooter>
                          </>
                        )}
                      </DialogContent>
                    </Dialog>
                  ) : (
                    <Button variant="ghost" size="xs" onPress={() => toast.info(a.name, { description: \`\${a.desc} Turn on the switch to connect.\` })}>Learn more <ExternalLink /></Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
        {!apps.length ? <p className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">No integrations match “{query}”.</p> : null}

        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed p-5 sm:flex-row sm:items-center">
          <span className="flex size-10 items-center justify-center rounded-xl bg-muted"><Plug className="size-5 text-muted-foreground" /></span>
          <div className="flex-1">
            <p className="text-sm font-medium">Don't see your tool?</p>
            <p className="text-sm text-muted-foreground">Build your own with webhooks and the REST API, or request an integration.</p>
          </div>
          <Dialog onOpenChange={(o) => o && setRequest("")}>
            <Button variant="outline" size="sm">Request integration</Button>
            <DialogContent size="sm">
              {({ close }) => (
                <form
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    close()
                    toast.success(\`Request for \${request.trim()} sent\`, { description: "We'll email you when it ships." })
                  }}
                >
                  <DialogHeader>
                    <DialogTitle>Request an integration</DialogTitle>
                    <DialogDescription>Tell us which tool you use. Popular requests are built first.</DialogDescription>
                  </DialogHeader>
                  <TextField label="Tool name" value={request} onChange={setRequest} placeholder="HubSpot" isRequired autoFocus />
                  <DialogFooter>
                    <Button variant="outline" onPress={close}>Cancel</Button>
                    <Button type="submit" isDisabled={!request.trim()}>Send request</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};