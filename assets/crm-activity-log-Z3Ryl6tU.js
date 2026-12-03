var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CalendarCheck, CheckCircle2, FileSignature, Mail, MessageSquare, Phone, Trophy, UserPlus } from "@/components/ui/icons"
import { ActivityFeed, type Activity } from "@/components/ui/activity-feed"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { SearchField } from "@/components/ui/search-field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { BarList } from "@/components/ui/bar-list"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Activity log: team feed grouped by day",
  description: "A team-wide activity stream grouped by day, with event-type chips, teammate filters, search and a leaderboard of activity this week.",
  category: "CRM",
  tags: ["crm", "activity", "feed", "log", "timeline", "team", "audit"],
  agent: "Use as /activity. Replace EVENTS (newest first) with your audit or engagement events. Type, person and search filters run locally over the same list.",
  height: 860,
} satisfies Meta

type Kind = "email" | "call" | "meeting" | "deal" | "task" | "note" | "contact"

interface Event {
  id: string
  kind: Kind
  actor: string
  action: React.ReactNode
  text: string
  hoursAgo: number
  comment?: string
}

const TEAM = ["Maya Chen", "Diego Alvarez", "Priya Raman", "Tom Becker"]

const KINDS: { id: Kind; label: string; icon: React.ReactNode }[] = [
  { id: "email", label: "Emails", icon: <Mail /> },
  { id: "call", label: "Calls", icon: <Phone /> },
  { id: "meeting", label: "Meetings", icon: <CalendarCheck /> },
  { id: "deal", label: "Deals", icon: <Trophy /> },
  { id: "task", label: "Tasks", icon: <CheckCircle2 /> },
  { id: "note", label: "Notes", icon: <MessageSquare /> },
]

const ICON: Record<Kind, React.ReactNode> = {
  email: <Mail />, call: <Phone />, meeting: <CalendarCheck />, deal: <Trophy />, task: <CheckCircle2 />, note: <MessageSquare />, contact: <UserPlus />,
}

const b = (s: string) => <b className="font-medium text-foreground">{s}</b>

const EVENTS: Event[] = [
  { id: "e1", kind: "deal", actor: "Maya Chen", action: <>moved {b("Riverside expansion")} to Proposal sent</>, text: "Riverside expansion proposal", hoursAgo: 0.4 },
  { id: "e2", kind: "email", actor: "Diego Alvarez", action: <>emailed {b("Ethan Brooks")} at Halcyon Coworking</>, text: "Ethan Brooks Halcyon", hoursAgo: 1.2 },
  { id: "e3", kind: "note", actor: "Priya Raman", action: <>commented on {b("Cedar & Stone Builders")}</>, text: "Cedar Stone", hoursAgo: 2.5, comment: "Tyler confirmed the three spec homes finish Dec 12, 16 and 19. Book rough cleans for the day after each." },
  { id: "e4", kind: "call", actor: "Tom Becker", action: <>logged a 12 min call with {b("Jordan Pike")}</>, text: "Jordan Pike call", hoursAgo: 3.1 },
  { id: "e5", kind: "task", actor: "Maya Chen", action: <>completed {b("Send COI to Bell & Rowe Law")}</>, text: "COI Bell Rowe", hoursAgo: 4 },
  { id: "e6", kind: "contact", actor: "Diego Alvarez", action: <>added {b("Rachel Kim")} from the website form</>, text: "Rachel Kim", hoursAgo: 5.5 },
  { id: "e7", kind: "deal", actor: "Diego Alvarez", action: <>won {b("Dental office weekly")} · $11,400</>, text: "Dental office won", hoursAgo: 26 },
  { id: "e8", kind: "meeting", actor: "Priya Raman", action: <>held a site visit at {b("Orbit Fitness")}</>, text: "Orbit Fitness site visit", hoursAgo: 28 },
  { id: "e9", kind: "email", actor: "Maya Chen", action: <>sent {b("Q1 2027 renewal proposal")} to Harriet Okafor</>, text: "renewal proposal Harriet", hoursAgo: 30 },
  { id: "e10", kind: "note", actor: "Tom Becker", action: <>commented on {b("Oakridge Apartments")}</>, text: "Oakridge", hoursAgo: 31, comment: "Units 4B and 7A need carpet extraction added to the move-out. Amara approved the extra $180." },
  { id: "e11", kind: "call", actor: "Maya Chen", action: <>logged an 18 min call with {b("Harriet Okafor")}</>, text: "Harriet call", hoursAgo: 52 },
  { id: "e12", kind: "task", actor: "Priya Raman", action: <>completed {b("Follow up with Lucas Moreau")}</>, text: "Lucas Moreau follow up", hoursAgo: 54 },
  { id: "e13", kind: "meeting", actor: "Diego Alvarez", action: <>booked a walkthrough with {b("Halcyon Coworking")}</>, text: "Halcyon walkthrough", hoursAgo: 75 },
]

