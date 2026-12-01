// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// The theme builder's preview: realistic cards built from the library, laid out in columns that size to their
// content (no fixed tiles, so nothing is squeezed and no card is half empty). Every control works.
import * as React from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Sparkline } from "@/components/ui/sparkline"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toast"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { ArrowUpRight, Bell, MoreHorizontal, Plus, Trash2 } from "@/components/ui/icons"
import { formatCurrency } from "@/lib/utils"

const REVENUE = [18, 22, 21, 26, 25, 31, 29, 34, 38, 36, 42, 47]
const TEAM = [
  { name: "Maya Chen", email: "maya@northwind.co", role: "Owner" },
  { name: "Jonah Okafor", email: "jonah@northwind.co", role: "Admin" },
  { name: "Priya Patel", email: "priya@northwind.co", role: "Member" },
]
const PLANS: Record<string, number> = { starter: 12, team: 29, business: 79 }

function RevenueCard() {
  const [range, setRange] = React.useState("12w")
  const data = range === "12w" ? REVENUE : REVENUE.slice(-6)
  return (
    <Card>
      <CardHeader>
        <CardDescription>Monthly recurring revenue</CardDescription>
        <CardTitle className="text-3xl tabular-nums">{formatCurrency(48_210)}</CardTitle>
        <CardAction><Badge variant="success">+12.4%</Badge></CardAction>
      </CardHeader>
      <CardContent className="pt-4">
        <Sparkline data={data} type="area" width="100%" height={72} label="Revenue trend" />
      </CardContent>
      <CardFooter className="justify-between text-sm text-muted-foreground">
        <Tabs selectedKey={range} onSelectionChange={(k) => setRange(String(k))} variant="segment">
          <TabList aria-label="Range"><Tab id="12w">12 weeks</Tab><Tab id="6w">6 weeks</Tab></TabList>
        </Tabs>
        <Button variant="ghost" size="sm" onPress={() => toast("Report exported", { description: "revenue-report.csv is downloading." })}>Export <ArrowUpRight /></Button>
      </CardFooter>
    </Card>
  )
}

function SignInCard() {
  const [busy, setBusy] = React.useState(false)
  return (
    <Card>
      <CardHeader><CardTitle>Sign in</CardTitle><CardDescription>Welcome back to Northwind.</CardDescription></CardHeader>
      <CardContent className="grid gap-4">
        <Button variant="outline" onPress={() => toast.success("Signed in with GitHub")}><GitHubIcon /> Continue with GitHub</Button>
        <Separator label="or" />
        <TextField label="Email" type="email" placeholder="you@company.com" />
        <TextField label="Password" type="password" autoComplete="current-password" />
        <Button isPending={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); toast.success("Welcome back, Maya") }, 900) }}>Sign in</Button>
      </CardContent>
    </Card>
  )
}

function NotificationsCard() {
  const [prefs, setPrefs] = React.useState({ mentions: true, digest: true, product: false })
  const set = (k: keyof typeof prefs) => (v: boolean) => setPrefs((p) => ({ ...p, [k]: v }))
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="size-4" /> Notifications</CardTitle><CardDescription>Choose what reaches your inbox.</CardDescription></CardHeader>
      <CardContent className="grid gap-4">
        <Switch isSelected={prefs.mentions} onChange={set("mentions")} description="When someone @mentions you.">Mentions</Switch>
        <Switch isSelected={prefs.digest} onChange={set("digest")} description="A summary every Monday at 9:00.">Weekly digest</Switch>
        <Switch isSelected={prefs.product} onChange={set("product")} description="New features, rarely.">Product news</Switch>
      </CardContent>
    </Card>
  )
}

