var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Building2, CalendarPlus, SquareCheck as CheckSquare, Clock, Command, FileText, Mail, Plus, Search, Sparkles, Star, User, Workflow } from "@/components/ui/icons"
import { Autocomplete, Button as AriaButton, Menu, MenuItem, MenuSection, Header, SearchField, Input, Dialog as AriaDialog, Modal, ModalOverlay, useFilter, type Key } from "react-aria-components"
import { overlayStyles, Dialog as DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { itemStyles } from "@/components/ui/list-box"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Sparkline } from "@/components/ui/stat"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Command center: ⌘K-driven CRM home",
  description: "A keyboard-first CRM home: a big search bar that opens a ⌘K palette of records and actions, shortcut tiles, recently viewed records, starred views and today's agenda.",
  category: "CRM",
  tags: ["crm", "command palette", "cmd k", "home", "search", "shortcuts", "keyboard", "recent"],
  agent: "Use as the CRM home or a global palette. Replace RECORDS, ACTIONS, RECENT and AGENDA. ⌘K / Ctrl+K opens the palette; selecting an item calls onAction (here it logs a toast line).",
  height: 820,
} satisfies Meta

type RecordKind = "contact" | "company" | "deal"
interface RecordItem { id: string; kind: RecordKind; name: string; meta: string }

const RECORDS: RecordItem[] = [
  { id: "r1", kind: "contact", name: "Harriet Okafor", meta: "Brightline Property · Customer" },
  { id: "r2", kind: "company", name: "Halcyon Coworking", meta: "Commercial · 3 open deals" },
  { id: "r3", kind: "deal", name: "2027 renewal — 6 sites", meta: "$52,800 · Negotiation" },
  { id: "r4", kind: "contact", name: "Rachel Kim", meta: "Lead · score 92" },
  { id: "r5", kind: "company", name: "Oakridge Apartments", meta: "Move-outs · Net 30" },
  { id: "r6", kind: "deal", name: "Riverside expansion", meta: "$18,400 · Proposal" },
  { id: "r7", kind: "contact", name: "Marcus Bell", meta: "Bell & Rowe Law · Prospect" },
]

const ACTIONS = [
  { id: "a-contact", label: "Create contact", icon: <User />, shortcut: "C" },
  { id: "a-deal", label: "Create deal", icon: <Workflow />, shortcut: "D" },
  { id: "a-task", label: "Add task", icon: <CheckSquare />, shortcut: "T" },
  { id: "a-email", label: "Compose email", icon: <Mail />, shortcut: "E" },
  { id: "a-meet", label: "Schedule meeting", icon: <CalendarPlus />, shortcut: "M" },
  { id: "a-quote", label: "New quote", icon: <FileText />, shortcut: "Q" },
]

const KIND_ICON: Record<RecordKind, React.ReactNode> = { contact: <User />, company: <Building2 />, deal: <Workflow /> }

const AGENDA = [
  { time: "10:30", title: "Call Marcus Bell", meta: "Switching date", tone: "bg-chart-1" },
  { time: "13:00", title: "Net-45 terms — Halcyon", meta: "Email Arjun", tone: "bg-chart-2" },
  { time: "15:30", title: "Walkthrough · Cedar & Stone", meta: "Dripping Springs", tone: "bg-chart-4" },
]

const STARRED = [
  { label: "Hot leads, uncontacted", count: 9, trend: [14, 12, 15, 11, 10, 12, 8, 9] },
  { label: "Renewals in 60 days", count: 17, trend: [9, 11, 12, 12, 14, 15, 16, 17] },
  { label: "Recurring residential", count: 482, trend: [410, 418, 430, 441, 452, 460, 471, 482] },
]

