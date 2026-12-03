var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Form, Link as AriaLink } from "react-aria-components"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { ArrowRight, Briefcase as BriefcaseBusiness, Globe2, HeartPulse, Laptop, Plane, Sprout, Wallet, SearchX } from "@/components/ui/icons"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Careers: open roles with filters",
  description: "Careers section with perks, a searchable and filterable list of open roles grouped by team, and a friendly empty state.",
  category: "Content",
  tags: ["careers", "jobs", "hiring", "open roles", "perks", "benefits", "filter"],
  agent: "Use on a Careers page. Replace ROLES (title, team, location, type, salary) and PERKS. Search matches title and team; the team pills and location select filter client-side.",
  height: 1240,
} satisfies Meta

type Team = "Engineering" | "Design" | "Go-to-market" | "Operations"
interface Role { id: string; title: string; team: Team; location: string; type: "Full-time" | "Contract"; salary: string; isNew?: boolean }

const ROLES: Role[] = [
  { id: "r1", title: "Senior Product Engineer, Realtime", team: "Engineering", location: "Remote (EU)", type: "Full-time", salary: "€95k – €125k", isNew: true },
  { id: "r2", title: "Staff Infrastructure Engineer", team: "Engineering", location: "Remote (Americas)", type: "Full-time", salary: "$190k – $230k" },
  { id: "r3", title: "iOS Engineer", team: "Engineering", location: "Amsterdam", type: "Full-time", salary: "€85k – €110k" },
  { id: "r4", title: "Product Designer, Growth", team: "Design", location: "Remote (EU)", type: "Full-time", salary: "€80k – €100k", isNew: true },
  { id: "r5", title: "Illustrator", team: "Design", location: "Remote (Global)", type: "Contract", salary: "€450 / day" },
  { id: "r6", title: "Account Executive, Mid-market", team: "Go-to-market", location: "New York", type: "Full-time", salary: "$140k OTE $260k" },
  { id: "r7", title: "Developer Advocate", team: "Go-to-market", location: "Remote (Americas)", type: "Full-time", salary: "$150k – $175k" },
  { id: "r8", title: "People Operations Lead", team: "Operations", location: "Amsterdam", type: "Full-time", salary: "€75k – €90k" },
]
const TEAMS: ("All" | Team)[] = ["All", "Engineering", "Design", "Go-to-market", "Operations"]
const LOCATIONS = ["Anywhere", "Remote", "Amsterdam", "New York"]

const PERKS = [
  { icon: Wallet, title: "Top-of-market pay", body: "Salaries at the 75th percentile, plus meaningful equity." },
  { icon: Globe2, title: "Work from anywhere", body: "Remote-first across 14 countries with a €1,500 home-office budget." },
  { icon: HeartPulse, title: "Health, fully covered", body: "Medical, dental and mental-health cover for you and dependants." },
  { icon: Plane, title: "Two offsites a year", body: "Last ones: Lisbon in spring, the Dolomites in autumn." },
  { icon: Sprout, title: "€2,000 learning budget", body: "Books, courses, conferences. No approval form needed." },
  { icon: Laptop, title: "Your setup, your choice", body: "New MacBook Pro or Linux machine and any peripherals you need." },
]