function TeamCard() {
  const [team, setTeam] = React.useState(TEAM)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team</CardTitle><CardDescription>{team.length} people in this workspace.</CardDescription>
        <CardAction><Button size="sm" variant="outline" onPress={() => { setTeam((t) => [...t, { name: "Lena Brooks", email: "lena@northwind.co", role: "Member" }]); toast.success("Invite sent to lena@northwind.co") }}><Plus /> Invite</Button></CardAction>
      </CardHeader>
      <CardContent className="grid gap-3">
        {team.map((p) => (
          <div key={p.email} className="flex items-center gap-3">
            <Avatar name={p.name} size="sm" />
            <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{p.name}</div><div className="truncate text-xs text-muted-foreground">{p.email}</div></div>
            <Badge variant={p.role === "Owner" ? "soft" : "outline"}>{p.role}</Badge>
            {p.role !== "Owner" ? (
              <Button variant="ghost" size="icon-xs" aria-label={`Remove ${p.name}`} onPress={() => { setTeam((t) => t.filter((x) => x.email !== p.email)); toast(`${p.name} removed`, { action: { label: "Undo", onAction: () => setTeam((t) => [...t, p]) } }) }}><Trash2 /></Button>
            ) : <span className="size-7" />}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function PlanCard() {
  const [plan, setPlan] = React.useState("team")
  const [seats, setSeats] = React.useState(8)
  const [agree, setAgree] = React.useState(false)
  const total = PLANS[plan]! * seats
  return (
    <Card>
      <CardHeader><CardTitle>Upgrade</CardTitle><CardDescription>Billed monthly. Cancel anytime.</CardDescription></CardHeader>
      <CardContent className="grid gap-5">
        <Select label="Plan" selectedKey={plan} onSelectionChange={(k) => setPlan(String(k))}>
          <SelectItem id="starter">Starter · $12 / seat</SelectItem>
          <SelectItem id="team">Team · $29 / seat</SelectItem>
          <SelectItem id="business">Business · $79 / seat</SelectItem>
        </Select>
        <Slider label="Seats" value={seats} onChange={(v) => setSeats(v as number)} minValue={1} maxValue={50} showValue />
        <Progress label="Storage used" value={68} showValue />
        <Checkbox isSelected={agree} onChange={setAgree}>I agree to the terms</Checkbox>
      </CardContent>
      <CardFooter className="justify-between">
        <span className="text-sm"><span className="text-lg font-semibold tabular-nums">{formatCurrency(total)}</span> <span className="text-muted-foreground">/ month</span></span>
        <Button isDisabled={!agree} onPress={() => toast.success(`Upgraded to ${plan} with ${seats} seats`)}>Upgrade</Button>
      </CardFooter>
    </Card>
  )
}

function ActivityCard() {
  return (
    <Card>
      <CardHeader><CardTitle>Project</CardTitle><CardDescription>Spring launch</CardDescription>
        <CardAction><Button variant="ghost" size="icon-sm" aria-label="More" onPress={() => toast("Project menu", { description: "Rename, archive or share." })}><MoreHorizontal /></Button></CardAction>
      </CardHeader>
      <CardContent>
        <Tabs defaultSelectedKey="tasks" variant="underline">
          <TabList aria-label="Project sections"><Tab id="tasks">Tasks</Tab><Tab id="notes">Notes</Tab></TabList>
          <TabPanel id="tasks" className="grid gap-3 pt-4">
            {[["Design review", "Done", "success"], ["Pricing page copy", "In progress", "warning"], ["Launch email", "Next", "outline"]].map(([t, s, v]) => (
              <div key={t} className="flex items-center justify-between gap-3 text-sm"><span className="min-w-0 truncate">{t}</span><Badge variant={v as "success" | "warning" | "outline"} dot={v !== "outline"}>{s}</Badge></div>
            ))}
            <Progress value={45} label="Progress" showValue className="mt-1" />
          </TabPanel>
          <TabPanel id="notes" className="pt-4 text-sm leading-relaxed text-muted-foreground">Launch moves to Tuesday so support has a full day to prepare. Pricing copy needs one more pass.</TabPanel>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export function ThemeShowcase() {
  return (
    <div className="columns-1 gap-4 md:columns-2 2xl:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
      <RevenueCard />
      <SignInCard />
      <NotificationsCard />
      <ActivityCard />
      <PlanCard />
      <TeamCard />
      <Toaster />
    </div>
  )
}
