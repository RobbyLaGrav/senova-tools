var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink } from "react-aria-components"
import { ArrowUpRight, MapPin, Plus } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Team: filterable grid",
  description: "Team page grid with department filters, initials avatars, location and social links on every card, and a hiring card that closes the grid.",
  category: "Content",
  tags: ["team", "about", "people", "staff", "grid", "filter", "company"],
  agent: "Use on an About or Team page. Replace TEAM (name, role, team, city, links) and DEPARTMENTS. Filtering is client-side; the last card links to careers.",
  height: 980,
} satisfies Meta

type Dept = "Engineering" | "Design" | "Product" | "Operations"
interface Person { name: string; role: string; dept: Dept; city: string; since: string }

const DEPARTMENTS: ("All" | Dept)[] = ["All", "Engineering", "Design", "Product", "Operations"]

const TEAM: Person[] = [
  { name: "Ines Albrecht", role: "Co-founder, CEO", dept: "Operations", city: "Berlin", since: "2021" },
  { name: "Tomás Reyes", role: "Co-founder, CTO", dept: "Engineering", city: "Lisbon", since: "2021" },
  { name: "Hana Kobayashi", role: "Head of Design", dept: "Design", city: "Tokyo", since: "2022" },
  { name: "Owen Bennett", role: "Staff Engineer, Sync", dept: "Engineering", city: "London", since: "2022" },
  { name: "Amara Okafor", role: "Product Lead", dept: "Product", city: "Lagos", since: "2022" },
  { name: "Felix Novak", role: "Brand Designer", dept: "Design", city: "Prague", since: "2023" },
  { name: "Priya Raman", role: "Engineer, Editor", dept: "Engineering", city: "Bengaluru", since: "2023" },
  { name: "Leah Fischer", role: "People & Culture", dept: "Operations", city: "Zürich", since: "2023" },
  { name: "Mateo Silva", role: "Product Designer", dept: "Design", city: "São Paulo", since: "2024" },
  { name: "Noor Haddad", role: "Product Manager, AI", dept: "Product", city: "Amman", since: "2024" },
  { name: "Kenji Moreau", role: "Infrastructure Engineer", dept: "Engineering", city: "Montréal", since: "2025" },
]

const deptTone: Record<Dept, string> = {
  Engineering: "bg-chart-1",
  Design: "bg-chart-2",
  Product: "bg-chart-3",
  Operations: "bg-chart-4",
}

function Social({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <AriaLink
      href="#"
      aria-label={label}
      className="grid size-7 place-items-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-3.5"
    >
      {children}
    </AriaLink>
  )
}

export default function ContentTeamGrid() {
  const [dept, setDept] = React.useState<(typeof DEPARTMENTS)[number]>("All")
  const [refresh, setRefresh] = React.useState(0)
  const people = TEAM.filter((p) => dept === "All" || p.dept === dept)

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-8">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-primary">The team</p>
            <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Eleven people, nine time zones, one very long Figma file.</h2>
            <p className="mt-4 text-pretty text-lg text-muted-foreground">Halcyon is built by a small, fully remote team that ships every Tuesday and writes everything down.</p>
          </div>
          <div role="group" aria-label="Filter by department" className="flex flex-wrap gap-1.5">
            {DEPARTMENTS.map((d) => {
              const count = d === "All" ? TEAM.length : TEAM.filter((p) => p.dept === d).length
              return (
                <AriaButton
                  key={d}
                  onPress={() => { setDept(d); setRefresh((n) => n + 1) }}
                  aria-pressed={dept === d}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                    dept === d ? "border-foreground bg-foreground text-background" : "text-muted-foreground data-[hovered]:border-foreground/30 data-[hovered]:text-foreground",
                  )}
                >
                  {d}
                  <span className={cn("text-xs tabular-nums", dept === d ? "text-background/60" : "text-muted-foreground/70")}>{count}</span>
                </AriaButton>
              )
            })}
          </div>
        </div>

        <ul key={refresh} className={cn("mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4", refresh > 0 && "animate-fade-in")}>
          {people.map((p) => (
            <li key={p.name} className="group relative flex animate-fade-in flex-col rounded-2xl border bg-card p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between">
                <Avatar name={p.name} size="xl" className="[&>span:first-child]:ring-4 [&>span:first-child]:ring-background" />
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">since {p.since}</span>
              </div>
              <h3 className="mt-5 font-semibold tracking-tight">{p.name}</h3>
              <p className="text-sm text-muted-foreground">{p.role}</p>
              <div className="mt-5 flex items-center justify-between border-t pt-4">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn("size-1.5 rounded-full", deptTone[p.dept])} />
                  {p.dept}
                  <span className="text-border">·</span>
                  <MapPin className="size-3" />
                  {p.city}
                </span>
                <span className="flex opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                  <Social label={\`\${p.name} on X\`}><XIcon /></Social>
                  <Social label={\`\${p.name} on LinkedIn\`}><LinkedInIcon /></Social>
                  {p.dept === "Engineering" ? <Social label={\`\${p.name} on GitHub\`}><GitHubIcon /></Social> : null}
                </span>
              </div>
            </li>
          ))}
          <li className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-dashed p-5">
            <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-gradient-to-br from-brand-from/20 to-brand-to/20 blur-2xl" />
            <span className="relative grid size-16 place-items-center rounded-full border-2 border-dashed border-muted-foreground/30 text-muted-foreground">
              <Plus className="size-6" />
            </span>
            <div className="relative mt-5">
              <h3 className="font-semibold tracking-tight">This could be you</h3>
              <p className="mt-1 text-sm text-muted-foreground">We're hiring across engineering and design.</p>
              <AriaLink href="#" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                See 4 open roles <ArrowUpRight className="size-3.5" />
              </AriaLink>
            </div>
          </li>
        </ul>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};