function Palette({ isOpen, onOpenChange, onRun }: { isOpen: boolean; onOpenChange: (o: boolean) => void; onRun: (label: string) => void }) {
  const { contains } = useFilter({ sensitivity: "base" })
  const run = (key: Key) => {
    const r = RECORDS.find((x) => x.id === key)
    const a = ACTIONS.find((x) => x.id === key)
    onRun(r ? \`Opened \${r.name}\` : a ? \`\${a.label}…\` : String(key))
    onOpenChange(false)
  }
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className={cn(overlayStyles, "items-start pt-[12vh]")}>
      <Modal className="w-full max-w-xl overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl outline-none data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out">
        <AriaDialog aria-label="Command palette" className="outline-none">
          <Autocomplete filter={contains}>
            <SearchField aria-label="Search records and actions" autoFocus className="flex items-center gap-2 border-b px-4">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Input placeholder="Search people, companies, deals… or type a command" className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden" />
              <Kbd>esc</Kbd>
            </SearchField>
            <Menu
              onAction={run}
              className="max-h-[360px] overflow-y-auto p-2 outline-none"
              renderEmptyState={() => <div className="p-8 text-center text-sm text-muted-foreground">No results. Try a name, company or “create”.</div>}
            >
              <MenuSection>
                <Header className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">Records</Header>
                {RECORDS.map((r) => (
                  <MenuItem key={r.id} id={r.id} textValue={\`\${r.name} \${r.meta}\`} className={cn(itemStyles, "gap-3 py-2")}>
                    {r.kind === "contact" ? <Avatar name={r.name} size="xs" /> : <span className="flex size-6 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5">{KIND_ICON[r.kind]}</span>}
                    <span className="min-w-0 flex-1 truncate">{r.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{r.meta}</span>
                  </MenuItem>
                ))}
              </MenuSection>
              <MenuSection>
                <Header className="px-2 pb-1 pt-3 text-xs font-medium text-muted-foreground">Actions</Header>
                {ACTIONS.map((a) => (
                  <MenuItem key={a.id} id={a.id} textValue={a.label} className={cn(itemStyles, "gap-3 py-2 [&_svg]:size-4 [&_svg]:text-muted-foreground")}>
                    {a.icon}
                    <span className="flex-1">{a.label}</span>
                    <Kbd size="sm">{a.shortcut}</Kbd>
                  </MenuItem>
                ))}
              </MenuSection>
            </Menu>
          </Autocomplete>
          <div className="flex items-center gap-3 border-t bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Kbd size="sm">↑</Kbd><Kbd size="sm">↓</Kbd> navigate</span>
            <span className="inline-flex items-center gap-1"><Kbd size="sm">↵</Kbd> open</span>
            <span className="ml-auto inline-flex items-center gap-1"><Sparkles className="size-3" /> Ask AI with ?</span>
          </div>
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export default function CrmCommandCenter() {
  const [open, setOpen] = React.useState(false)
  const [log, setLog] = React.useState<string | null>(null)
  const [starred, setStarred] = React.useState(STARRED)
  const [viewName, setViewName] = React.useState("")

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o) }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="min-h-[820px] bg-background text-foreground">
      <div className="relative overflow-hidden border-b">
        <div aria-hidden className="absolute inset-x-0 -top-40 mx-auto h-80 max-w-3xl rounded-full bg-gradient-to-r from-brand-from/20 to-brand-to/20 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 pb-10 pt-12 text-center sm:px-6">
          <p className="text-sm text-muted-foreground">Saturday, November 28</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">What do you need, Maya?</h1>
          <AriaButton
            onPress={() => setOpen(true)}
            className="mx-auto mt-6 flex h-14 w-full max-w-xl items-center gap-3 rounded-2xl border bg-card px-4 text-left text-muted-foreground shadow-lg shadow-foreground/5 outline-none transition-[box-shadow,border-color] data-[hovered]:border-foreground/20 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
          >
            <Search className="size-5" />
            <span className="flex-1 truncate">Search or jump to anything…</span>
            <span className="hidden items-center gap-1 sm:flex"><Kbd><Command className="size-3" /></Kbd><Kbd>K</Kbd></span>
          </AriaButton>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {ACTIONS.slice(0, 4).map((a) => (
              <Button key={a.id} variant="outline" size="sm" className="rounded-full" onPress={() => setLog(\`\${a.label}…\`)}>{a.icon}{a.label}</Button>
            ))}
          </div>
          <div aria-live="polite" className="mt-3 h-5 text-sm text-primary">{log}</div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-3 lg:px-8">
        <section className="rounded-2xl border bg-card lg:col-span-2">
          <header className="flex items-center justify-between px-5 py-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Clock className="size-4 text-muted-foreground" /> Recently viewed</h2>
            <span className="text-xs text-muted-foreground">Jump back in</span>
          </header>
          <ul className="divide-y border-t">
            {RECORDS.slice(0, 6).map((r, i) => (
              <li key={r.id}>
                <AriaButton onPress={() => setLog(\`Opened \${r.name}\`)} className="flex w-full items-center gap-3 px-5 py-3 text-left outline-none transition-colors data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted/50">
                  {r.kind === "contact" ? <Avatar name={r.name} size="sm" /> : <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">{KIND_ICON[r.kind]}</span>}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{r.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{r.meta}</div>
                  </div>
                  <Badge variant="outline" size="sm" className="capitalize">{r.kind}</Badge>
                  <span className="hidden w-16 text-right text-xs text-muted-foreground sm:block">{["2m", "18m", "1h", "3h", "Yesterday", "Mon"][i]}</span>
                </AriaButton>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Today</h2>
            <ol className="mt-3 flex flex-col gap-3">
              {AGENDA.map((a) => (
                <li key={a.time} className="flex gap-3">
                  <span className="w-11 shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">{a.time}</span>
                  <span className={cn("w-0.5 shrink-0 rounded-full", a.tone)} />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{a.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{a.meta}</div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Star className="size-4 fill-warning text-warning" /> Starred views</h2>
            <ul className="mt-3 flex flex-col gap-3">
              {starred.map((s) => (
                <li key={s.label} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm">{s.label}</div>
                    <div className="text-xs tabular-nums text-muted-foreground">{s.count} records</div>
                  </div>
                  <div className="w-16"><Sparkline data={s.trend} height={24} area={false} /></div>
                  <ArrowRight className="size-4 text-muted-foreground" />
                </li>
              ))}
            </ul>
            <DialogTrigger onOpenChange={(o) => { if (o) setViewName("") }}>
              <Button variant="ghost" size="sm" className="mt-3 w-full"><Plus /> New view</Button>
              <DialogContent size="sm">
                {({ close }) => (
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const label = viewName.trim()
                      if (!label) return
                      setStarred((v) => [...v, { ...STARRED[0]!, label, count: 0, trend: [0, 0, 0, 0, 0, 0, 0] }])
                      setLog(\`Created view “\${label}”\`)
                      close()
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>New view</DialogTitle>
                      <DialogDescription>Save a filtered list and star it here.</DialogDescription>
                    </DialogHeader>
                    <TextField label="View name" value={viewName} onChange={setViewName} placeholder="Deals closing this month" autoFocus isRequired />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Cancel</Button>
                      <Button type="submit" isDisabled={!viewName.trim()}>Create view</Button>
                    </DialogFooter>
                  </form>
                )}
              </DialogContent>
            </DialogTrigger>
          </section>
        </div>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-6">
          {ACTIONS.map((a) => (
            <AriaButton key={a.id} onPress={() => setLog(\`\${a.label}…\`)} className="group flex flex-col items-start gap-3 rounded-xl border bg-card p-4 text-left outline-none transition-[border-color,box-shadow] data-[hovered]:border-foreground/20 data-[hovered]:shadow-sm data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-data-[hovered]:scale-105 [&_svg]:size-4">{a.icon}</span>
              <span className="flex w-full items-center justify-between gap-2 text-sm font-medium">{a.label}<Kbd size="sm">{a.shortcut}</Kbd></span>
            </AriaButton>
          ))}
        </section>
      </div>

      <Palette isOpen={open} onOpenChange={setOpen} onRun={setLog} />
    </div>
  )
}
`;export{e as default};