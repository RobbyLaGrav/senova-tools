// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import {
  Bell,
  CircleCheck,
  Clock,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  Globe,
  Menu as MenuIcon,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { StatusDot } from "@/components/ui/status-dot"
import { Kbd } from "@/components/ui/kbd"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: top navigation with sub-nav tabs",
  description: "Horizontal app chrome with a primary nav, project context switcher and a tab row of sub-pages, shown on a deployment overview page.",
  category: "Application Shells",
  tags: ["app shell", "top nav", "tabs", "header", "deployments", "layout"],
  agent: "Use when an app has few top-level sections and deep per-resource pages (hosting, CI, analytics). Replace PRIMARY and SUBNAV with routes; each Tab can take an href. Primary links collapse into a menu below md.",
  height: 820,
} satisfies Meta

const PRIMARY = ["Projects", "Integrations", "Usage", "Activity", "Settings"]
const SUBNAV = [
  { id: "overview", label: "Overview" },
  { id: "deployments", label: "Deployments", count: 128 },
  { id: "analytics", label: "Analytics" },
  { id: "logs", label: "Logs" },
  { id: "storage", label: "Storage" },
  { id: "settings", label: "Settings" },
]

const DEPLOYS = [
  { id: "dpl_8Fk2", message: "Add saved carts to checkout", branch: "main", author: "Ava Lin", age: "6m", env: "Production", status: "ready" },
  { id: "dpl_7Qx9", message: "Bump image optimizer to 4.2", branch: "deps/sharp", author: "Theo Park", age: "48m", env: "Preview", status: "ready" },
  { id: "dpl_7Pa1", message: "Fix currency rounding on invoices", branch: "fix/rounding", author: "Jonah Ward", age: "2h", env: "Preview", status: "error" },
  { id: "dpl_7Mm4", message: "Edge-cache product listing pages", branch: "main", author: "Ava Lin", age: "5h", env: "Production", status: "ready" },
] as const

export default function ShellTopNav() {
  const [primary, setPrimary] = React.useState("Projects")

  return (
    <div className="flex min-h-svh flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <span className="flex items-center gap-2 font-semibold tracking-tight">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
              <path d="M12 3 22 20H2Z" className="fill-foreground" />
            </svg>
            <span className="hidden sm:inline">Halcyon</span>
          </span>
          <span className="text-muted-foreground/50" aria-hidden>/</span>
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
            <Avatar name="Acme Retail" size="xs" shape="square" />
            <span className="truncate">acme-retail</span>
            <Badge variant="outline" size="sm" className="hidden sm:inline-flex">Pro</Badge>
          </span>
          <nav aria-label="Primary" className="ml-6 hidden items-center gap-1 lg:flex">
            {PRIMARY.map((p) => (
              <AriaButton
                key={p}
                onPress={() => setPrimary(p)}
                aria-current={primary === p ? "page" : undefined}
                className={cn(
                  "h-8 rounded-md px-3 text-sm outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                  primary === p ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {p}
              </AriaButton>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <AriaButton className="hidden h-8 items-center gap-2 rounded-lg border bg-muted/40 px-2.5 text-sm text-muted-foreground outline-none data-[hovered]:bg-muted md:flex">
              <Search className="size-4" /> Find…
              <Kbd size="sm">⌘K</Kbd>
            </AriaButton>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications">
              <Bell />
            </Button>
            <Avatar name="Ava Lin" size="sm" />
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="Open navigation" className="lg:hidden">
                <MenuIcon />
              </Button>
              <MenuPopover placement="bottom end">
                <Menu aria-label="Primary" onAction={(k) => setPrimary(String(k))}>
                  {PRIMARY.map((p) => (
                    <MenuItem key={p} id={p}>{p}</MenuItem>
                  ))}
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </div>
        </div>
        <Tabs defaultSelectedKey="overview" className="gap-0">
          <div className="mx-auto w-full max-w-6xl px-2 sm:px-4">
            <TabList aria-label="Project sections" className="shadow-none">
              {SUBNAV.map((s) => (
                <Tab key={s.id} id={s.id} count={"count" in s ? s.count : undefined}>
                  {s.label}
                </Tab>
              ))}
            </TabList>
          </div>
          {SUBNAV.map((s) => (
            <TabPanel key={s.id} id={s.id} className="hidden" />
          ))}
        </Tabs>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">storefront</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <GitHubIcon className="size-3.5" /> acme/storefront
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <GitHubIcon /> Repository
            </Button>
            <Button size="sm">
              <ExternalLink /> Visit
            </Button>
          </div>
        </div>

        <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div className="border-b bg-muted/40 p-4 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="overflow-hidden rounded-lg border bg-background shadow-sm" aria-label="Production preview" role="img">
                <div className="flex items-center gap-1.5 border-b px-3 py-2">
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                  <span className="ml-2 h-4 flex-1 rounded bg-muted" />
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <span className="h-3 w-16 rounded bg-foreground/80" />
                    <span className="flex gap-2">
                      <span className="h-2 w-8 rounded bg-muted" />
                      <span className="h-2 w-8 rounded bg-muted" />
                      <span className="h-2 w-8 rounded bg-muted" />
                    </span>
                  </div>
                  <div className="h-24 rounded-md bg-gradient-to-br from-brand-from/70 to-brand-to/70" />
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="aspect-[4/3] rounded-md bg-muted" />
                        <div className="h-1.5 w-3/4 rounded bg-muted" />
                        <div className="h-1.5 w-1/3 rounded bg-foreground/40" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <dl className="grid grid-cols-1 content-start gap-5 p-4 text-sm sm:grid-cols-2 sm:p-6">
              <div>
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd className="mt-1.5"><StatusDot tone="success" label="Ready" /></dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Created</dt>
                <dd className="mt-1.5 flex items-center gap-1.5"><Clock className="size-3.5 text-muted-foreground" />6m ago by Ava Lin</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Domains</dt>
                <dd className="mt-1.5 space-y-1">
                  <p className="flex items-center gap-1.5 font-medium"><Globe className="size-3.5 text-muted-foreground" />shop.acme.com</p>
                  <p className="flex items-center gap-1.5 text-muted-foreground"><Globe className="size-3.5" />storefront-git-main.halcyon.app</p>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Source</dt>
                <dd className="mt-1.5 space-y-1">
                  <p className="flex items-center gap-1.5"><GitBranch className="size-3.5 text-muted-foreground" /><span className="font-mono text-xs">main</span></p>
                  <p className="flex min-w-0 items-center gap-1.5"><GitCommitHorizontal className="size-3.5 shrink-0 text-muted-foreground" /><span className="font-mono text-xs text-muted-foreground">a91f3c2</span><span className="truncate">Add saved carts to checkout</span></p>
                </dd>
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Badge variant="success"><ShieldCheck /> Firewall on</Badge>
                <Badge variant="info"><Zap /> Edge cache 94% hit</Badge>
              </div>
            </dl>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent deployments</h2>
            <Button variant="link" size="sm">View all</Button>
          </div>
          <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
            {DEPLOYS.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                {d.status === "ready" ? <CircleCheck className="size-4 shrink-0 text-success" /> : <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">!</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{d.message}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <GitBranch className="size-3" /> <span className="truncate font-mono">{d.branch}</span>
                  </p>
                </div>
                <Badge variant={d.env === "Production" ? "soft" : "outline"} size="sm" className="hidden sm:inline-flex">{d.env}</Badge>
                <span className="hidden w-24 truncate text-xs text-muted-foreground md:block">{d.author}</span>
                <span className="w-8 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{d.age}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
