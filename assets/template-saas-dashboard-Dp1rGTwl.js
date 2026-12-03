var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Activity, ArrowUpRight, BarChart3, Bell, Check, ChevronsUpDown, Copy, CreditCard, Download, Eye, FileSpreadsheet as FileBarChart, Globe2, KeyRound, LayoutDashboard, LineChart as LineIcon, Monitor, MousePointerClick, Plus, Search, Settings, Smartphone, Star, Tablet, Timer, Users, Zap } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { CommandDialog, CommandGroup, CommandItem, useCommandShortcut } from "@/components/ui/command"
import { AreaChart } from "@/components/ui/area-chart"
import { BarChart } from "@/components/ui/bar-chart"
import { LineChart } from "@/components/ui/line-chart"
import { DonutChart } from "@/components/ui/donut-chart"
import { FunnelChart } from "@/components/ui/funnel-chart"
import { BarList } from "@/components/ui/bar-list"
import { Sparkline } from "@/components/ui/sparkline"
import { DataGrid, type DataGridColumn } from "@/components/ui/data-grid"
import { UsageMeter } from "@/components/ui/usage-meter"
import { Avatar } from "@/components/ui/avatar"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Select, SelectItem } from "@/components/ui/select"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { TextField } from "@/components/ui/text-field"
import { Switch } from "@/components/ui/switch"
import { CopyButton } from "@/components/ui/copy-button"
import { cn, formatCompact, formatCurrency } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: analytics SaaS dashboard",
  description: "Pulse, a complete product-analytics SaaS app: overview with KPI sparklines, traffic, top pages, sources and devices; reports with funnel and retention; a customers grid; billing with plan, usage and invoices; and settings with members and API keys.",
  category: "Templates",
  tags: ["template", "saas", "analytics", "dashboard", "billing", "reports", "customers", "settings", "app"],
  agent: "Starting point for an analytics or metrics SaaS. Screens switch via \`screen\` state; replace the generated series and CUSTOMERS with API data. The range control rescales charts; ⌘K opens navigation; sidebar collapses to icons (⌘B) and becomes a sheet on mobile.",
  height: 860,
} satisfies Meta

type Screen = "overview" | "reports" | "customers" | "billing" | "settings"

const NAV: { id: Screen; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
  { id: "reports", label: "Reports", icon: <FileBarChart /> },
  { id: "customers", label: "Customers", icon: <Users /> },
  { id: "billing", label: "Billing", icon: <CreditCard /> },
  { id: "settings", label: "Settings", icon: <Settings /> },
]

function series(n: number, base: number, amp: number, seed = 1) {
  return Array.from({ length: n }, (_, i) => Math.round(base + Math.sin((i + seed) / 2.3) * amp + i * (amp / n) * 2 + ((i * 37 * seed) % 11) * (amp / 20)))
}
const RANGE_DAYS: Record<string, number> = { "7d": 7, "30d": 30, "90d": 90 }
function traffic(days: number) {
  const pts = Math.min(days, 30)
  const v = series(pts, 4200, 900, 3), s = series(pts, 2600, 500, 5)
  return v.map((x, i) => {
    const d = new Date(Date.UTC(2026, 10, 28) - (pts - 1 - i) * (days / pts) * 86400000)
    return { date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), visitors: x, returning: s[i] }
  })
}

const PAGES = [{ name: "/", value: 48210 }, { name: "/pricing", value: 21980 }, { name: "/docs/getting-started", value: 15430 }, { name: "/blog/product-analytics-guide", value: 9870 }, { name: "/changelog", value: 6120 }, { name: "/integrations", value: 4410 }]
const SOURCES = [{ name: "Google", value: 41 }, { name: "Direct", value: 27 }, { name: "Hacker News", value: 12 }, { name: "LinkedIn", value: 11 }, { name: "Newsletter", value: 9 }]