export default function CrmActivityLog() {
  const [kinds, setKinds] = React.useState<Set<string>>(new Set())
  const [people, setPeople] = React.useState<Set<string>>(new Set(TEAM))
  const [query, setQuery] = React.useState("")
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => setNow(new Date()), [])

  const filtered = EVENTS.filter(
    (e) => (kinds.size === 0 || kinds.has(e.kind)) && people.has(e.actor) && (!query || e.text.toLowerCase().includes(query.toLowerCase())),
  )

  const items: Activity[] = now
    ? filtered.map((e) => ({
        id: e.id,
        actor: { name: e.actor },
        action: e.action,
        timestamp: new Date(now.getTime() - e.hoursAgo * 3600000),
        type: e.comment ? "comment" : "event",
        comment: e.comment,
        icon: ICON[e.kind],
      }))
    : []

  const leaderboard = TEAM.map((t) => ({ name: t, value: EVENTS.filter((e) => e.actor === t).length * 7 + t.length, icon: <Avatar name={t} size="xs" /> }))

  return (
    <div className="min-h-[860px] bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Team activity</h1>
              <p className="mt-1 text-sm text-muted-foreground">Everything your team did across contacts, deals and jobs.</p>
            </div>
            <SearchField aria-label="Search activity" placeholder="Search activity…" size="sm" value={query} onChange={setQuery} className="w-full sm:w-60" />
          </div>

          <div className="-mx-4 mt-5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
            <ToggleGroup
              aria-label="Event types"
              selectionMode="multiple"
              selectedKeys={kinds}
              onSelectionChange={(k) => setKinds(new Set([...k].map(String)))}
              variant="ghost"
              className="w-max gap-1"
            >
              {KINDS.map((k) => (
                <ToggleGroupItem key={k.id} id={k.id} className="gap-1.5 rounded-full border px-3 data-[selected]:border-primary/30">
                  {k.icon}
                  {k.label}
                  <span className="text-xs tabular-nums text-muted-foreground">{EVENTS.filter((e) => e.kind === k.id).length}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="mt-6 min-h-80">
            {items.length ? (
              <ActivityFeed items={items} now={now ?? undefined} />
            ) : (
              <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{now ? "No activity matches these filters." : null}</div>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-6">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="text-sm font-semibold">Teammates</h2>
            <ul className="mt-3 flex flex-col gap-2.5">
              {TEAM.map((t) => (
                <li key={t} className="flex items-center justify-between gap-2">
                  <Checkbox
                    isSelected={people.has(t)}
                    onChange={(v) => setPeople((p) => { const n = new Set(p); if (v) n.add(t); else n.delete(t); return n })}
                  >
                    <span className="inline-flex items-center gap-2"><Avatar name={t} size="xs" />{t}</span>
                  </Checkbox>
                  <span className="text-xs tabular-nums text-muted-foreground">{EVENTS.filter((e) => e.actor === t).length}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">This week</h2>
              <Badge variant="success" size="sm">+18% vs last</Badge>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[{ l: "Calls", v: 42 }, { l: "Emails", v: 186 }, { l: "Meetings", v: 11 }].map((s) => (
                <div key={s.l} className="rounded-lg bg-muted/50 py-2">
                  <div className="text-lg font-semibold tabular-nums">{s.v}</div>
                  <div className="text-[11px] text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </div>
            <BarList className="mt-4" data={leaderboard} nameLabel="Most active" valueLabel="Actions" aria-label="Most active teammates" />
          </section>

          <section className={cn("rounded-xl border bg-card p-4")}>
            <h2 className="flex items-center gap-2 text-sm font-semibold"><FileSignature className="size-4 text-muted-foreground" /> Contracts out for signature</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li className="flex justify-between"><span className="truncate">Halcyon Coworking MSA</span><span className="text-muted-foreground">2d</span></li>
              <li className="flex justify-between"><span className="truncate">Brightline 2027 renewal</span><span className="text-muted-foreground">5h</span></li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};