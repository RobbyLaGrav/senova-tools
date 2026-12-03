var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarCheck, ChevronLeft, Clock, Droplet, Flame, Leaf, MessageCircle, Star, Wrench, Zap } from "@/components/ui/icons"
import { MobileSearch, type MobileSearchFilter, type MobileSearchItem } from "@/components/ui/mobile-search"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mobile Search",
  description: "A phone search screen: the field makes room for Cancel when focused, scope chips with live counts, recent searches you can remove one by one or clear with undo, results grouped by scope with matches highlighted, an empty state with suggestions and a quick-filter row above the bottom edge. Arrow keys move through results, Enter opens, Esc cancels.",
  category: "Mobile",
  tags: ["mobile", "search", "search screen", "recent searches", "scopes", "filters", "highlight", "results", "empty state", "keyboard", "phone"],
  agent: "Use as a full search screen in a phone app (a Search tab or a pushed screen). Props: \`items\` ({ id, scope, title, subtitle, meta, leading, keywords }), \`scopes\` ({ id, label }; 'All' is added), \`filters\` ({ id, label, icon, test(item) } in the accessory row), \`recent\`/\`onRecentChange\` (or \`defaultRecent\`), \`suggestions\`, \`onOpen(item, query)\`, \`onCancel\`. \`searchItems\` and \`Highlight\` are exported for your own lists. For a desktop search box with a dropdown use Autocomplete; for a command launcher use Command.",
} satisfies Meta

type Kind = "bookings" | "messages" | "people"
type Entry = MobileSearchItem & { scope: Kind; flags: string[]; detail: string }

const tile = (Icon: typeof Wrench, tone: string) => (
  <span className={cn("flex size-9 items-center justify-center rounded-xl", tone)}>
    <Icon aria-hidden className="size-4" />
  </span>
)

