var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowDownLeft, ArrowUpRight, Building2, Cloud, Eye, EyeOff, Plane, Plus, Repeat, Send, Utensils, Wifi } from "@/components/ui/icons"
import { BarChart } from "@/components/ui/bar-chart"
import { DonutChart } from "@/components/ui/donut-chart"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dashboard: business finance",
  description: "Banking-style finance dashboard with balance hero and quick actions, monthly cash flow bars, company cards, spend by category and a filterable transactions list.",
  category: "Dashboard",
  tags: ["finance", "banking", "cash flow", "transactions", "cards", "spend management"],
  agent: "Use for fintech, spend management or treasury pages. Replace CASHFLOW, CARDS, CATEGORIES and TRANSACTIONS. The eye button masks balances; the segmented control filters transactions.",
  height: 900,
} satisfies Meta

const CASHFLOW = [
  { month: "Jun", in: 182, out: 141 },
  { month: "Jul", in: 196, out: 152 },
  { month: "Aug", in: 174, out: 160 },
  { month: "Sep", in: 221, out: 158 },
  { month: "Oct", in: 238, out: 171 },
  { month: "Nov", in: 256, out: 166 },
]

const CARDS = [
  { holder: "Ops team", last4: "4021", spent: 8420, limit: 15000, tone: "from-foreground to-foreground/80 text-background" },
  { holder: "Marketing", last4: "7713", spent: 12160, limit: 20000, tone: "from-brand-from to-brand-to text-white" },
]

const CATEGORIES = [
  { name: "Payroll", value: 98400 },
  { name: "Software", value: 24100 },
  { name: "Travel", value: 14800 },
  { name: "Office", value: 9600 },
  { name: "Other", value: 6100 },
]

type Kind = "in" | "out"
const TRANSACTIONS: { name: string; detail: string; amount: number; kind: Kind; date: string; icon: React.ReactNode; status?: string }[] = [
  { name: "Mosaic Health", detail: "Invoice INV-2041", amount: 48200, kind: "in", date: "Today", icon: <Building2 /> },
  { name: "Amazon Web Services", detail: "Cloud infrastructure", amount: 6312.4, kind: "out", date: "Today", icon: <Cloud /> },
  { name: "Gusto Payroll", detail: "Nov 16–30 run", amount: 49180, kind: "out", date: "Yesterday", icon: <Repeat />, status: "Scheduled" },
  { name: "Halcyon Labs", detail: "Invoice INV-2038", amount: 21000, kind: "in", date: "Nov 26", icon: <Building2 /> },
  { name: "United Airlines", detail: "Offsite travel · 4 tickets", amount: 2184, kind: "out", date: "Nov 25", icon: <Plane /> },
  { name: "Tartine Bakery", detail: "Team lunch", amount: 312.5, kind: "out", date: "Nov 25", icon: <Utensils /> },
]

const fmt = (n: number) => n.toLocaleString("en", { style: "currency", currency: "USD" })

