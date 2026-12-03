var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Form } from "react-aria-components"
import { Eye, EyeOff, Plus, RotateCw, Send, Webhook } from "@/components/ui/icons"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { CheckboxGroup } from "@/components/ui/checkbox-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CopyButton } from "@/components/ui/copy-button"
import { StatusDot } from "@/components/ui/status-dot"
import { Tracker } from "@/components/ui/tracker"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: webhooks and delivery log",
  description: "Webhook settings: endpoint list with health, the selected endpoint's URL, signing secret and subscribed events, a 24-hour delivery tracker and a delivery log with status codes and retry.",
  category: "Settings",
  tags: ["settings", "webhooks", "developer", "events", "delivery log", "endpoints", "api"],
  agent: "Use at /settings/webhooks. Replace ENDPOINTS and DELIVERIES; wire add, enable, retry and 'send test' to your webhook service. Selecting an endpoint shows its details and log.",
  height: 920,
} satisfies Meta

const EVENT_TYPES = ["invoice.paid", "invoice.payment_failed", "customer.created", "customer.updated", "subscription.created", "subscription.canceled", "payout.paid"]

interface Endpoint {
  id: string
  url: string
  description: string
  events: string[]
  enabled: boolean
  successRate: number
  secret: string
}

const ENDPOINTS: Endpoint[] = [
  { id: "we_1", url: "https://api.copperline.co/hooks/ledgerly", description: "Billing service", events: ["invoice.paid", "invoice.payment_failed", "subscription.canceled"], enabled: true, successRate: 99.8, secret: "whsec_9f8a1c2d7e6b4a3f" },
  { id: "we_2", url: "https://hooks.zapier.com/hooks/catch/1840/xq2", description: "Zapier → Slack", events: ["customer.created"], enabled: true, successRate: 92.4, secret: "whsec_44b1e09ac7d2f6e1" },
  { id: "we_3", url: "https://staging.copperline.co/hooks", description: "Staging", events: EVENT_TYPES, enabled: false, successRate: 100, secret: "whsec_0a7c3e5b9d1f2468" },
]

type Delivery = { id: string; event: string; code: number; ms: number; at: string; attempt: number }
const DELIVERIES: Record<string, Delivery[]> = {
  we_1: [
    { id: "evt_3Qx", event: "invoice.paid", code: 200, ms: 142, at: "14:02:11", attempt: 1 },
    { id: "evt_3Qw", event: "invoice.paid", code: 200, ms: 98, at: "13:47:56", attempt: 1 },
    { id: "evt_3Qv", event: "invoice.payment_failed", code: 500, ms: 3012, at: "13:12:04", attempt: 3 },
    { id: "evt_3Qu", event: "subscription.canceled", code: 200, ms: 121, at: "12:58:40", attempt: 1 },
    { id: "evt_3Qt", event: "invoice.paid", code: 200, ms: 87, at: "11:20:19", attempt: 1 },
  ],
  we_2: [
    { id: "evt_3Px", event: "customer.created", code: 200, ms: 410, at: "13:55:02", attempt: 1 },
    { id: "evt_3Pw", event: "customer.created", code: 429, ms: 220, at: "13:30:47", attempt: 2 },
    { id: "evt_3Pv", event: "customer.created", code: 200, ms: 388, at: "12:04:13", attempt: 1 },
  ],
  we_3: [],
}

const HEALTH: Record<string, ("operational" | "degraded" | "outage" | "none")[]> = {
  we_1: Array.from({ length: 24 }, (_, i) => (i === 13 ? "degraded" : "operational")),
  we_2: Array.from({ length: 24 }, (_, i) => (i === 9 || i === 13 ? "degraded" : i === 4 ? "outage" : "operational")),
  we_3: Array.from({ length: 24 }, () => "none"),
}