const ITEMS: Entry[] = [
  { id: "b1", scope: "bookings", title: "Deep clean, 2 bed", subtitle: "Maya Okafor · Thu, Dec 4, 2:00 PM", meta: "$186", leading: tile(CalendarCheck, "bg-primary/10 text-primary"), keywords: ["cleaning", "418 Alder St"], flags: ["upcoming", "week"], detail: "Upcoming. Maya arrives between 2:00 and 2:15 PM. Bring-your-own supplies is off." },
  { id: "b2", scope: "bookings", title: "Kitchen tap leak", subtitle: "Diego Ramos · Mon, Dec 8, 9:00 AM", meta: "$95", leading: tile(Droplet, "bg-info/12 text-info"), keywords: ["plumbing", "plumber", "faucet", "sink"], flags: ["upcoming"], detail: "Upcoming. Diego will replace the cartridge; parts are included in the quote." },
  { id: "b3", scope: "bookings", title: "Furnace tune-up", subtitle: "Harbor Heating · Nov 21", meta: "Paid", leading: tile(Flame, "bg-warning/15 text-warning-foreground dark:text-warning"), keywords: ["hvac", "heating", "filter"], flags: ["paid"], detail: "Completed Nov 21. Filter replaced; next service due in May." },
  { id: "b4", scope: "bookings", title: "Outlet and switch repair", subtitle: "Volt Electric · Nov 12", meta: "Paid", leading: tile(Zap, "bg-chart-4/15 text-chart-4"), keywords: ["electrician", "electrical", "gfci"], flags: ["paid"], detail: "Completed Nov 12. Two GFCI outlets replaced in the bathroom." },
  { id: "b5", scope: "bookings", title: "Gutter cleaning", subtitle: "Greenleaf Home Care · Sat, Dec 6", meta: "$140", leading: tile(Leaf, "bg-success/12 text-success"), keywords: ["leaves", "roof", "downspout"], flags: ["upcoming", "week"], detail: "Upcoming. Weather check the morning of; you'll get a message if it moves." },
  { id: "m1", scope: "messages", title: "Maya Okafor", subtitle: "Is it OK if I start in the kitchen? I'll bring the oven cleaner.", meta: "9:12", leading: <Avatar name="Maya Okafor" size="md" />, keywords: ["cleaning"], flags: ["unread", "week"], detail: "“Is it OK if I start in the kitchen? I'll bring the oven cleaner.” Reply from the booking." },
  { id: "m2", scope: "messages", title: "Diego Ramos", subtitle: "Quote for the kitchen tap: $95 including the new cartridge.", meta: "Tue", leading: <Avatar name="Diego Ramos" size="md" />, keywords: ["plumbing", "leak"], flags: ["unread", "week"], detail: "“Quote for the kitchen tap: $95 including the new cartridge.” Accept or ask a question." },
  { id: "m3", scope: "messages", title: "Harbor Heating", subtitle: "Your furnace filter is a 16x25x1. Photos of the old one attached.", meta: "Nov 21", leading: <Avatar name="Harbor Heating" size="md" />, keywords: ["hvac"], flags: [], detail: "“Your furnace filter is a 16x25x1.” Two photos attached." },
  { id: "m4", scope: "messages", title: "BrightNest support", subtitle: "Your refund of $24.00 for the late arrival is on its way.", meta: "Nov 18", leading: <Avatar name="BrightNest Support" size="md" />, keywords: ["refund", "help"], flags: [], detail: "“Your refund of $24.00 for the late arrival is on its way.” Usually 3 to 5 days." },
  { id: "p1", scope: "people", title: "Maya Okafor", subtitle: "House cleaning · 4.9 (214)", meta: "0.8 mi", leading: <Avatar name="Maya Okafor" size="md" />, keywords: ["cleaner", "deep clean"], flags: ["top"], detail: "House cleaning. 4.9 from 214 jobs. Usually replies in 10 minutes." },
  { id: "p2", scope: "people", title: "Diego Ramos", subtitle: "Plumbing · 4.8 (96)", meta: "1.4 mi", leading: <Avatar name="Diego Ramos" size="md" />, keywords: ["plumber", "leak", "tap"], flags: ["top"], detail: "Plumbing. 4.8 from 96 jobs. Licensed and insured." },
  { id: "p3", scope: "people", title: "Priya Desai", subtitle: "Handyman · 4.6 (58)", meta: "2.1 mi", leading: <Avatar name="Priya Desai" size="md" />, keywords: ["shelves", "tv mount", "assembly"], flags: [], detail: "Handyman. 4.6 from 58 jobs. Furniture, shelves and TV mounts." },
  { id: "p4", scope: "people", title: "Sam Whitfield", subtitle: "Electrician · 4.9 (131)", meta: "3.0 mi", leading: <Avatar name="Sam Whitfield" size="md" />, keywords: ["volt electric", "outlet", "lighting"], flags: ["top"], detail: "Electrician at Volt Electric. 4.9 from 131 jobs." },
]

const SCOPES = [
  { id: "bookings", label: "Bookings" },
  { id: "messages", label: "Messages" },
  { id: "people", label: "People" },
]

const FILTERS: MobileSearchFilter<Entry>[] = [
  { id: "upcoming", label: "Upcoming", icon: CalendarCheck, test: (i) => i.flags.includes("upcoming") },
  { id: "week", label: "This week", icon: Clock, test: (i) => i.flags.includes("week") },
  { id: "unread", label: "Unread", icon: MessageCircle, test: (i) => i.flags.includes("unread") },
  { id: "top", label: "Top rated", icon: Star, test: (i) => i.flags.includes("top") },
]

const SCOPE_NAME: Record<Kind, string> = { bookings: "Booking", messages: "Message", people: "Pro" }

