var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { SortAsc as ArrowDownAZ, Calendar, Heart, LayoutGrid, Mail, MapPin, MessageSquare, MoreHorizontal, Phone, Plus, Rows3 } from "@/components/ui/icons"
import { ToggleButton } from "react-aria-components"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Tabs, TabList, Tab } from "@/components/ui/tabs"
import { MenuTrigger, MenuPopover, Menu, MenuItem } from "@/components/ui/menu"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Form } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Contacts: card grid with quick actions",
  description: "People as rich cards with avatar, role, company, relationship strength, tags and one-click call, email and message actions, plus favourites, search, group tabs and sort.",
  category: "CRM",
  tags: ["crm", "contacts", "cards", "people", "directory", "grid", "favorites"],
  agent: "Use as a visual alternative to the contacts table (Folk-style). Replace PEOPLE. Tabs, search, sort, favourite and grid/list toggles are local; wire quick actions to your dialer and mail.",
  height: 900,
} satisfies Meta

type Group = "clients" | "partners" | "vendors"

interface Person {
  id: string
  name: string
  role: string
  company: string
  city: string
  group: Group
  strength: 1 | 2 | 3 | 4
  lastTouch: string
  tags: string[]
  favorite?: boolean
  accent: string
}

const PEOPLE: Person[] = [
  { id: "p1", name: "Harriet Okafor", role: "Facilities Manager", company: "Brightline Property", city: "Austin", group: "clients", strength: 4, lastTouch: "Today", tags: ["Commercial", "6 sites"], favorite: true, accent: "from-chart-1/30" },
  { id: "p2", name: "Ethan Brooks", role: "COO", company: "Halcyon Coworking", city: "Austin", group: "clients", strength: 3, lastTouch: "2h ago", tags: ["Negotiation"], accent: "from-chart-2/30" },
  { id: "p3", name: "Oliver Grant", role: "Realtor", company: "Grant & Hale Realty", city: "Round Rock", group: "partners", strength: 4, lastTouch: "Yesterday", tags: ["Referrals", "Move-out"], favorite: true, accent: "from-chart-3/30" },
  { id: "p4", name: "Tyler Nguyen", role: "Project Manager", company: "Cedar & Stone Builders", city: "Dripping Springs", group: "partners", strength: 2, lastTouch: "3d ago", tags: ["Post-construction"], accent: "from-chart-4/30" },
  { id: "p5", name: "Sofia Marchetti", role: "Homeowner", company: "Hyde Park", city: "Austin", group: "clients", strength: 4, lastTouch: "4d ago", tags: ["Bi-weekly"], accent: "from-chart-5/30" },
  { id: "p6", name: "Wendy Alvarado", role: "Account Rep", company: "Lonestar Janitorial Supply", city: "Pflugerville", group: "vendors", strength: 3, lastTouch: "1w ago", tags: ["Supplies"], accent: "from-chart-2/30" },
  { id: "p7", name: "Jordan Pike", role: "Practice Owner", company: "Pike Dental Studio", city: "Austin", group: "clients", strength: 1, lastTouch: "5h ago", tags: ["Lead", "Medical"], accent: "from-chart-1/30" },
  { id: "p8", name: "Amara Nwosu", role: "Property Manager", company: "Oakridge Apartments", city: "Austin", group: "clients", strength: 3, lastTouch: "2d ago", tags: ["Move-out", "Net 30"], accent: "from-chart-3/30" },
  { id: "p9", name: "Raj Malhotra", role: "Owner", company: "FleetWash Vans", city: "Austin", group: "vendors", strength: 2, lastTouch: "3w ago", tags: ["Vehicles"], accent: "from-chart-4/30" },
]

const STRENGTH = ["", "Cold", "Warm", "Strong", "Very strong"]

function StrengthBars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-end gap-0.5" role="img" aria-label={\`Relationship: \${STRENGTH[value]}\`}>
      {[1, 2, 3, 4].map((n) => (
        <span key={n} className={cn("w-1 rounded-full", n <= value ? (value >= 3 ? "bg-success" : value === 2 ? "bg-warning" : "bg-destructive") : "bg-muted")} style={{ height: 4 + n * 3 }} />
      ))}
    </span>
  )
}