/** A small dialog form with a name and an amount, used by Pay, Request and Issue card. */
function AmountDialog({ trigger, title, description, nameLabel, amountLabel, submitLabel, defaultAmount = "", onSubmit }: { trigger: React.ReactElement; title: string; description: string; nameLabel: string; amountLabel: string; submitLabel: string; defaultAmount?: string; onSubmit: (name: string, amount: number) => void }) {
  const [name, setName] = React.useState("")
  const [amount, setAmount] = React.useState(defaultAmount)
  return (
    <Dialog>
      {trigger}
      <DialogContent size="sm">
        {({ close }) => (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              onSubmit(name.trim(), Number(amount))
              setName("")
              setAmount(defaultAmount)
              close()
            }}
          >
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <TextField label={nameLabel} value={name} onChange={setName} isRequired autoFocus />
            <TextField label={amountLabel} inputMode="decimal" value={amount} onChange={(v) => setAmount(v.replace(/[^0-9.]/g, ""))} isRequired />
            <DialogFooter>
              <Button variant="outline" onPress={close}>Cancel</Button>
              <Button type="submit" isDisabled={!name.trim() || !Number(amount)}>{submitLabel}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function DashboardFinance() {
  const [hidden, setHidden] = React.useState(false)
  const [kind, setKind] = React.useState("all")
  const [txns, setTxns] = React.useState(TRANSACTIONS)
  const [cards, setCards] = React.useState(CARDS)
  const rows = txns.filter((t) => kind === "all" || t.kind === kind)
  const mask = (s: string) => (hidden ? "••••••" : s)

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:p-8">
        <div className="flex min-w-0 flex-col gap-5">
          <section className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-xs">
            <div aria-hidden className="absolute -right-16 -top-24 size-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Total balance · 3 accounts
                  <Button variant="ghost" size="icon-xs" aria-label={hidden ? "Show balances" : "Hide balances"} onPress={() => setHidden((h) => !h)}>
                    {hidden ? <Eye /> : <EyeOff />}
                  </Button>
                </div>
                <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">{mask("$1,284,906")}<span className="text-2xl text-muted-foreground">{hidden ? "" : ".42"}</span></p>
                <p className="mt-2 flex items-center gap-1.5 text-sm"><Badge variant="success" size="sm"><ArrowUpRight />+$90.2k</Badge><span className="text-muted-foreground">net this month</span></p>
              </div>
              <div className="flex gap-2">
                <AmountDialog
                  trigger={<Button size="sm"><Send /> Pay</Button>}
                  title="Send a payment"
                  description="Pays from the Operating account by ACH, arriving in 1 business day."
                  nameLabel="Pay to"
                  amountLabel="Amount (USD)"
                  submitLabel="Send payment"
                  onSubmit={(name, amount) => {
                    setTxns((t) => [{ name, detail: "ACH payment", amount, kind: "out", date: "Today", icon: <Send />, status: "Pending" }, ...t])
                    toast.success(\`\${fmt(amount)} sent to \${name}\`, { description: "Arrives in 1 business day." })
                  }}
                />
                <AmountDialog
                  trigger={<Button variant="outline" size="sm"><ArrowDownLeft /> Request</Button>}
                  title="Request money"
                  description="Sends a payment link the payer can settle by card or bank transfer."
                  nameLabel="Request from"
                  amountLabel="Amount (USD)"
                  submitLabel="Send request"
                  onSubmit={(name, amount) => {
                    setTxns((t) => [{ name, detail: "Payment request", amount, kind: "in", date: "Today", icon: <ArrowDownLeft />, status: "Requested" }, ...t])
                    toast.success(\`Requested \${fmt(amount)} from \${name}\`, { description: "We'll let you know when it's paid." })
                  }}
                />
                <MenuTrigger>
                  <Button variant="outline" size="icon-sm" aria-label="More"><Plus /></Button>
                  <MenuPopover placement="bottom end">
                    <Menu aria-label="More actions" onAction={(k) => toast.success({ transfer: "Transfer started", deposit: "Check deposit ready", statement: "Statement exported" }[String(k)] ?? "Done", { description: { transfer: "Operating → Reserve, arrives instantly.", deposit: "Snap the front and back of the check on your phone.", statement: "November statement downloaded as PDF." }[String(k)] })}>
                      <MenuItem id="transfer" icon={<Repeat />}>Move between accounts</MenuItem>
                      <MenuItem id="deposit" icon={<Building2 />}>Deposit a check</MenuItem>
                      <MenuItem id="statement" icon={<ArrowDownLeft />}>Export statement</MenuItem>
                    </Menu>
                  </MenuPopover>
                </MenuTrigger>
              </div>
            </div>
            <div className="relative mt-6 grid grid-cols-3 gap-3 border-t pt-4 text-sm">
              {[["Operating", "$842,110"], ["Reserve", "$400,000"], ["Payroll", "$42,796"]].map(([a, v]) => (
                <div key={a} className="min-w-0">
                  <p className="truncate text-xs text-muted-foreground">{a}</p>
                  <p className="truncate font-medium tabular-nums">{mask(v)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Cash flow</h2>
                <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">+$419k <span className="text-sm font-normal text-muted-foreground">over 6 months</span></p>
              </div>
            </div>
            <BarChart
              className="mt-4"
              data={CASHFLOW}
              index="month"
              series={[{ key: "in", label: "Money in", color: "var(--color-chart-2)" }, { key: "out", label: "Money out", color: "var(--color-chart-1)" }]}
              valueFormat={(n) => \`$\${n}k\`}
              height={230}
              legendPosition="top"
              barSize={18}
            />
          </section>

          <section className="rounded-2xl border bg-card shadow-xs">
            <div className="flex flex-col gap-3 px-5 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold tracking-tight">Transactions</h2>
              <SegmentedControl aria-label="Transaction type" value={kind} onChange={setKind} size="sm">
                <SegmentedControlItem value="all">All</SegmentedControlItem>
                <SegmentedControlItem value="in">Money in</SegmentedControlItem>
                <SegmentedControlItem value="out">Money out</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <ul className="mt-3 divide-y">
              {rows.map((t) => (
                <li key={t.name + t.detail} className="flex items-center gap-3 px-5 py-3">
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-4", t.kind === "in" ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>{t.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-sm font-medium">{t.name}{t.status ? <Badge variant="warning" size="sm">{t.status}</Badge> : null}</p>
                    <p className="truncate text-xs text-muted-foreground">{t.detail}</p>
                  </div>
                  <span className="hidden text-xs text-muted-foreground sm:block">{t.date}</span>
                  <span className={cn("w-28 text-right text-sm font-medium tabular-nums", t.kind === "in" && "text-success")}>{hidden ? "••••" : \`\${t.kind === "in" ? "+" : "−"}\${fmt(t.amount)}\`}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-5">
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Company cards</h2>
              <AmountDialog
                trigger={<Button variant="ghost" size="xs"><Plus /> Issue</Button>}
                title="Issue a company card"
                description="A virtual card is ready to use right away; a physical one ships in 5 days."
                nameLabel="Cardholder or team"
                amountLabel="Monthly limit (USD)"
                submitLabel="Issue card"
                defaultAmount="5000"
                onSubmit={(name, amount) => {
                  const last4 = String(1000 + Math.floor(Math.random() * 9000))
                  setCards((c) => [...c, { holder: name, last4, spent: 0, limit: amount, tone: "from-foreground to-foreground/80 text-background" }])
                  toast.success(\`Card •••• \${last4} issued\`, { description: \`\${name} · \${fmt(amount)} monthly limit\` })
                }}
              />
            </div>
            <div className="mt-4 space-y-4">
              {cards.map((c) => (
                <div key={c.last4}>
                  <div className={cn("relative aspect-[1.7] overflow-hidden rounded-xl bg-gradient-to-br p-4 shadow-md", c.tone)}>
                    <div className="absolute -bottom-10 -right-10 size-32 rounded-full bg-white/10" />
                    <div className="relative flex h-full flex-col justify-between">
                      <div className="flex items-center justify-between text-sm font-semibold">Ledgerline <Wifi className="size-4 rotate-90 opacity-80" /></div>
                      <div>
                        <p className="font-mono text-sm tracking-[0.18em]">•••• {c.last4}</p>
                        <p className="mt-0.5 text-[11px] opacity-75">{c.holder}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>{mask(fmt(c.spent))} spent</span>
                    <span>{fmt(c.limit)} limit</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: \`\${(c.spent / c.limit) * 100}%\` }} /></div>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-semibold">Spend by category</h2>
            <p className="text-xs text-muted-foreground">November</p>
            <DonutChart className="mt-3" data={CATEGORIES} height={160} legendPosition="bottom" valueFormat="compact" centerLabel="Spent" label="Spend by category" />
          </section>
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};