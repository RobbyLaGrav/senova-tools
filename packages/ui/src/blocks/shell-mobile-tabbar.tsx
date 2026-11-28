// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  ChartPie,
  Coffee,
  CreditCard,
  House,
  Plus,
  Repeat,
  Send,
  ShoppingBag,
  Snowflake,
  Train,
  User,
  Wallet,
} from "lucide-react"
import { BottomNav, type BottomNavItem } from "@/components/ui/bottom-nav"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { BarChart } from "@/components/ui/bar-chart"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: phone app with bottom tab bar",
  description: "Phone-first app frame with a large title header, scrollable screens and a bottom tab bar that switches between Home, Spending, Cards and Profile.",
  category: "Application Shells",
  tags: ["mobile", "bottom nav", "tab bar", "app shell", "fintech", "pwa"],
  agent: "Use for PWAs and mobile-first products. On wide screens it renders as a centred phone column. Replace TABS and each screen component; BottomNav is static inside the frame so it works embedded.",
  height: 820,
} satisfies Meta

const TABS: BottomNavItem[] = [
  { id: "home", label: "Home", icon: <House /> },
  { id: "spending", label: "Spending", icon: <ChartPie /> },
  { id: "cards", label: "Cards", icon: <CreditCard />, badge: true },
  { id: "profile", label: "Profile", icon: <User /> },
]

const TRANSACTIONS = [
  { name: "Blue Bottle Coffee", cat: "Food & drink", amount: -6.75, time: "8:12 AM", icon: <Coffee /> },
  { name: "Maya Chen", cat: "Transfer in", amount: 120, time: "Yesterday", icon: <ArrowDownLeft /> },
  { name: "BART Clipper", cat: "Transport", amount: -25, time: "Yesterday", icon: <Train /> },
  { name: "Everlane", cat: "Shopping", amount: -88, time: "Mon", icon: <ShoppingBag /> },
  { name: "Spotify Family", cat: "Subscriptions", amount: -16.99, time: "Sun", icon: <Repeat /> },
]

const WEEK = [
  { day: "M", spend: 42 },
  { day: "T", spend: 18 },
  { day: "W", spend: 64 },
  { day: "T", spend: 27 },
  { day: "F", spend: 96 },
  { day: "S", spend: 55 },
  { day: "S", spend: 31 },
]

const BUDGETS = [
  { name: "Food & drink", spent: 312, limit: 450, tone: "primary" as const },
  { name: "Transport", spent: 118, limit: 150, tone: "warning" as const },
  { name: "Shopping", spent: 260, limit: 250, tone: "destructive" as const },
]

const fmt = (n: number) => `${n < 0 ? "−" : "+"}$${Math.abs(n).toFixed(2)}`