export default function CrmContactCardGrid() {
  const [people, setPeople] = React.useState(PEOPLE)
  const [group, setGroup] = React.useState<"all" | Group | "favorites">("all")
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState("strength")
  const [layout, setLayout] = React.useState("grid")
  const [flash, setFlash] = React.useState<string | null>(null)

  const shown = people
    .filter((p) => (group === "all" ? true : group === "favorites" ? p.favorite : p.group === group))
    .filter((p) => \`\${p.name} \${p.company} \${p.role}\`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.strength - a.strength))

  const act = (label: string) => { setFlash(label); window.setTimeout(() => setFlash(null), 1600) }
  const [newGroup, setNewGroup] = React.useState<Group>("clients")
  const update = (id: string, patch: Partial<Person>) => setPeople((all) => all.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  return (
    <div className="min-h-[900px] bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">People</h1>
            <p className="mt-1 text-sm text-muted-foreground">Clients, referral partners and suppliers you work with.</p>
          </div>
          <Dialog onOpenChange={(o) => { if (o) setNewGroup("clients") }}>
            <Button size="sm"><Plus /> Add person</Button>
            <DialogContent size="sm">
              {({ close }) => (
                <Form
                  className="gap-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const f = new FormData(e.currentTarget)
                    const name = String(f.get("name")).trim()
                    const person: Person = { id: \`p\${Date.now()}\`, name, role: String(f.get("role")).trim() || "Contact", company: String(f.get("company")).trim() || "—", city: String(f.get("city")).trim() || "Austin", group: newGroup, strength: 1, lastTouch: "Just now", tags: ["New"], accent: "from-chart-1/30" }
                    setPeople((all) => [person, ...all])
                    setGroup("all")
                    setQuery("")
                    act(\`Added \${name}\`)
                    close()
                  }}
                >
                  <DialogHeader>
                    <DialogTitle>Add person</DialogTitle>
                    <DialogDescription>Add a client, partner or supplier.</DialogDescription>
                  </DialogHeader>
                  <TextField name="name" label="Full name" placeholder="Priya Raman" isRequired autoFocus />
                  <div className="grid grid-cols-2 gap-3">
                    <TextField name="role" label="Role" placeholder="Office Manager" />
                    <TextField name="company" label="Company" placeholder="Riverside Dental" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <TextField name="city" label="City" placeholder="Austin" />
                    <Select label="Group" selectedKey={newGroup} onSelectionChange={(k) => setNewGroup(k as Group)}>
                      <SelectItem id="clients">Client</SelectItem>
                      <SelectItem id="partners">Partner</SelectItem>
                      <SelectItem id="vendors">Vendor</SelectItem>
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onPress={close}>Cancel</Button>
                    <Button type="submit">Add person</Button>
                  </DialogFooter>
                </Form>
              )}
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
          <Tabs selectedKey={group} onSelectionChange={(k) => setGroup(k as typeof group)} className="min-w-0">
            <TabList aria-label="Group">
              <Tab id="all" count={people.length}>All</Tab>
              <Tab id="favorites" icon={<Heart />}>Favourites</Tab>
              <Tab id="clients">Clients</Tab>
              <Tab id="partners">Partners</Tab>
              <Tab id="vendors">Vendors</Tab>
            </TabList>
          </Tabs>
          <div className="flex flex-1 items-center gap-2 md:justify-end">
            <SearchField aria-label="Search people" placeholder="Search people" size="sm" value={query} onChange={setQuery} className="min-w-0 flex-1 md:max-w-56" />
            <Select aria-label="Sort" selectedKey={sort} onSelectionChange={(k) => setSort(String(k))} className="w-40 shrink-0 [&_button]:h-8 [&_button]:min-w-0">
              <SelectItem id="strength">Strongest first</SelectItem>
              <SelectItem id="name">Name A–Z</SelectItem>
            </Select>
            <SegmentedControl aria-label="Layout" size="sm" value={layout} onChange={setLayout} className="hidden sm:inline-flex">
              <SegmentedControlItem value="grid" icon={<LayoutGrid />} aria-label="Grid" />
              <SegmentedControlItem value="list" icon={<Rows3 />} aria-label="List" />
            </SegmentedControl>
          </div>
        </div>

        <div aria-live="polite" className="h-8 pt-2 text-sm text-muted-foreground">{flash ? <span className="animate-fade-in">{flash}</span> : \`\${shown.length} people\`}</div>

        <ul className={cn("grid gap-4", layout === "grid" ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
          {shown.map((p) => (
            <li key={p.id} className={cn("group relative overflow-hidden rounded-2xl border bg-card shadow-xs transition-[box-shadow,border-color] hover:border-foreground/15 hover:shadow-md", layout === "list" && "flex items-center")}>
              {layout === "grid" ? <div aria-hidden className={cn("h-16 bg-gradient-to-br to-transparent", p.accent)} /> : null}
              <div className={cn("flex flex-col gap-4 p-5", layout === "grid" ? "-mt-12" : "flex-1 sm:flex-row sm:items-center")}>
                <div className="flex items-start gap-3">
                  <Avatar name={p.name} size={layout === "grid" ? "xl" : "md"} className={cn(layout === "grid" && "[&>span]:ring-4 [&>span]:ring-card")} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate font-semibold tracking-tight">{p.name}</h2>
                    <StrengthBars value={p.strength} />
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{p.role} · {p.company}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3" />{p.city}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="size-3" />{p.lastTouch}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => <Badge key={t} variant="outline" size="sm">{t}</Badge>)}
                  </div>
                </div>
                <div className={cn("flex items-center gap-1.5", layout === "grid" && "border-t pt-4")}>
                  <Button variant="outline" size="sm" className="flex-1" onPress={() => act(\`Calling \${p.name}…\`)}><Phone /> Call</Button>
                  <Button variant="outline" size="sm" className="flex-1" onPress={() => act(\`New email to \${p.name}\`)}><Mail /> Email</Button>
                  <Button variant="outline" size="icon-sm" aria-label={\`Message \${p.name}\`} onPress={() => act(\`Texting \${p.name}\`)}><MessageSquare /></Button>
                </div>
              </div>
              <div className="absolute right-3 top-3 flex items-center gap-0.5">
                <ToggleButton
                  aria-label={p.favorite ? \`Unfavourite \${p.name}\` : \`Favourite \${p.name}\`}
                  isSelected={!!p.favorite}
                  onChange={(v) => setPeople((all) => all.map((x) => (x.id === p.id ? { ...x, favorite: v } : x)))}
                  className="flex size-8 items-center justify-center rounded-full bg-background/80 text-muted-foreground outline-none backdrop-blur transition-colors data-[hovered]:text-foreground data-[selected]:text-destructive data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <Heart className={cn("size-4 transition-transform", p.favorite && "scale-110 fill-current")} />
                </ToggleButton>
                <MenuTrigger>
                  <Button variant="ghost" size="icon-sm" className="rounded-full bg-background/80 backdrop-blur" aria-label={\`More for \${p.name}\`}><MoreHorizontal /></Button>
                  <MenuPopover placement="bottom end">
                    <Menu>
                      <MenuItem onAction={() => act(\`Opening \${p.name}…\`)}>Open record</MenuItem>
                      <MenuItem onAction={() => { if (!p.tags.includes("Holiday promo")) update(p.id, { tags: [...p.tags, "Holiday promo"] }); act(\`\${p.name} added to Holiday promo\`) }}>Add to segment</MenuItem>
                      <MenuItem onAction={() => { update(p.id, { lastTouch: "Just now" }); act(\`Activity logged for \${p.name}\`) }}>Log activity</MenuItem>
                    </Menu>
                  </MenuPopover>
                </MenuTrigger>
              </div>
            </li>
          ))}
        </ul>
        {!shown.length ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground"><ArrowDownAZ className="size-5" />Nobody here yet.</div>
        ) : null}
      </div>
    </div>
  )
}
`;export{e as default};