type Health = "Healthy" | "At risk" | "Churning"
interface Customer { id: string; company: string; owner: string; plan: "Starter" | "Growth" | "Scale"; mrr: number; seats: number; events: number; health: Health; trend: number[] }
const COMPANIES = ["Northwind", "Lumen Labs", "Halcyon", "Orbit Freight", "Fieldnote", "Acme Robotics", "Brightline", "Copperleaf", "Tidal Health", "Vantage AI", "Kestrel Bank", "Mosaic Studio", "Quarry & Co", "Tidepool", "Juniper", "Sundial", "Parallel", "Beacon"]
const PEOPLE = ["Maya Chen", "Jonah Okafor", "Priya Patel", "Lucas Moreau", "Amara Lindqvist", "Theo Garcia", "Sofia Nakamura", "Kenji Rossi"]
const CUSTOMERS: Customer[] = COMPANIES.map((c, i) => {
  const plan = (["Growth", "Scale", "Starter", "Growth"] as const)[i % 4]
  const health: Health = i % 7 === 3 ? "Churning" : i % 5 === 1 ? "At risk" : "Healthy"
  return { id: \`acc_\${i}\`, company: c, owner: PEOPLE[i % PEOPLE.length], plan, mrr: plan === "Scale" ? 2400 + i * 90 : plan === "Growth" ? 490 + i * 30 : 49, seats: plan === "Scale" ? 40 + i : plan === "Growth" ? 8 + (i % 9) : 2, events: (plan === "Scale" ? 9 : plan === "Growth" ? 2 : 0.3) * 1_000_000 + i * 41_000, health, trend: series(12, 50, health === "Healthy" ? 8 : 14, i + 1).map((x, k) => (health === "Healthy" ? x + k * 2 : x - k * 2)) }
})
const healthBadge = { Healthy: "success", "At risk": "warning", Churning: "destructive" } as const

function NavButton({ item, active, onSelect }: { item: (typeof NAV)[number]; active: boolean; onSelect: (s: Screen) => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} icon={item.icon} onPress={() => { onSelect(item.id); if (isMobile) setOpenMobile(false) }}>{item.label}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function Card({ title, action, children, className }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-xl border bg-card shadow-xs", className)}>
      {title ? <div className="flex items-center justify-between gap-3 px-5 pt-4"><h3 className="text-sm font-medium">{title}</h3>{action}</div> : null}
      <div className="flex-1 p-5 pt-4">{children}</div>
    </section>
  )
}

/* ---------------------------------------------------------------- screens */

function Overview({ range }: { range: string }) {
  const days = RANGE_DAYS[range]
  const data = React.useMemo(() => traffic(days), [days])
  const k = days / 30
  const kpis = [
    { label: "Unique visitors", value: formatCompact(Math.round(128400 * k)), delta: 14.2, icon: <Eye />, spark: series(14, 40, 10, 2) },
    { label: "Sign-ups", value: formatCompact(Math.round(3920 * k)), delta: 8.6, icon: <MousePointerClick />, spark: series(14, 30, 8, 4) },
    { label: "Activation rate", value: "38.4%", delta: 2.1, icon: <Zap />, spark: series(14, 20, 4, 6) },
    { label: "Avg. session", value: "4m 12s", delta: -3.4, icon: <Timer />, spark: series(14, 30, 6, 8).reverse() },
  ]
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>{s.label}</span><span className="[&_svg]:size-4">{s.icon}</span></div>
            <div className="mt-2 flex items-end justify-between gap-3">
              <div>
                <p className="text-2xl font-semibold tabular-nums tracking-tight">{s.value}</p>
                <p className={cn("mt-1 text-xs font-medium tabular-nums", s.delta > 0 ? "text-success" : "text-destructive")}>{s.delta > 0 ? "+" : ""}{s.delta}% <span className="font-normal text-muted-foreground">vs prev.</span></p>
              </div>
              <Sparkline data={s.spark} width={96} height={36} type="area" color={s.delta > 0 ? "var(--color-success)" : "var(--color-destructive)"} />
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Traffic" className="xl:col-span-2" action={<span className="text-xs text-muted-foreground">New and returning visitors</span>}>
          <AreaChart data={data} index="date" series={[{ key: "visitors", label: "Visitors" }, { key: "returning", label: "Returning" }]} height={260} valueFormat="compact" showLegend />
        </Card>
        <Card title="Live now" action={<span className="flex items-center gap-1.5 text-xs text-success"><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-success opacity-60" /><span className="relative size-2 rounded-full bg-success" /></span>Realtime</span>}>
          <p className="text-4xl font-semibold tabular-nums tracking-tight">412</p>
          <p className="text-sm text-muted-foreground">visitors in the last 5 minutes</p>
          <div className="mt-5 flex h-16 items-end gap-1">
            {series(28, 30, 14, 9).map((v, i) => <span key={i} className="flex-1 rounded-sm bg-primary/70" style={{ height: \`\${Math.max(10, v * 1.6)}%\`, opacity: 0.35 + (i / 28) * 0.65 }} />)}
          </div>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[{ i: <Monitor />, l: "Desktop", v: 62 }, { i: <Smartphone />, l: "Mobile", v: 31 }, { i: <Tablet />, l: "Tablet", v: 7 }].map((d) => (
              <li key={d.l} className="flex items-center gap-2.5 [&_svg]:size-4 [&_svg]:text-muted-foreground">{d.i}<span className="flex-1">{d.l}</span><span className="tabular-nums text-muted-foreground">{d.v}%</span></li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Top pages"><BarList data={PAGES} nameLabel="Page" valueLabel="Views" valueFormat="compact" aria-label="Top pages" /></Card>
        <Card title="Sources"><DonutChart data={SOURCES} centerLabel="Referrers" centerValue="5" valueFormat={(v) => \`\${v}%\`} height={200} showLegend legendPosition="right" showPercent={false} /></Card>
      </div>
    </div>
  )
}

const REPORTS = [
  { id: "funnel", name: "Signup → paid funnel", type: "Funnel", owner: "Maya Chen", updated: "2h ago", starred: true },
  { id: "retention", name: "Weekly retention by plan", type: "Retention", owner: "Jonah Okafor", updated: "Yesterday", starred: true },
  { id: "features", name: "Feature adoption", type: "Trend", owner: "Priya Patel", updated: "3 days ago", starred: false },
]

function Reports() {
  const [active, setActive] = React.useState("funnel")
  const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]
  return (
    <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-2">
        <Button size="sm" className="w-full"><Plus />New report</Button>
        <ul className="mt-2 space-y-1">
          {REPORTS.map((r) => (
            <li key={r.id}>
              <AriaButton onPress={() => setActive(r.id)} className={cn("flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", active === r.id ? "bg-accent" : "data-[hovered]:bg-accent/60")}>
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">{r.type === "Funnel" ? <BarChart3 className="size-3.5" /> : r.type === "Retention" ? <Activity className="size-3.5" /> : <LineIcon className="size-3.5" />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{r.name}</span><span className="block text-xs text-muted-foreground">{r.owner} · {r.updated}</span></span>
                {r.starred ? <Star className="mt-1 size-3.5 fill-warning text-warning" /> : null}
              </AriaButton>
            </li>
          ))}
        </ul>
      </div>
      <div key={active} className="flex animate-fade-in flex-col gap-4">
        {active === "funnel" ? (
          <>
            <Card title="Signup → paid funnel" action={<Button variant="outline" size="xs"><Download />Export</Button>}>
              <FunnelChart data={[{ name: "Visited pricing", value: 21980 }, { name: "Started signup", value: 6420 }, { name: "Created project", value: 3910 }, { name: "Sent first event", value: 2480 }, { name: "Upgraded", value: 612 }]} height={260} showDropOff />
            </Card>
            <div className="grid gap-4 sm:grid-cols-3">
              {[["Overall conversion", "2.78%"], ["Median time to paid", "6.2 days"], ["Biggest drop-off", "Pricing → signup"]].map(([l, v]) => <div key={l} className="rounded-xl border bg-card p-4 shadow-xs"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-lg font-semibold tracking-tight">{v}</p></div>)}
            </div>
          </>
        ) : active === "retention" ? (
          <Card title="Weekly retention by plan">
            <LineChart data={weeks.map((w, i) => ({ week: w, Starter: Math.round(100 * Math.pow(0.82, i)), Growth: Math.round(100 * Math.pow(0.9, i)), Scale: Math.round(100 * Math.pow(0.95, i)) }))} index="week" series={["Starter", "Growth", "Scale"]} valueFormat="percent" height={300} showLegend />
          </Card>
        ) : (
          <Card title="Feature adoption (weekly active accounts)">
            <BarChart data={["Dashboards", "Funnels", "Alerts", "SQL", "Exports", "AI insights"].map((f, i) => ({ feature: f, accounts: [1840, 1320, 910, 640, 520, 1110][i] }))} index="feature" series={[{ key: "accounts", label: "Accounts" }]} height={300} />
          </Card>
        )}
      </div>
    </div>
  )
}

function CustomersScreen() {
  const columns: DataGridColumn<Customer>[] = [
    { id: "company", header: "Account", sortable: true, hideable: false, isRowHeader: true, width: 220, value: (c) => c.company, cell: (c) => (
      <div className="flex items-center gap-3"><Avatar name={c.company} size="sm" shape="square" /><div className="min-w-0"><p className="truncate font-medium">{c.company}</p><p className="truncate text-xs text-muted-foreground">{c.owner}</p></div></div>
    ) },
    { id: "plan", header: "Plan", sortable: true, value: (c) => c.plan, cell: (c) => <Badge variant="outline" size="sm">{c.plan}</Badge> },
    { id: "mrr", header: "MRR", sortable: true, align: "end", value: (c) => c.mrr, cell: (c) => <span className="tabular-nums">{formatCurrency(c.mrr)}</span> },
    { id: "seats", header: "Seats", sortable: true, align: "end", value: (c) => c.seats, cell: (c) => <span className="tabular-nums">{c.seats}</span> },
    { id: "events", header: "Events (30d)", sortable: true, align: "end", value: (c) => c.events, cell: (c) => <span className="tabular-nums">{formatCompact(c.events)}</span> },
    { id: "trend", header: "Usage", cell: (c) => <Sparkline data={c.trend} width={80} height={24} color="trend" /> },
    { id: "health", header: "Health", sortable: true, value: (c) => c.health, cell: (c) => <Badge variant={healthBadge[c.health]} dot size="sm">{c.health}</Badge> },
  ]
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Paying accounts", "1,284", "+46 this month"], ["Net revenue retention", "118%", "+3 pts QoQ"], ["Accounts at risk", String(CUSTOMERS.filter((c) => c.health !== "Healthy").length), "Usage down >30%"]].map(([l, v, d]) => (
          <div key={l} className="rounded-xl border bg-card p-5 shadow-xs"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{v}</p><p className="mt-1 text-xs text-muted-foreground">{d}</p></div>
        ))}
      </div>
      <DataGrid aria-label="Customers" columns={columns} rows={CUSTOMERS} searchable searchPlaceholder="Search accounts…" selectionMode="multiple" defaultPageSize={8} toolbar={<Button variant="outline" size="sm"><Download />Export CSV</Button>} />
    </div>
  )
}

function Billing() {
  const [annual, setAnnual] = React.useState(true)
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <section className="relative overflow-hidden rounded-xl border bg-card p-6 shadow-xs">
          <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-gradient-to-br from-brand-from/25 to-brand-to/25 blur-2xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge variant="gradient" size="sm">Current plan</Badge>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">Growth</h3>
              <p className="mt-1 text-sm text-muted-foreground">10M events / month, 25 seats, 2-year data retention</p>
              <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight">{annual ? "$399" : "$479"}<span className="text-base font-normal text-muted-foreground"> / month</span></p>
              <p className="text-xs text-muted-foreground">{annual ? "Billed annually · renews Mar 14, 2027" : "Billed monthly · renews Dec 14, 2026"}</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <Switch isSelected={annual} onChange={setAnnual} size="sm">Annual billing (save 17%)</Switch>
              <div className="flex gap-2"><Button variant="outline" size="sm">Change plan</Button><Button size="sm"><Zap />Upgrade to Scale</Button></div>
            </div>
          </div>
        </section>
        <UsageMeter title="Usage this period" period="Nov 14 – Dec 13" items={[{ label: "Events", used: 8_420_000, limit: 10_000_000, format: formatCompact, icon: <Activity className="size-4" /> }, { label: "Seats", used: 19, limit: 25, icon: <Users className="size-4" /> }, { label: "Session replays", used: 4_610, limit: 5_000, format: formatCompact, icon: <Eye className="size-4" /> }]} />
      </div>
      <div className="flex flex-col gap-4">
        <Card title="Payment method" action={<Button variant="ghost" size="xs">Update</Button>}>
          <div className="flex items-center gap-4 rounded-lg border p-4">
            <span className="grid h-9 w-14 place-items-center rounded-md bg-gradient-to-br from-foreground to-foreground/70 font-mono text-[10px] font-bold text-background">VISA</span>
            <div className="flex-1"><p className="text-sm font-medium">Visa ending 4242</p><p className="text-xs text-muted-foreground">Expires 08/2028 · billing@northwind.io</p></div>
            <Check className="size-4 text-success" />
          </div>
        </Card>
        <Card title="Invoices">
          <ul className="-my-2 divide-y">
            {["Nov 14, 2026", "Oct 14, 2026", "Sep 14, 2026", "Aug 14, 2026", "Jul 14, 2026"].map((d, i) => (
              <li key={d} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="flex-1"><span className="font-medium">{d}</span><span className="block text-xs text-muted-foreground">Growth · annual</span></span>
                <span className="tabular-nums">{formatCurrency(i === 0 ? 431.4 : 399)}</span>
                <Badge variant="success" size="sm">Paid</Badge>
                <Button variant="ghost" size="icon-xs" aria-label={\`Download invoice \${d}\`}><Download /></Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}

function SettingsScreen() {
  return (
    <Tabs defaultSelectedKey="general">
      <TabList aria-label="Settings">
        <Tab id="general">General</Tab>
        <Tab id="members" count={6}>Members</Tab>
        <Tab id="api">API keys</Tab>
        <Tab id="alerts">Alerts</Tab>
      </TabList>
      <TabPanel id="general" className="max-w-2xl space-y-4">
        <div className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
          <TextField label="Workspace name" defaultValue="Northwind" />
          <TextField label="Workspace URL" defaultValue="pulse.so/northwind" />
          <Select label="Default time range" defaultSelectedKey="30d"><SelectItem id="7d">Last 7 days</SelectItem><SelectItem id="30d">Last 30 days</SelectItem><SelectItem id="90d">Last 90 days</SelectItem></Select>
          <Select label="Data region" defaultSelectedKey="eu"><SelectItem id="eu">EU (Frankfurt)</SelectItem><SelectItem id="us">US (Virginia)</SelectItem></Select>
        </div>
        <div className="flex justify-end"><Button>Save</Button></div>
      </TabPanel>
      <TabPanel id="members" className="max-w-2xl">
        <ul className="divide-y rounded-xl border bg-card">
          {PEOPLE.slice(0, 6).map((p, i) => (
            <li key={p} className="flex items-center gap-3 px-5 py-3">
              <Avatar name={p} size="sm" />
              <div className="flex-1"><p className="text-sm font-medium">{p}</p><p className="text-xs text-muted-foreground">{p.split(" ")[0].toLowerCase()}@northwind.io</p></div>
              <Badge variant={i === 0 ? "soft" : "outline"} size="sm">{i === 0 ? "Owner" : i < 3 ? "Admin" : "Member"}</Badge>
            </li>
          ))}
        </ul>
      </TabPanel>
      <TabPanel id="api" className="max-w-2xl space-y-3">
        {[{ n: "Production ingest", k: "pk_live_8f3a••••••••2c91", u: "2 min ago" }, { n: "Staging", k: "pk_test_41bd••••••••77e0", u: "3 days ago" }].map((k) => (
          <div key={k.n} className="flex items-center gap-4 rounded-xl border bg-card p-4">
            <KeyRound className="size-4 text-muted-foreground" />
            <div className="min-w-0 flex-1"><p className="text-sm font-medium">{k.n}</p><p className="truncate font-mono text-xs text-muted-foreground">{k.k} · used {k.u}</p></div>
            <CopyButton value={k.k} label="Copy" size="xs" variant="outline" />
          </div>
        ))}
        <Button variant="outline" size="sm"><Plus />Create key</Button>
      </TabPanel>
      <TabPanel id="alerts" className="max-w-2xl">
        <div className="space-y-5 rounded-xl border bg-card p-5">
          <Switch defaultSelected labelPosition="start" description="When sign-ups drop 25% below the 7-day average">Sign-up anomaly</Switch>
          <Switch defaultSelected labelPosition="start" description="At 80% and 100% of your monthly event quota">Usage limits</Switch>
          <Switch labelPosition="start" description="Every Monday at 9:00 to all admins">Weekly report email</Switch>
        </div>
      </TabPanel>
    </Tabs>
  )
}

/* ---------------------------------------------------------------- app */

export default function TemplateSaasDashboard() {
  const [screen, setScreen] = React.useState<Screen>("overview")
  const [range, setRange] = React.useState("30d")
  const [cmd, setCmd] = React.useState(false)
  const mainRef = React.useRef<HTMLElement>(null)
  useCommandShortcut(() => setCmd((o) => !o))
  const [visit, setVisit] = React.useState(0)
  const [property, setProperty] = React.useState("northwind.io")
  const go = (s: Screen) => { setScreen(s); setVisit((v) => v + 1); mainRef.current?.scrollTo({ top: 0 }) }
  const share = () => { void navigator.clipboard?.writeText(\`https://pulse.so/share/\${property}/\${screen}?range=\${range}\`).catch(() => {}); toast.success("Share link copied", { description: \`Read-only view of \${property} · last \${RANGE_DAYS[range] ?? 30} days.\` }) }
  const current = NAV.find((n) => n.id === screen)!

  return (
    <SidebarProvider className="h-svh min-h-[600px]">
      <Sidebar collapsible="icon" aria-label="Pulse navigation">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Pulse">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground text-background"><Activity className="size-4" /></span>
                <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate font-semibold text-sidebar-foreground">Northwind</span><span className="truncate text-xs text-sidebar-foreground/60">pulse.so · Growth</span></span>
                <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Analytics</SidebarGroupLabel>
            <SidebarMenu>{NAV.slice(0, 3).map((n) => <NavButton key={n.id} item={n} active={screen === n.id} onSelect={go} />)}</SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Properties</SidebarGroupLabel>
            <SidebarMenu>
              {[["northwind.io", "bg-success"], ["app.northwind.io", "bg-success"], ["docs.northwind.io", "bg-warning"]].map(([p, c]) => (
                <SidebarMenuItem key={p}><SidebarMenuButton tooltip={p} isActive={screen === "overview" && property === p} onPress={() => { setProperty(p!); go("overview") }}><Globe2 /><span className="flex-1 truncate">{p}</span><span className={cn("size-1.5 rounded-full", c)} /></SidebarMenuButton></SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>{NAV.slice(3).map((n) => <NavButton key={n.id} item={n} active={screen === n.id} onSelect={go} />)}</SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="rounded-lg border border-sidebar-border bg-background/60 p-3 text-xs group-data-[collapsible=icon]/sidebar:hidden">
            <p className="font-medium text-sidebar-foreground">84% of events used</p>
            <div className="mt-2 h-1.5 rounded-full bg-sidebar-accent"><div className="h-full w-[84%] rounded-full bg-warning" /></div>
            <AriaButton onPress={() => go("billing")} className="mt-2 font-medium text-primary outline-none data-[hovered]:underline">Upgrade plan</AriaButton>
          </div>
          <SidebarMenu>
            <SidebarMenuItem>
              <MenuTrigger>
                <SidebarMenuButton size="lg" tooltip="Maya Chen">
                  <Avatar name="Maya Chen" size="sm" />
                  <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-sm font-medium text-sidebar-foreground">Maya Chen</span><span className="truncate text-xs text-sidebar-foreground/60">maya@northwind.io</span></span>
                </SidebarMenuButton>
                <MenuPopover placement="top start" className="w-56">
                  <Menu aria-label="Account" onAction={(k) => (k === "settings" ? go("settings") : k === "billing" ? go("billing") : toast("Signed out", { description: "Demo: you stay signed in here." }))}>
                    <MenuItem id="settings">Settings</MenuItem>
                    <MenuItem id="billing">Billing</MenuItem>
                    <MenuItem id="out">Sign out</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset ref={mainRef}>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md sm:px-5">
          <SidebarTrigger className="-ml-1" />
          <h1 className="text-sm font-semibold">{current.label}</h1>
          <div className="flex-1" />
          <Button variant="ghost" size="icon-sm" aria-label="Search" onPress={() => setCmd(true)}><Search /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Notifications" onPress={() => toast("Weekly digest is ready", { description: "Signups up 12% on northwind.io this week." })}><Bell /></Button>
          <Button size="sm" className="hidden sm:inline-flex" onPress={share}><ArrowUpRight />Share</Button>
        </header>
        <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">{screen === "overview" ? property : current.label}</h2>
              <p className="text-sm text-muted-foreground">{({ overview: "Product analytics across web and app", reports: "Saved funnels, retention and trends", customers: "Paying accounts and product health", billing: "Plan, usage and invoices", settings: "Workspace configuration" } as const)[screen]}</p>
            </div>
            {screen === "overview" ? (
              <SegmentedControl aria-label="Time range" value={range} onChange={setRange} size="sm">
                <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
                <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
                <SegmentedControlItem value="90d">90 days</SegmentedControlItem>
              </SegmentedControl>
            ) : null}
          </div>
          <div key={\`\${screen}-\${visit}\`} className="animate-fade-in">
            {screen === "overview" && <Overview range={range} />}
            {screen === "reports" && <Reports />}
            {screen === "customers" && <CustomersScreen />}
            {screen === "billing" && <Billing />}
            {screen === "settings" && <SettingsScreen />}
          </div>
        </div>
      </SidebarInset>
      <CommandDialog isOpen={cmd} onOpenChange={setCmd} onAction={(k) => { const s = String(k); if (s.startsWith("go:")) go(s.slice(3) as Screen); if (s.startsWith("range:")) { go("overview"); setRange(s.slice(6)) } if (s === "copy") share() }}>
        <CommandGroup title="Navigate">{NAV.map((n) => <CommandItem key={n.id} id={\`go:\${n.id}\`} icon={n.icon}>{n.label}</CommandItem>)}</CommandGroup>
        <CommandGroup title="Time range">
          {Object.keys(RANGE_DAYS).map((r) => <CommandItem key={r} id={\`range:\${r}\`} icon={<Timer />}>{\`Show last \${RANGE_DAYS[r]} days\`}</CommandItem>)}
        </CommandGroup>
        <CommandGroup title="Actions"><CommandItem id="copy" icon={<Copy />}>Copy share link</CommandItem></CommandGroup>
      </CommandDialog>
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};