export default function Example() {
  const [recent, setRecent] = React.useState(["gutter", "Maya", "refund"])
  const [opened, setOpened] = React.useState<{ item: Entry; query: string } | null>(null)
  const [log, setLog] = React.useState<string[]>([])

  return (
    <div className="flex w-full flex-col items-center gap-8 @[680px]:flex-row @[680px]:items-center @[680px]:justify-center @[680px]:gap-12">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative size-full overflow-hidden bg-background pt-10">
            <MobileSearch
              items={ITEMS}
              scopes={SCOPES}
              filters={FILTERS}
              recent={recent}
              onRecentChange={setRecent}
              placeholder="Bookings, pros, messages"
              suggestions={["Plumber", "Deep clean", "Refund", "Gutter"]}
              onOpen={(item, query) => {
                setOpened({ item, query })
                setLog((l) => [\`Opened \${item.title}\${query ? \` from “\${query}”\` : ""}\`, ...l].slice(0, 3))
              }}
              onCancel={() => setLog((l) => ["Cancelled search", ...l].slice(0, 3))}
              inert={!!opened}
              accessoryClassName="pb-4"
            />

            {opened ? (
              <div className="absolute inset-0 z-10 flex flex-col bg-background pt-10 animate-slide-in-right">
                <div className="flex items-center px-2">
                  <Button variant="ghost" size="sm" aria-label="Back to search" onPress={() => setOpened(null)} className="px-1.5 text-[15px] text-primary" autoFocus>
                    <ChevronLeft aria-hidden className="!size-5" /> Search
                  </Button>
                </div>
                <div className="flex flex-col gap-3 px-5 pt-3">
                  <div className="flex items-center gap-3">
                    {opened.item.leading}
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{SCOPE_NAME[opened.item.scope]}</p>
                      <h3 className="truncate text-[19px] font-semibold tracking-tight">{opened.item.title}</h3>
                    </div>
                  </div>
                  {opened.item.subtitle ? <p className="text-[13px] text-muted-foreground">{opened.item.subtitle}</p> : null}
                  <p className="rounded-xl border bg-card p-3 text-[13.5px] leading-relaxed">{opened.item.detail}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {opened.item.flags.map((f) => <Badge key={f} variant="soft" size="sm">{FILTERS.find((x) => x.id === f)?.label ?? f}</Badge>)}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </DeviceFrame>
      </div>

      <aside aria-label="About this demo" className="flex w-full max-w-[300px] flex-col gap-4 @[680px]:w-64">
        <div>
          <h4 className="text-sm font-semibold tracking-tight">Search the whole account</h4>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            Try “leak”, “maya” or “refund”. Results group by scope and the chips show live counts. Focus the field and the quick filters appear above the bottom edge.
          </p>
        </div>
        <ul className="flex flex-col gap-2 text-[13px] text-muted-foreground">
          <li className="flex items-center gap-2"><span className="flex w-14 gap-1"><Kbd size="sm">↑</Kbd><Kbd size="sm">↓</Kbd></span> Move through results</li>
          <li className="flex items-center gap-2"><span className="w-14"><Kbd size="sm">Enter</Kbd></span> Open the highlighted result</li>
          <li className="flex items-center gap-2"><span className="w-14"><Kbd size="sm">Esc</Kbd></span> Cancel and clear</li>
        </ul>
        <div className="rounded-xl border bg-card p-3">
          <p className="text-xs font-medium text-muted-foreground">Activity</p>
          {log.length ? (
            <ul aria-live="polite" className="mt-1.5 flex flex-col gap-1 text-[13px]">
              {log.map((l, i) => <li key={l + i} className="truncate">{l}</li>)}
            </ul>
          ) : (
            <p aria-live="polite" className="mt-1.5 text-[13px] text-muted-foreground">Open a result to see it here.</p>
          )}
          <p className="mt-2 border-t pt-2 text-[12px] text-muted-foreground">Recent: {recent.length ? recent.join(", ") : "none"}</p>
        </div>
      </aside>
    </div>
  )
}
`;export{e as default};