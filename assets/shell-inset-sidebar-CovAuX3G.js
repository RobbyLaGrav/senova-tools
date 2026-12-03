var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Building2, Calendar, ChevronsUpDown, Download, Inbox, LayoutGrid, LifeBuoy, ListFilter, LogOut, Mail, Plus, Settings, Sparkles, Target, Users } from "@/components/ui/icons"
import { AppShell, AppShellSearch } from "@/components/ui/app-shell"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter } from "@/components/ui/sheet"
import { SearchField } from "@/components/ui/search-field"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: inset sidebar with floating content",
  description: "Inset layout where the sidebar sits on a tinted canvas and the page floats as a raised rounded card, with nested navigation and a CRM accounts view.",
  category: "Application Shells",
  tags: ["app shell", "inset", "sidebar", "crm", "layout", "floating"],
  agent: "Root layout for CRM or back-office apps. Built on AppShell (variant inset, collapses to icons). Replace the sidebar groups, ACCOUNTS rows and the user menu handlers.",
  height: 820,
} satisfies Meta

type Stage = "Lead" | "Qualified" | "Proposal" | "Customer"

interface Account {
  name: string
  domain: string
  owner: string
  stage: Stage
  arr: number
  contacts: string[]
  lastTouch: string
}

const ACCOUNTS: Account[] = [
  { name: "Halcyon Labs", domain: "halcyon.io", owner: "Priya Raman", stage: "Customer", arr: 84000, contacts: ["Jonah Ward", "Ava Lin", "Theo Park"], lastTouch: "Today" },
  { name: "Fieldnote", domain: "fieldnote.app", owner: "Marcus Bell", stage: "Proposal", arr: 36000, contacts: ["Ruth Okafor", "Sam Ito"], lastTouch: "Yesterday" },
  { name: "Brightwave Energy", domain: "brightwave.com", owner: "Priya Raman", stage: "Qualified", arr: 120000, contacts: ["Lena Fox", "Omar Haddad", "Kim Seo", "Ida Berg"], lastTouch: "2 days ago" },
  { name: "Copperline", domain: "copperline.co", owner: "Elena Duarte", stage: "Lead", arr: 18000, contacts: ["Noah Kent"], lastTouch: "4 days ago" },
  { name: "Mosaic Health", domain: "mosaichealth.org", owner: "Marcus Bell", stage: "Customer", arr: 210000, contacts: ["Grace Moyo", "Ben Adler", "Lucia Ortiz"], lastTouch: "Today" },
  { name: "Tidepool", domain: "tidepool.dev", owner: "Elena Duarte", stage: "Proposal", arr: 54000, contacts: ["Hana Sato", "Felix Grant"], lastTouch: "1 week ago" },
  { name: "Quarry & Co", domain: "quarry.co", owner: "Priya Raman", stage: "Qualified", arr: 42000, contacts: ["Dev Patel"], lastTouch: "3 days ago" },
]

const STAGE_VARIANT: Record<Stage, "secondary" | "info" | "warning" | "success"> = {
  Lead: "secondary",
  Qualified: "info",
  Proposal: "warning",
  Customer: "success",
}

const money = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)