export default function SettingsWebhooks() {
  const [endpoints, setEndpoints] = React.useState(ENDPOINTS)
  const [selected, setSelected] = React.useState("we_1")
  const [reveal, setReveal] = React.useState(false)
  const [deliveries, setDeliveries] = React.useState(DELIVERIES)
  const [addOpen, setAddOpen] = React.useState(false)
  const ep = endpoints.find((e) => e.id === selected) ?? endpoints[0]
  const log = deliveries[ep.id] ?? []

  const retry = (d: Delivery) => setDeliveries((all) => ({ ...all, [ep.id]: all[ep.id].map((x) => (x.id === d.id ? { ...x, code: 200, ms: 104, attempt: x.attempt + 1 } : x)) }))
  const sendTest = () => setDeliveries((all) => ({ ...all, [ep.id]: [{ id: \`evt_t\${Date.now() % 1000}\`, event: ep.events[0], code: ep.enabled ? 200 : 0, ms: 133, at: new Date().toLocaleTimeString("en-US", { hour12: false }), attempt: 1 }, ...(all[ep.id] ?? [])] }))

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Webhooks</h1>
            <p className="mt-1 text-sm text-muted-foreground">Get an HTTPS POST when events happen in your Ledgerly account.</p>
          </div>
          <Dialog isOpen={addOpen} onOpenChange={setAddOpen}>
            <Button size="sm"><Plus /> Add endpoint</Button>
            <DialogContent size="lg">
              {({ close }) => (
                <>
                  <DialogHeader>
                    <DialogTitle>Add webhook endpoint</DialogTitle>
                    <DialogDescription>We'll sign every request with a secret so you can verify it came from us.</DialogDescription>
                  </DialogHeader>
                  <Form
                    className="grid gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const d = new FormData(e.currentTarget)
                      const id = \`we_\${Date.now()}\`
                      const events = d.getAll("events").map(String)
                      setEndpoints((all) => [...all, { id, url: String(d.get("url")), description: String(d.get("description") || "New endpoint"), events: events.length ? events : ["invoice.paid"], enabled: true, successRate: 100, secret: "whsec_" + id.slice(-12) }])
                      setDeliveries((all) => ({ ...all, [id]: [] }))
                      setSelected(id)
                      close()
                    }}
                  >
                    <TextField name="url" type="url" label="Endpoint URL" placeholder="https://example.com/webhooks" isRequired autoFocus />
                    <TextField name="description" label="Description" placeholder="What is this endpoint for?" />
                    <CheckboxGroup name="events" label="Events to send" defaultValue={["invoice.paid"]} className="[&>div]:grid [&>div]:gap-2 [&>div]:sm:grid-cols-2">
                      {EVENT_TYPES.map((t) => <Checkbox key={t} value={t}><span className="font-mono text-xs">{t}</span></Checkbox>)}
                    </CheckboxGroup>
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit">Add endpoint</Button>
                    </DialogFooter>
                  </Form>
                </>
              )}
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <ul className="flex flex-col gap-2" aria-label="Endpoints">
            {endpoints.map((e) => (
              <li key={e.id}>
                <AriaButton
                  onPress={() => { setSelected(e.id); setReveal(false) }}
                  aria-pressed={e.id === ep.id}
                  className={cn("flex w-full flex-col gap-1.5 rounded-xl border p-3.5 text-left outline-none transition-colors data-[hovered]:bg-muted/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", e.id === ep.id ? "border-primary/40 bg-primary/[0.04]" : "bg-card")}
                >
                  <span className="flex items-center gap-2">
                    <StatusDot tone={!e.enabled ? "neutral" : e.successRate < 95 ? "warning" : "success"} size="sm" />
                    <span className="truncate text-sm font-medium">{e.description}</span>
                    {!e.enabled ? <Badge size="sm" variant="secondary" className="ml-auto">Disabled</Badge> : <span className="ml-auto text-xs tabular-nums text-muted-foreground">{e.successRate}%</span>}
                  </span>
                  <span className="truncate font-mono text-[11px] text-muted-foreground">{e.url}</span>
                </AriaButton>
              </li>
            ))}
          </ul>

          <section key={ep.id} className="flex min-w-0 animate-fade-in flex-col gap-5 rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><Webhook className="size-3.5" /> {ep.id}</p>
                <p className="mt-1 break-all font-mono text-sm">{ep.url}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Switch size="sm" isSelected={ep.enabled} onChange={(v) => setEndpoints((all) => all.map((x) => (x.id === ep.id ? { ...x, enabled: v } : x)))}>{ep.enabled ? "Enabled" : "Disabled"}</Switch>
                <Button variant="outline" size="sm" onPress={sendTest}><Send /> Send test</Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Signing secret</p>
                <div className="mt-1.5 flex items-center gap-1 rounded-lg border bg-muted/40 py-1 pl-3 pr-1">
                  <code className="min-w-0 flex-1 truncate font-mono text-xs">{reveal ? ep.secret : "whsec_••••••••••••••••"}</code>
                  <Button variant="ghost" size="icon-xs" aria-label={reveal ? "Hide secret" : "Reveal secret"} onPress={() => setReveal((r) => !r)}>{reveal ? <EyeOff /> : <Eye />}</Button>
                  <CopyButton value={ep.secret} size="icon-xs" />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Listening to {ep.events.length} events</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {ep.events.slice(0, 4).map((t) => <Badge key={t} variant="outline" size="sm" className="font-mono">{t}</Badge>)}
                  {ep.events.length > 4 ? <Badge variant="secondary" size="sm">+{ep.events.length - 4} more</Badge> : null}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-muted-foreground"><span>Last 24 hours</span><span>{ep.enabled ? \`\${ep.successRate}% delivered\` : "No deliveries while disabled"}</span></div>
              <Tracker data={(HEALTH[ep.id] ?? HEALTH.we_3).map((s, i) => ({ status: s, label: \`\${String(i).padStart(2, "0")}:00\` }))} height={24} statusLabels={{ operational: "All delivered", degraded: "Some retries", outage: "Failures", none: "No traffic" }} aria-label="Delivery health by hour" />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold">Recent deliveries</h2>
              {log.length ? (
                <ul className="mt-2 divide-y rounded-xl border">
                  {log.map((d) => {
                    const ok = d.code >= 200 && d.code < 300
                    return (
                      <li key={d.id + d.attempt} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                        <Badge variant={ok ? "success" : d.code === 0 ? "secondary" : "destructive"} size="sm" className="w-11 justify-center font-mono">{d.code || "—"}</Badge>
                        <span className="min-w-0 flex-1 break-words font-mono text-xs">{d.event}</span>
                        <span className="hidden text-xs tabular-nums text-muted-foreground sm:block">{d.ms} ms</span>
                        {d.attempt > 1 ? <span className="hidden text-xs text-muted-foreground md:block">attempt {d.attempt}</span> : null}
                        <span className="font-mono text-[11px] text-muted-foreground">{d.at}</span>
                        {!ok ? <Button variant="ghost" size="icon-xs" aria-label={\`Retry \${d.id}\`} onPress={() => retry(d)}><RotateCw /></Button> : <span className="w-7" />}
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="mt-2 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No deliveries yet. Send a test event to check your endpoint.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};