export default function ContentCareers() {
  const [query, setQuery] = React.useState("")
  const [team, setTeam] = React.useState<(typeof TEAMS)[number]>("All")
  const [location, setLocation] = React.useState("Anywhere")

  const q = query.trim().toLowerCase()
  const filtered = ROLES.filter(
    (r) =>
      (team === "All" || r.team === team) &&
      (location === "Anywhere" || r.location.startsWith(location)) &&
      (!q || r.title.toLowerCase().includes(q) || r.team.toLowerCase().includes(q)),
  )
  const groups = TEAMS.filter((t): t is Team => t !== "All").map((t) => ({ team: t, roles: filtered.filter((r) => r.team === t) })).filter((g) => g.roles.length)
  const [refresh, setRefresh] = React.useState(0)
  const [applied, setApplied] = React.useState(false)
  const reset = () => { setQuery(""); setTeam("All"); setLocation("Anywhere") }

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-success opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-success" /></span>
            {ROLES.length} open roles
          </span>
          <h2 className="mx-auto mt-5 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Do the best work of your career at Orbit.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground">We're a team of 60 building the logistics platform behind 4,000 freight companies. Small teams, real ownership, no busywork.</p>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {PERKS.map((p) => (
            <li key={p.title} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border bg-card shadow-xs"><p.icon className="size-5 text-primary" /></span>
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-20 rounded-3xl border bg-muted/30 p-4 sm:p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchField aria-label="Search roles" placeholder="Search roles" value={query} onChange={setQuery} className="lg:w-72" />
            <div role="group" aria-label="Team" className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
              {TEAMS.map((t) => (
                <AriaButton
                  key={t}
                  onPress={() => { setTeam(t); setRefresh((n) => n + 1) }}
                  aria-pressed={team === t}
                  className={cn("h-8 shrink-0 rounded-lg px-3 text-sm font-medium outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", team === t ? "bg-background text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground data-[hovered]:text-foreground")}
                >
                  {t}
                </AriaButton>
              ))}
            </div>
            <Select aria-label="Location" selectedKey={location} onSelectionChange={(k) => setLocation(String(k))} className="lg:w-44">
              {LOCATIONS.map((l) => <SelectItem key={l} id={l}>{l}</SelectItem>)}
            </Select>
          </div>

          <div key={refresh} className={cn("mt-6 space-y-6", refresh > 0 && "animate-fade-in")}>
            {groups.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
                <SearchX className="size-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No roles match those filters</p>
                <p className="mt-1 text-sm text-muted-foreground">Try another team or location, or send us an open application.</p>
                <Button variant="outline" size="sm" className="mt-5" onPress={reset}>Clear filters</Button>
              </div>
            ) : (
              groups.map((g) => (
                <div key={g.team}>
                  <h3 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold">
                    {g.team}
                    <span className="rounded-full bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground">{g.roles.length}</span>
                  </h3>
                  <ul className="divide-y overflow-hidden rounded-2xl border bg-background">
                    {g.roles.map((r) => (
                      <li key={r.id}>
                        <AriaLink href="#" onPress={() => toast(\`Opening \${r.title}\`, { description: \`\${r.location} · \${r.salary}\` })} className="group flex flex-col gap-2 px-5 py-4 outline-none transition-colors data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted lg:flex-row lg:items-center lg:gap-6">
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                              <span className="min-w-0 break-words">{r.title}</span>
                              {r.isNew ? <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">New</span> : null}
                            </p>
                            <p className="mt-0.5 text-sm text-muted-foreground lg:hidden">{r.location} · {r.type}</p>
                          </div>
                          <span className="hidden w-40 text-sm text-muted-foreground lg:block">{r.location}</span>
                          <span className="hidden w-24 text-sm text-muted-foreground lg:block">{r.type}</span>
                          <span className="text-sm font-medium tabular-nums lg:w-36 lg:text-right">{r.salary}</span>
                          <ArrowRight className="hidden size-4 text-muted-foreground transition-transform group-data-[hovered]:translate-x-0.5 group-data-[hovered]:text-foreground lg:block" />
                        </AriaLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border p-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <span className="grid size-10 place-items-center rounded-full bg-muted"><BriefcaseBusiness className="size-5 text-muted-foreground" /></span>
            <div>
              <p className="font-medium">Don't see your role?</p>
              <p className="text-sm text-muted-foreground">We read every open application, usually within a week.</p>
            </div>
          </div>
          <Dialog>
            <Button variant="outline" isDisabled={applied}>{applied ? "Application sent" : "Send an open application"}</Button>
            <DialogContent aria-label="Open application">
              {({ close }) => (
                <Form onSubmit={(e) => { e.preventDefault(); setApplied(true); close(); toast.success("Application sent", { description: "We'll reply within a week." }) }}>
                  <DialogHeader><DialogTitle>Send an open application</DialogTitle></DialogHeader>
                  <DialogBody className="grid gap-4">
                    <TextField label="Name" name="name" isRequired autoFocus />
                    <TextField label="Email" name="email" type="email" isRequired />
                    <TextField label="LinkedIn or portfolio" name="link" type="url" placeholder="https://" />
                    <TextField label="What would you like to work on?" name="note" multiline rows={3} />
                  </DialogBody>
                  <DialogFooter><Button variant="outline" onPress={close}>Cancel</Button><Button type="submit">Send application</Button></DialogFooter>
                </Form>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};