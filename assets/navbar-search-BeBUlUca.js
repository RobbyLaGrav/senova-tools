var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete, Button as AriaButton, Dialog, Header, Input, Menu, MenuItem, MenuSection, Modal, ModalOverlay, SearchField, useFilter,
} from "react-aria-components"
import { Bell, CornerDownLeft, FileText, Hash, Search, Settings, Users } from "@/components/ui/icons"
import { type Icon as LucideIcon } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Navbar: with search",
  description: "A docs/app header with a prominent search trigger and ⌘K hint that opens a command palette with live, keyboard-navigable filtered results.",
  category: "Marketing",
  tags: ["navbar", "search", "command palette", "cmd k", "docs", "header"],
  agent: "Use for docs sites and apps. Edit RESULTS (grouped). ⌘K / Ctrl+K opens the palette; it's a React Aria Modal with Autocomplete + Menu (arrow keys, Enter).",
  height: 520,
} satisfies Meta

type Result = { id: string; label: string; hint: string; icon: LucideIcon }

const RESULTS: { section: string; items: Result[] }[] = [
  {
    section: "Guides",
    items: [
      { id: "quickstart", label: "Quickstart: your first workflow", hint: "Getting started", icon: FileText },
      { id: "webhooks", label: "Receiving webhooks", hint: "Events", icon: FileText },
      { id: "retries", label: "Retries and idempotency", hint: "Reliability", icon: FileText },
      { id: "secrets", label: "Managing secrets", hint: "Security", icon: FileText },
    ],
  },
  {
    section: "API reference",
    items: [
      { id: "runs", label: "POST /v1/runs", hint: "Create a run", icon: Hash },
      { id: "schedules", label: "GET /v1/schedules", hint: "List schedules", icon: Hash },
      { id: "events", label: "POST /v1/events", hint: "Send an event", icon: Hash },
    ],
  },
  {
    section: "Workspace",
    items: [
      { id: "members", label: "Invite teammates", hint: "Settings", icon: Users },
      { id: "settings", label: "Workspace settings", hint: "Settings", icon: Settings },
    ],
  },
]

const NAV = ["Docs", "API", "Examples", "Changelog"]

export default function NavbarSearch() {
  const [nav, setNav] = React.useState(0)
  const [doc, setDoc] = React.useState(1)
  const [open, setOpen] = React.useState(false)
  const [mac, setMac] = React.useState(true)
  const { contains } = useFilter({ sensitivity: "base" })

  React.useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o) }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="min-h-[520px] bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <a href="#" onClick={go("/")} className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground"><span className="font-mono text-xs font-bold">{">_"}</span></span>
            <span className="hidden sm:inline">Conduit</span>
            <span className="hidden rounded-md border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">docs</span>
          </a>
          <nav aria-label="Main" className="hidden gap-1 lg:flex">
            {NAV.map((n, i) => <a key={n} href="#" onClick={(e) => { go(path(n))(e); setNav(i) }} aria-current={i === nav ? "page" : undefined} className={cn("rounded-md px-3 py-1.5 text-sm transition-colors hover:text-foreground", i === nav ? "font-medium text-foreground" : "text-muted-foreground")}>{n}</a>)}
          </nav>

          <AriaButton
            onPress={() => setOpen(true)}
            className="group ml-auto flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-input bg-muted/50 px-3 text-sm text-muted-foreground outline-none transition-colors data-[hovered]:border-foreground/25 data-[hovered]:bg-muted data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring sm:max-w-xs lg:ml-6"
          >
            <Search className="size-4 shrink-0" />
            <span className="truncate">Search docs…</span>
            <kbd className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border bg-background px-1.5 py-0.5 font-sans text-[11px] font-medium sm:flex">
              <span className="text-xs">{mac ? "⌘" : "Ctrl"}</span>K
            </kbd>
          </AriaButton>

          <div className="flex shrink-0 items-center gap-1 lg:ml-auto">
            <a href="#" onClick={go("/notifications")} aria-label="Notifications" className="relative grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground">
              <Bell className="size-4" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
            </a>
            <Avatar name="Jordan Ellis" size="sm" />
          </div>
        </div>
      </header>

      <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh] backdrop-blur-[2px] data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
        <Modal className="w-full max-w-xl overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-xl outline-none data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out">
          <Dialog aria-label="Search" className="outline-none">
            <Autocomplete filter={contains}>
              <SearchField aria-label="Search docs" autoFocus className="flex items-center gap-3 border-b px-4">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <Input placeholder="Search guides, endpoints, settings…" className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden" />
                <kbd className="rounded-md border px-1.5 py-0.5 text-[10px] text-muted-foreground">Esc</kbd>
              </SearchField>
              <Menu
                aria-label="Results"
                onAction={() => setOpen(false)}
                renderEmptyState={() => <p className="px-4 py-10 text-center text-sm text-muted-foreground">No results. Try "webhooks" or "runs".</p>}
                className="max-h-80 overflow-y-auto p-2 outline-none"
              >
                {RESULTS.map((g) => (
                  <MenuSection key={g.section} className="pb-1">
                    <Header className="px-2.5 pb-1 pt-2 text-xs font-medium text-muted-foreground">{g.section}</Header>
                    {g.items.map(({ id, label, hint, icon: Icon }) => (
                      <MenuItem key={id} id={id} textValue={label} className="group flex cursor-default items-center gap-3 rounded-lg px-2.5 py-2 text-sm outline-none data-[focused]:bg-accent">
                        <span className="grid size-7 place-items-center rounded-md border bg-background text-muted-foreground group-data-[focused]:text-primary"><Icon className="size-3.5" /></span>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <span className="text-xs text-muted-foreground group-data-[focused]:hidden">{hint}</span>
                        <CornerDownLeft className="hidden size-3.5 text-muted-foreground group-data-[focused]:block" />
                      </MenuItem>
                    ))}
                  </MenuSection>
                ))}
              </Menu>
            </Autocomplete>
            <div className="flex items-center gap-4 border-t bg-muted/40 px-4 py-2.5 text-[11px] text-muted-foreground">
              <span><kbd className="font-sans">↑↓</kbd> navigate</span><span><kbd className="font-sans">↵</kbd> open</span><span className="ml-auto">Search by Conduit</span>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[13rem_1fr]">
        <aside className="hidden space-y-1 text-sm lg:block">
          <p className="mb-2 text-xs font-medium text-muted-foreground">Getting started</p>
          {["Introduction", "Quickstart", "Concepts", "Local development"].map((x, i) => (
            <a key={x} href="#" onClick={(e) => { go(\`/docs\${path(x)}\`)(e); setDoc(i) }} aria-current={i === doc ? "page" : undefined} className={cn("block rounded-md px-2 py-1.5", i === doc ? "bg-accent font-medium" : "text-muted-foreground hover:text-foreground")}>{x}</a>
          ))}
        </aside>
        <article>
          <p className="text-sm text-primary">Getting started</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Quickstart</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">Create your first durable workflow in under five minutes. Press <kbd className="rounded border px-1 text-xs">{mac ? "⌘" : "Ctrl"} K</kbd> to search anything in the docs.</p>
          <pre className="mt-6 max-w-xl overflow-x-auto rounded-xl border bg-muted/50 p-4 font-mono text-xs leading-6"><code>npx conduit@latest init{"\\n"}npx conduit dev</code></pre>
        </article>
      </div>
      <Toaster />
    </div>
  )
}

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
const path = (label: string) => "/" + label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
`;export{e as default};