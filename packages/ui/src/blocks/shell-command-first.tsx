// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete,
  Button as AriaButton,
  Dialog as AriaDialog,
  Header,
  Input,
  Menu,
  MenuItem,
  MenuSection,
  Modal,
  ModalOverlay,
  SearchField,
  useFilter,
} from "react-aria-components"
import { ArrowRight, CalendarDays, LineChart as ChartLine, UserCircle as CircleUser, CornerDownLeft, FileText, Inbox, LayoutDashboard, Moon, Plus, Search, Settings, UserPlus, Users } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Kbd } from "@/components/ui/kbd"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: command palette navigation",
  description: "A minimal, chrome-free shell where ⌘K is the navigation: a centred launcher bar opens a filterable command palette that jumps between pages and runs actions.",
  category: "Application Shells",
  tags: ["command palette", "cmdk", "keyboard", "launcher", "minimal", "app shell"],
  agent: "Use for keyboard-first tools. Replace COMMANDS (pages and actions) and PAGES content. ⌘K / Ctrl+K opens the palette; Enter on a page command navigates, on an action runs it.",
  height: 780,
} satisfies Meta

type PageId = "home" | "inbox" | "reports" | "people" | "calendar" | "settings"

interface Command {
  id: string
  label: string
  section: "Go to" | "Actions" | "People"
  icon: React.ReactNode
  page?: PageId
  shortcut?: string
}

const COMMANDS: Command[] = [
  { id: "go-home", label: "Home", section: "Go to", icon: <LayoutDashboard />, page: "home", shortcut: "G H" },
  { id: "go-inbox", label: "Inbox", section: "Go to", icon: <Inbox />, page: "inbox", shortcut: "G I" },
  { id: "go-reports", label: "Reports", section: "Go to", icon: <ChartLine />, page: "reports", shortcut: "G R" },
  { id: "go-people", label: "People", section: "Go to", icon: <Users />, page: "people", shortcut: "G P" },
  { id: "go-calendar", label: "Calendar", section: "Go to", icon: <CalendarDays />, page: "calendar" },
  { id: "go-settings", label: "Settings", section: "Go to", icon: <Settings />, page: "settings", shortcut: "⌘ ," },
  { id: "new-doc", label: "Create document", section: "Actions", icon: <Plus />, shortcut: "C" },
  { id: "invite", label: "Invite teammate", section: "Actions", icon: <UserPlus /> },
  { id: "theme", label: "Toggle dark mode", section: "Actions", icon: <Moon />, shortcut: "⌘ ⇧ L" },
  { id: "p-ruth", label: "Ruth Okafor", section: "People", icon: <CircleUser /> },
  { id: "p-sam", label: "Sam Ito", section: "People", icon: <CircleUser /> },
]

const PAGES: Record<PageId, { title: string; subtitle: string; items: { title: string; meta: string }[] }> = {
  home: { title: "Good morning, Sam", subtitle: "Three things need you today.", items: [{ title: "Review Q4 board deck", meta: "Due 2:00 PM" }, { title: "Approve October contractor invoices", meta: "4 pending" }, { title: "Reply to Halcyon renewal thread", meta: "Waiting 2 days" }] },
  inbox: { title: "Inbox", subtitle: "8 unread across 3 channels.", items: [{ title: "Ruth mentioned you in Pricing v3", meta: "10m" }, { title: "Deploy succeeded: api@4.18", meta: "32m" }, { title: "New comment on Hiring plan", meta: "1h" }] },
  reports: { title: "Reports", subtitle: "Saved views refreshed 4 minutes ago.", items: [{ title: "Weekly revenue", meta: "$182.4k · +6.1%" }, { title: "Activation funnel", meta: "41% → 44%" }, { title: "Support load", meta: "312 tickets" }] },
  people: { title: "People", subtitle: "24 teammates in 4 teams.", items: [{ title: "Ruth Okafor", meta: "Design lead" }, { title: "Theo Park", meta: "Staff engineer" }, { title: "Elena Duarte", meta: "Head of sales" }] },
  calendar: { title: "Calendar", subtitle: "Friday, November 28", items: [{ title: "Standup", meta: "9:30 – 9:45" }, { title: "1:1 with Ruth", meta: "11:00 – 11:30" }, { title: "Board prep", meta: "14:00 – 15:00" }] },
  settings: { title: "Settings", subtitle: "Workspace and personal preferences.", items: [{ title: "Profile", meta: "Name, avatar, timezone" }, { title: "Notifications", meta: "Email and push" }, { title: "Billing", meta: "Business · renews Jan 4" }] },
}