function Home() {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-5 text-white shadow-lg shadow-brand-to/20">
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10" />
        <p className="text-sm text-white/80">Total balance</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">$8,412.60</p>
        <p className="mt-1 text-xs text-white/80">+$1,240 this month</p>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            { label: "Send", icon: <Send className="size-4" /> },
            { label: "Request", icon: <ArrowDownLeft className="size-4" /> },
            { label: "Top up", icon: <Plus className="size-4" /> },
          ].map((a) => (
            <Button key={a.label} variant="glass" size="sm" className="flex-col gap-1 border-white/25 py-6 text-xs text-white">
              {a.icon}
              {a.label}
            </Button>
          ))}
        </div>
      </div>
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">Recent activity</h2>
          <Button variant="link" size="sm">See all</Button>
        </div>
        <ul className="divide-y rounded-2xl border bg-card">
          {TRANSACTIONS.map((t) => (
            <li key={t.name} className="flex items-center gap-3 px-4 py-3">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full [&_svg]:size-4", t.amount > 0 ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>{t.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{t.name}</span>
                <span className="block text-xs text-muted-foreground">{t.cat} · {t.time}</span>
              </span>
              <span className={cn("text-sm font-medium tabular-nums", t.amount > 0 && "text-success")}>{fmt(t.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Spending() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-sm text-muted-foreground">This week</p>
        <p className="mt-0.5 text-3xl font-semibold tracking-tight tabular-nums">$333.00</p>
        <p className="text-xs text-success">12% less than last week</p>
        <BarChart className="mt-4" data={WEEK} index="day" series={[{ key: "spend", label: "Spent" }]} height={150} showYAxis={false} showGrid={false} valueFormat="currency" barSize={22} />
      </div>
      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h2 className="text-base font-semibold tracking-tight">Monthly budgets</h2>
        {BUDGETS.map((b) => (
          <Progress key={b.name} label={b.name} value={Math.min(100, (b.spent / b.limit) * 100)} tone={b.tone} description={`$${b.spent} of $${b.limit}`} />
        ))}
      </section>
    </div>
  )
}

function Cards() {
  const [frozen, setFrozen] = React.useState(false)
  return (
    <div className="space-y-6">
      <div className={cn("relative aspect-[1.6] overflow-hidden rounded-3xl bg-foreground p-5 text-background shadow-xl transition-[filter,opacity]", frozen && "opacity-60 grayscale")}>
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_80%_20%,var(--color-brand-to),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-sm font-semibold">Pocket <Wallet className="size-5" /></div>
          <div>
            <p className="font-mono text-lg tracking-[0.2em]">•••• 4021</p>
            <p className="mt-1 text-xs opacity-70">MAYA CHEN · 09/29</p>
          </div>
        </div>
        {frozen ? <Snowflake className="absolute right-5 top-1/2 size-8 -translate-y-1/2 text-info" /> : null}
      </div>
      <div className="divide-y rounded-2xl border bg-card">
        <div className="p-4"><Switch labelPosition="start" isSelected={frozen} onChange={setFrozen} description="Block new purchases instantly">Freeze card</Switch></div>
        <div className="p-4"><Switch labelPosition="start" defaultSelected description="Contactless and wallet payments">Tap to pay</Switch></div>
        <div className="p-4"><Switch labelPosition="start" description="Charges outside the US">Online abroad</Switch></div>
      </div>
    </div>
  )
}

function Profile() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center">
        <Avatar name="Maya Chen" size="xl" />
        <div>
          <p className="text-lg font-semibold">Maya Chen</p>
          <p className="text-sm text-muted-foreground">Member since 2023 · Plus</p>
        </div>
      </div>
      <ul className="divide-y rounded-2xl border bg-card text-sm">
        {["Personal details", "Security & Face ID", "Linked accounts", "Statements", "Help centre"].map((r) => (
          <li key={r} className="flex items-center justify-between px-4 py-3.5">{r}<ArrowUpRight className="size-4 text-muted-foreground" /></li>
        ))}
      </ul>
    </div>
  )
}

const TITLES: Record<string, string> = { home: "Good morning, Maya", spending: "Spending", cards: "Cards", profile: "Profile" }

export default function ShellMobileTabbar() {
  const [tab, setTab] = React.useState("home")
  return (
    <div className="flex h-svh min-h-[640px] w-full justify-center bg-muted/50 sm:py-6 [background-image:radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:20px_20px]">
      <div className="flex h-full w-full max-w-[400px] flex-col overflow-hidden bg-background sm:rounded-[2.25rem] sm:border sm:shadow-2xl">
        <header className="flex shrink-0 items-end justify-between px-5 pb-3 pt-6">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Friday, Nov 28</p>
            <h1 className="text-2xl font-semibold tracking-tight">{TITLES[tab]}</h1>
          </div>
          <Button variant="outline" size="icon-sm" aria-label="Notifications" className="relative rounded-full">
            <Bell />
            <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive ring-2 ring-background" />
          </Button>
        </header>
        <div key={tab} className="min-h-0 flex-1 animate-fade-in overflow-y-auto px-5 pb-6">
          {tab === "home" ? <Home /> : tab === "spending" ? <Spending /> : tab === "cards" ? <Cards /> : <Profile />}
        </div>
        <BottomNav items={TABS} value={tab} onChange={setTab} position="static" className="shrink-0 pb-2" />
      </div>
    </div>
  )
}