/** A quick-find dialog: type to filter, Enter or click opens a result. */
function SearchDialog({ trigger, items, placeholder, onPick }: { trigger: React.ReactElement; items: { id: string; label: string; hint?: string }[]; placeholder: string; onPick: (id: string) => void }) {
  const [q, setQ] = React.useState("")
  const results = items.filter((i) => \`\${i.label} \${i.hint ?? ""}\`.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
  return (
    <Dialog onOpenChange={(o) => o && setQ("")}>
      {trigger}
      <DialogContent size="md" aria-label={placeholder} hideClose className="mt-[10vh] self-start">
        {({ close }) => (
          <>
            <SearchField aria-label={placeholder} placeholder={placeholder} value={q} onChange={setQ} autoFocus onSubmit={() => { if (results[0]) { onPick(results[0].id); close() } }} />
            <ul className="-mx-2 max-h-72 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <AriaButton onPress={() => { onPick(r.id); close() }} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">
                    <span className="truncate">{r.label}</span>
                    {r.hint ? <span className="shrink-0 text-xs text-muted-foreground">{r.hint}</span> : null}
                  </AriaButton>
                </li>
              ))}
              {!results.length ? <li className="px-2 py-6 text-center text-sm text-muted-foreground">No results for “{q}”</li> : null}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function ShellInsetSidebar() {
  const [tab, setTab] = React.useState<string>("all")
  const [accounts, setAccounts] = React.useState(ACCOUNTS)
  const [nav, setNav] = React.useState("All accounts")
  const [refresh, setRefresh] = React.useState(0)
  const [workspace, setWorkspace] = React.useState("Lumen")
  const [owner, setOwner] = React.useState("any")
  const [openAccount, setOpenAccount] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState({ name: "", domain: "", arr: "" })
  // Company views filter the table; other items highlight. Clicking the current item reloads it.
  const go = (id: string) => (id === nav ? setRefresh((n) => n + 1) : setNav(id))
  const view = nav === "Enterprise" ? accounts.filter((a) => a.arr >= 80000) : nav === "Renewals in Q1" ? accounts.filter((a) => a.stage === "Customer") : accounts
  const rows = view
    .filter((a) => (tab === "all" ? true : tab === "customers" ? a.stage === "Customer" : a.stage !== "Customer"))
    .filter((a) => owner === "any" || a.owner === owner)
  const account = accounts.find((a) => a.name === openAccount)

  const sidebar = (
    <>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <MenuTrigger>
              <SidebarMenuButton size="lg" tooltip={\`\${workspace} CRM\`}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background">
                  <Sparkles className="size-4" />
                </span>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate font-semibold text-sidebar-foreground">{workspace}</span>
                  <span className="truncate text-xs text-sidebar-foreground/60">Sales workspace</span>
                </span>
                <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
              </SidebarMenuButton>
              <MenuPopover placement="bottom start" className="w-56">
                <Menu aria-label="Switch workspace" selectionMode="single" selectedKeys={[workspace]} onAction={(k) => { setWorkspace(String(k)); toast(\`Switched to \${k}\`) }}>
                  <MenuItem id="Lumen">Lumen</MenuItem>
                  <MenuItem id="Lumen EU">Lumen EU</MenuItem>
                  <MenuItem id="Partners">Partners</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Inbox />} badge={12} isActive={nav === "Inbox"} onPress={() => go("Inbox")}>Inbox</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Calendar />} isActive={nav === "Meetings"} onPress={() => go("Meetings")}>Meetings</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Mail />} isActive={nav === "Sequences"} onPress={() => go("Sequences")}>Sequences</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Records</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuSub label="Companies" icon={<Building2 />} isActive={["All accounts", "Enterprise", "Renewals in Q1"].includes(nav)} defaultExpanded>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive={nav === "All accounts"} onPress={() => go("All accounts")}>All accounts</SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive={nav === "Enterprise"} onPress={() => go("Enterprise")}>Enterprise</SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive={nav === "Renewals in Q1"} onPress={() => go("Renewals in Q1")}>Renewals in Q1</SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Users />} isActive={nav === "People"} onPress={() => go("People")}>People</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuSub label="Deals" icon={<Target />}>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive={nav === "Pipeline"} onPress={() => go("Pipeline")}>Pipeline</SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive={nav === "Forecast"} onPress={() => go("Forecast")}>Forecast</SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<LayoutGrid />} isActive={nav === "Reports"} onPress={() => go("Reports")}>Reports</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon={<LifeBuoy />} isActive={nav === "Support"} onPress={() => go("Support")}>Support</SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <MenuTrigger>
              <SidebarMenuButton size="lg" tooltip="Priya Raman">
                <Avatar name="Priya Raman" size="sm" />
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-sm font-medium text-sidebar-foreground">Priya Raman</span>
                  <span className="truncate text-xs text-sidebar-foreground/60">priya@lumen.so</span>
                </span>
                <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/50" />
              </SidebarMenuButton>
              <MenuPopover placement="top start" className="w-56">
                <Menu aria-label="Account" onAction={(k) => toast(k === "settings" ? "Opening account settings" : k === "new" ? "What's new: AI call summaries" : "Logged out", { description: k === "new" ? "Every logged call now gets a summary and next steps." : undefined })}>
                  <MenuItem id="settings" icon={<Settings className="size-4" />}>Account settings</MenuItem>
                  <MenuItem id="new" icon={<Sparkles className="size-4" />}>What's new</MenuItem>
                  <MenuSeparator />
                  <MenuItem id="logout" icon={<LogOut className="size-4" />}>Log out</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )

  const total = rows.reduce((s, a) => s + a.arr, 0)

  return (
    <AppShell
      sidebar={sidebar}
      breadcrumbs={<Breadcrumbs items={[{ id: "companies", label: "Companies", href: "#" }, { id: "view", label: nav }]} onAction={(k) => k === "companies" && go("All accounts")} />}
      search={
        <SearchDialog
          placeholder="Search records"
          items={accounts.map((a) => ({ id: a.name, label: a.name, hint: a.domain }))}
          onPick={setOpenAccount}
          trigger={<AppShellSearch placeholder="Search records…" />}
        />
      }
      actions={
        <Dialog onOpenChange={(o) => o && setDraft({ name: "", domain: "", arr: "" })}>
          <Button size="sm" className="hidden sm:inline-flex">
            <Plus /> New company
          </Button>
          <DialogContent size="sm">
            {({ close }) => (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  const name = draft.name.trim()
                  setAccounts((all) => [{ name, domain: draft.domain.trim() || \`\${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com\`, owner: "Priya Raman", stage: "Lead", arr: Number(draft.arr) || 0, contacts: [], lastTouch: "Just now" }, ...all])
                  setNav("All accounts")
                  setTab("all")
                  close()
                  toast.success(\`\${name} added\`, { description: "Owned by you · Lead" })
                }}
              >
                <DialogHeader>
                  <DialogTitle>New company</DialogTitle>
                </DialogHeader>
                <TextField label="Company name" value={draft.name} onChange={(name) => setDraft((d) => ({ ...d, name }))} isRequired autoFocus />
                <TextField label="Domain" value={draft.domain} onChange={(domain) => setDraft((d) => ({ ...d, domain }))} placeholder="example.com" />
                <TextField label="Expected ARR (USD)" inputMode="numeric" value={draft.arr} onChange={(v) => setDraft((d) => ({ ...d, arr: v.replace(/[^0-9]/g, "") }))} />
                <DialogFooter>
                  <Button variant="outline" onPress={close}>Cancel</Button>
                  <Button type="submit" isDisabled={!draft.name.trim()}>Add company</Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      }
      contentClassName="gap-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{nav}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {rows.length} companies · <span className="tabular-nums text-foreground">{money(total)}</span> in annual revenue
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MenuTrigger>
            <Button variant="outline" size="sm">
              <ListFilter /> {owner === "any" ? "Filter" : owner.split(" ")[0]}
            </Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Filter by owner" selectionMode="single" selectedKeys={[owner]} onSelectionChange={(s) => setOwner(String([...(s as Set<string>)][0] ?? "any"))}>
                <MenuItem id="any">Any owner</MenuItem>
                {[...new Set(accounts.map((a) => a.owner))].map((o) => <MenuItem key={o} id={o}>{o}</MenuItem>)}
              </Menu>
            </MenuPopover>
          </MenuTrigger>
          <Button variant="outline" size="sm" onPress={() => toast.success(\`Exported \${rows.length} companies\`, { description: "companies.csv" })}>
            <Download /> Export
          </Button>
        </div>
      </div>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Account segments">
          <Tab id="all" count={view.length}>All</Tab>
          <Tab id="customers" count={view.filter((a) => a.stage === "Customer").length}>Customers</Tab>
          <Tab id="pipeline" count={view.filter((a) => a.stage !== "Customer").length}>In pipeline</Tab>
        </TabList>
      </Tabs>
      <div className="-mt-2 overflow-hidden rounded-xl border">
        <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_110px_120px_100px] gap-4 border-b bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground lg:grid">
          <span>Company</span>
          <span>Owner</span>
          <span>Stage</span>
          <span className="text-right">ARR</span>
          <span>Contacts</span>
          <span className="text-right">Last touch</span>
        </div>
        <ul key={\`\${nav}-\${refresh}\`} className="animate-fade-in divide-y">
          {rows.map((a) => (
            <li key={a.name}>
              <AriaButton onPress={() => setOpenAccount(a.name)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left text-sm outline-none transition-colors data-[hovered]:bg-muted/40 data-[focus-visible]:bg-muted/60 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_110px_120px_100px]">
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={a.name} size="sm" shape="square" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{a.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.domain}</span>
                  </span>
                </span>
                <span className="flex items-center gap-2 justify-self-end lg:hidden">
                  <Badge variant={STAGE_VARIANT[a.stage]} size="sm">{a.stage}</Badge>
                  <span className="font-medium tabular-nums">{money(a.arr)}</span>
                </span>
                <span className="hidden min-w-0 items-center gap-2 lg:flex">
                  <Avatar name={a.owner} size="xs" />
                  <span className="truncate text-muted-foreground">{a.owner}</span>
                </span>
                <span className="hidden lg:block">
                  <Badge variant={STAGE_VARIANT[a.stage]} dot>{a.stage}</Badge>
                </span>
                <span className="hidden text-right font-medium tabular-nums lg:block">{money(a.arr)}</span>
                <span className="hidden lg:block">
                  <AvatarGroup people={a.contacts.map((name) => ({ name }))} max={3} size="xs" />
                </span>
                <span className="hidden text-right text-muted-foreground lg:block">{a.lastTouch}</span>
              </AriaButton>
            </li>
          ))}
        </ul>
      </div>
      <SheetContent isOpen={!!account} onOpenChange={(o) => !o && setOpenAccount(null)} aria-label={account?.name ?? "Company"}>
        {account ? (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <Avatar name={account.name} shape="square" />
                <div className="min-w-0">
                  <SheetTitle>{account.name}</SheetTitle>
                  <SheetDescription>{account.domain}</SheetDescription>
                </div>
              </div>
            </SheetHeader>
            <SheetBody className="flex flex-col gap-4 text-sm">
              <dl className="grid grid-cols-2 gap-3">
                <div><dt className="text-xs text-muted-foreground">Stage</dt><dd className="mt-1"><Badge variant={STAGE_VARIANT[account.stage]} dot>{account.stage}</Badge></dd></div>
                <div><dt className="text-xs text-muted-foreground">ARR</dt><dd className="mt-1 font-medium tabular-nums">{money(account.arr)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Owner</dt><dd className="mt-1">{account.owner}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Last touch</dt><dd className="mt-1">{account.lastTouch}</dd></div>
              </dl>
              <div>
                <p className="text-xs text-muted-foreground">Contacts</p>
                <ul className="mt-2 space-y-2">
                  {account.contacts.length ? account.contacts.map((c) => <li key={c} className="flex items-center gap-2"><Avatar name={c} size="xs" />{c}</li>) : <li className="text-muted-foreground">No contacts yet</li>}
                </ul>
              </div>
            </SheetBody>
            <SheetFooter>
              <Button onPress={() => { setAccounts((all) => all.map((x) => (x.name === account.name ? { ...x, lastTouch: "Just now" } : x))); toast.success(\`Call logged for \${account.name}\`) }}>Log a call</Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
      <Toaster />
    </AppShell>
  )
}
`;export{e as default};