function Palette({ isOpen, onOpenChange, onRun }: { isOpen: boolean; onOpenChange: (o: boolean) => void; onRun: (c: Command) => void }) {
  const { contains } = useFilter({ sensitivity: "base" })
  const sections = (["Go to", "Actions", "People"] as const).map((s) => ({ id: s, items: COMMANDS.filter((c) => c.section === s) }))
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 p-4 pt-[12vh] backdrop-blur-[2px] data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="w-full max-w-xl overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl outline-none data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out">
        <AriaDialog aria-label="Command palette" className="outline-none">
          <Autocomplete filter={contains}>
            <SearchField aria-label="Search commands" autoFocus className="flex h-14 items-center gap-3 border-b px-4">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Input placeholder="Type a command or search…" className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
              <Kbd size="sm">esc</Kbd>
            </SearchField>
            <Menu
              items={sections}
              aria-label="Commands"
              onAction={(key) => {
                const c = COMMANDS.find((x) => x.id === key)
                if (c) onRun(c)
              }}
              renderEmptyState={() => <p className="px-4 py-10 text-center text-sm text-muted-foreground">No commands match.</p>}
              className="max-h-80 overflow-y-auto p-2 outline-none"
            >
              {(section) => (
                <MenuSection id={section.id} className="[&:not(:first-child)]:mt-2">
                  <Header className="px-2 pb-1 pt-1.5 text-xs font-medium text-muted-foreground">{section.id}</Header>
                  {section.items.map((c) => (
                    <MenuItem
                      key={c.id}
                      id={c.id}
                      textValue={c.label}
                      className="group flex h-10 cursor-default items-center gap-3 rounded-lg px-2 text-sm outline-none data-[focused]:bg-accent data-[focused]:text-accent-foreground [&_svg]:size-4"
                    >
                      <span className="text-muted-foreground group-data-[focused]:text-foreground">
                        {c.section === "People" ? <Avatar name={c.label} size="xs" /> : c.icon}
                      </span>
                      <span className="flex-1 truncate">{c.label}</span>
                      {c.shortcut ? (
                        <span className="flex gap-1">
                          {c.shortcut.split(" ").map((k) => <Kbd key={k} size="sm">{k}</Kbd>)}
                        </span>
                      ) : c.page ? <ArrowRight className="text-muted-foreground opacity-0 group-data-[focused]:opacity-100" /> : null}
                    </MenuItem>
                  ))}
                </MenuSection>
              )}
            </Menu>
          </Autocomplete>
          <div className="flex items-center gap-4 border-t bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><Kbd size="sm">↑</Kbd><Kbd size="sm">↓</Kbd> navigate</span>
            <span className="flex items-center gap-1.5"><Kbd size="sm"><CornerDownLeft /></Kbd> open</span>
          </div>
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export default function ShellCommandFirst() {
  const [open, setOpen] = React.useState(false)
  const [page, setPage] = React.useState<PageId>("home")
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  React.useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 2400)
    return () => clearTimeout(t)
  }, [notice])

  const run = (c: Command) => {
    setOpen(false)
    if (c.page) setPage(c.page)
    else setNotice(c.section === "People" ? `Opened ${c.label}'s profile` : `${c.label}…`)
  }
  const p = PAGES[page]

  return (
    <div className="relative flex min-h-svh flex-col bg-background text-foreground">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/[0.06] to-transparent" />
      <header className="relative flex h-14 items-center justify-between px-4 sm:px-8">
        <span className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="size-5 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />
          Raycastle
        </span>
        <div className="flex items-center gap-3">
          <Badge variant="outline" size="sm" className="hidden capitalize sm:inline-flex">{page}</Badge>
          <Avatar name="Sam Ito" size="sm" />
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-16 pt-10 sm:pt-16">
        <AriaButton
          onPress={() => setOpen(true)}
          className="group flex h-14 w-full items-center gap-3 rounded-2xl border bg-card px-4 text-left shadow-sm outline-none transition-[box-shadow,border-color] data-[hovered]:border-foreground/20 data-[hovered]:shadow-md data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
        >
          <Search className="size-5 text-muted-foreground" />
          <span className="flex-1 truncate text-[15px] text-muted-foreground">Search or jump to…</span>
          <span className="hidden gap-1 sm:flex"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
        </AriaButton>
        <div className="mt-3 flex flex-wrap gap-2">
          {COMMANDS.filter((c) => c.page && c.page !== page).slice(0, 4).map((c) => (
            <AriaButton key={c.id} onPress={() => run(c)} className="flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-3.5">
              {c.icon}{c.label}
            </AriaButton>
          ))}
        </div>

        <section key={page} className="mt-14 animate-fade-in">
          <h1 className="text-3xl font-semibold tracking-tight">{p.title}</h1>
          <p className="mt-1 text-muted-foreground">{p.subtitle}</p>
          <ul className="mt-8 space-y-2">
            {p.items.map((i, n) => (
              <li key={i.title} className="flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-muted/50">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-medium tabular-nums text-muted-foreground">{n + 1}</span>
                <span className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium"><FileText className="size-4 shrink-0 text-muted-foreground" /><span className="min-w-0 break-words">{i.title}</span></span>
                <span className="shrink-0 text-xs text-muted-foreground">{i.meta}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="relative flex items-center justify-center gap-4 pb-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><Kbd size="sm">⌘K</Kbd> commands</span>
        <span className="hidden items-center gap-1.5 sm:flex"><Kbd size="sm">G</Kbd> then a letter to jump</span>
      </footer>

      {notice ? (
        <div role="status" className="fixed bottom-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))] left-1/2 z-40 -translate-x-1/2 animate-rise rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg">{notice}</div>
      ) : null}
      <Palette isOpen={open} onOpenChange={setOpen} onRun={run} />
    </div>
  )
}
