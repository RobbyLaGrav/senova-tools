var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { GridList, GridListItem } from "react-aria-components"
import { ArrowLeft, CalendarClock, Mail, Phone, Trophy } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { PeekPanel, PeekPanelBody, PeekPanelFooter } from "@/components/ui/peek-panel"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import { cn, scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Peek Panel",
  description: "Open a record in a side peek without leaving the list: Up/Down or J/K step through records, the header has Open full page, prev/next and close, and the left edge drags to resize (remembered for the session). Modal or non-modal.",
  category: "Overlays",
  tags: ["peek", "side panel", "sheet", "drawer", "preview", "record", "master detail", "resizable", "keyboard navigation", "inspector"],
  agent: "Use to preview a row of a list or table without navigating away. Control with \`isOpen\`/\`onOpenChange\`; pass \`title\`, \`description\`, \`position\` ({ index, total }), \`onPrevious\`/\`onNext\` (undefined at the ends) and \`onOpenFullPage\`. \`modal={false}\` keeps the list clickable so clicking another row swaps the record; add \`contained\` to pin it inside a positioned list card instead of the viewport. Width: \`defaultWidth\`, \`minWidth\`, \`maxWidth\`, \`storageKey\`. Put content in PeekPanelBody and actions in PeekPanelFooter. For a form or a task use Sheet or Dialog instead.",
} satisfies Meta

type Stage = "Lead" | "Qualified" | "Proposal" | "Negotiation" | "Won"
type Deal = { id: string; company: string; contact: string; role: string; email: string; amount: number; stage: Stage; close: string; owner: string; next: string; activity: { what: string; when: string }[] }

const DEALS: Deal[] = [
  { id: "halcyon", company: "Halcyon Dental Group", contact: "Priya Shah", role: "Operations Director", email: "priya@halcyondental.com", amount: 42000, stage: "Negotiation", close: "Dec 15", owner: "Marcus Lee", next: "Send two-year renewal terms", activity: [{ what: "Priya replied about renewal terms", when: "3 days ago" }, { what: "Quarterly check-in call, 32 min", when: "6 days ago" }, { what: "Proposal v2 viewed 4 times", when: "1 week ago" }] },
  { id: "northwind", company: "Northwind Logistics", contact: "Tomás Rivera", role: "Head of Fleet", email: "tomas@northwind.co", amount: 86500, stage: "Proposal", close: "Jan 10", owner: "Dana Ortiz", next: "Security review with IT", activity: [{ what: "Security questionnaire sent", when: "Yesterday" }, { what: "Demo for 6 dispatch leads", when: "5 days ago" }] },
  { id: "lumen", company: "Lumen Clinics", contact: "Amara Okafor", role: "CFO", email: "amara@lumenclinics.com", amount: 18400, stage: "Won", close: "Nov 22", owner: "Marcus Lee", next: "Kickoff call Monday", activity: [{ what: "Contract signed", when: "Nov 22" }, { what: "Final pricing approved", when: "Nov 19" }] },
  { id: "orbit", company: "Orbit Robotics", contact: "Jae-won Park", role: "VP Engineering", email: "jaewon@orbitrobotics.io", amount: 124000, stage: "Qualified", close: "Feb 28", owner: "Sofia Brandt", next: "Scope pilot for 2 plants", activity: [{ what: "Discovery call, budget confirmed", when: "2 days ago" }] },
  { id: "fieldnote", company: "Fieldnote Studio", contact: "Hannah Weiss", role: "Founder", email: "hannah@fieldnote.studio", amount: 9600, stage: "Lead", close: "Mar 3", owner: "Dana Ortiz", next: "Reply to pricing question", activity: [{ what: "Signed up from the pricing page", when: "Today" }] },
  { id: "acme", company: "Acme Facilities", contact: "Leo Martins", role: "Procurement Lead", email: "leo@acmefacilities.com", amount: 57200, stage: "Negotiation", close: "Dec 20", owner: "Sofia Brandt", next: "Legal redlines due Friday", activity: [{ what: "Redlines received from legal", when: "Today" }, { what: "Pricing call with Leo", when: "4 days ago" }] },
  { id: "kestrel", company: "Kestrel Outdoor", contact: "Maya Lindqvist", role: "E-commerce Manager", email: "maya@kestreloutdoor.com", amount: 31000, stage: "Proposal", close: "Jan 24", owner: "Marcus Lee", next: "Follow up on proposal", activity: [{ what: "Proposal sent", when: "1 week ago" }] },
  { id: "meridian", company: "Meridian Health", contact: "Dr. Owen Hale", role: "Chief Medical Officer", email: "owen.hale@meridian.health", amount: 210000, stage: "Qualified", close: "Apr 15", owner: "Sofia Brandt", next: "Intro to their IT security team", activity: [{ what: "Referral from Lumen Clinics", when: "3 days ago" }] },
]

const STAGES: Stage[] = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"]
const STAGE_TONE: Record<Stage, "secondary" | "info" | "soft" | "warning" | "success"> = { Lead: "secondary", Qualified: "info", Proposal: "soft", Negotiation: "warning", Won: "success" }
const money = (n: number) => \`$\${n.toLocaleString("en-US")}\`

function DealDetail({ deal, wide }: { deal: Deal; wide?: boolean }) {
  const step = STAGES.indexOf(deal.stage)
  return (
    <div className="flex flex-col gap-5">
      <div className={cn("grid gap-3", wide ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2")}>
        {[
          ["Amount", money(deal.amount)],
          ["Close date", deal.close],
          ["Owner", deal.owner],
          ["Stage", deal.stage],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-card px-3 py-2.5">
            <div className="text-xs text-muted-foreground">{k}</div>
            <div className="mt-0.5 truncate text-sm font-semibold tabular-nums tracking-tight">{v}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground"><span>Pipeline</span><span>{step + 1} of {STAGES.length}</span></div>
        <div className="flex gap-1" aria-label={\`Stage \${deal.stage}\`} role="img">
          {STAGES.map((s, i) => <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", i <= step ? (deal.stage === "Won" ? "bg-success" : "bg-primary") : "bg-muted")} />)}
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
        <Avatar name={deal.contact} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{deal.contact}</div>
          <div className="truncate text-xs text-muted-foreground">{deal.role} · {deal.email}</div>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label={\`Email \${deal.contact}\`} onPress={() => toast(\`Draft to \${deal.contact} opened\`, { description: deal.email })}><Mail /></Button>
        <Button variant="ghost" size="icon-sm" aria-label={\`Call \${deal.contact}\`} onPress={() => toast(\`Calling \${deal.contact}…\`)}><Phone /></Button>
      </div>
      <div className="flex items-start gap-2.5 rounded-xl bg-primary/[0.06] px-3 py-2.5 text-sm">
        <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" />
        <div><div className="text-xs text-muted-foreground">Next step</div><div className="font-medium">{deal.next}</div></div>
      </div>
      <div>
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Recent activity</h3>
        <ol className="flex flex-col gap-3 border-l pl-4">
          {deal.activity.map((a) => (
            <li key={a.what} className="relative text-sm">
              <span aria-hidden className="absolute -left-[20.5px] top-1.5 size-2 rounded-full bg-border ring-4 ring-popover" />
              <div>{a.what}</div>
              <div className="text-xs text-muted-foreground">{a.when}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default function Example() {
  const [deals, setDeals] = React.useState(DEALS)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [mode, setMode] = React.useState<"side" | "modal">("side")
  const [fullId, setFullId] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const index = openId ? deals.findIndex((d) => d.id === openId) : -1
  const deal = index >= 0 ? deals[index]! : null
  const go = (i: number) => setOpenId(deals[i]?.id ?? null)
  // Keep showing the last record while the panel slides out.
  const lastId = React.useRef<string | null>(null)
  if (deal) lastId.current = deal.id
  const shown = deal ?? deals.find((d) => d.id === lastId.current) ?? null
  const shownIndex = shown ? deals.indexOf(shown) : -1

  // Keep the peeked row visible, and move list focus with it when the list has focus.
  React.useEffect(() => {
    if (!openId || !listRef.current) return
    const row = listRef.current.querySelector<HTMLElement>(\`[data-key="\${openId}"]\`)
    scrollWithin(row, "nearest")
    if (row && listRef.current.contains(document.activeElement) && document.activeElement !== row) row.focus()
  }, [openId])

  const full = fullId ? deals.find((d) => d.id === fullId) : null
  const logCall = (d: Deal) => {
    setDeals((ds) => ds.map((x) => (x.id === d.id ? { ...x, activity: [{ what: \`Call with \${d.contact.split(" ")[0]} logged\`, when: "Just now" }, ...x.activity] } : x)))
    toast.success(\`Call with \${d.contact} logged\`, { description: "Added to recent activity." })
  }
  const markWon = (id: string) => {
    const before = deals
    setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, stage: "Won", next: "Schedule kickoff" } : d)))
    toast.success("Marked as won", { action: { label: "Undo", onAction: () => setDeals(before) } })
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="relative h-[520px] overflow-hidden rounded-2xl border bg-background shadow-xs">
        {full ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-2 border-b px-3 py-2.5">
              <Button variant="ghost" size="sm" onPress={() => { setFullId(null); setOpenId(full.id) }}><ArrowLeft /> Deals</Button>
              <span className="text-muted-foreground/50">/</span>
              <span className="truncate text-sm font-medium">{full.company}</span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-semibold tracking-tight">{full.company}</h2>
                <Badge variant={STAGE_TONE[full.stage]} size="sm" dot>{full.stage}</Badge>
              </div>
              <DealDetail deal={full} wide />
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-3">
              <h2 className="text-sm font-semibold tracking-tight">Open deals <span className="font-normal tabular-nums text-muted-foreground">{deals.length}</span></h2>
              <span className="hidden items-center gap-1 text-xs text-muted-foreground @xl:flex"><Kbd size="sm">↑</Kbd><Kbd size="sm">↓</Kbd> or <Kbd size="sm">J</Kbd><Kbd size="sm">K</Kbd> to move</span>
              <SegmentedControl aria-label="Peek mode" size="sm" value={mode} onChange={(v) => setMode(v as "side" | "modal")} className="ml-auto">
                <SegmentedControlItem value="side">Side panel</SegmentedControlItem>
                <SegmentedControlItem value="modal">Modal</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <div
              ref={listRef}
              className="min-h-0 flex-1 overflow-y-auto"
              onFocus={(e) => {
                // Arrowing through the list while the peek is open follows along.
                const key = (e.target as HTMLElement).closest<HTMLElement>("[data-key]")?.dataset.key
                if (openId && key && key !== openId) setOpenId(key)
              }}
            >
              <GridList
                aria-label="Open deals"
                items={deals}
                disallowTypeAhead
                onAction={(key) => setOpenId(String(key))}
                className="flex flex-col divide-y outline-none"
              >
                {(d) => {
                  const active = d.id === openId
                  return (
                    <GridListItem
                      id={d.id}
                      textValue={d.company}
                      className={cn(
                        "relative flex cursor-pointer items-center gap-3 px-4 py-2.5 outline-none transition-colors",
                        "data-[hovered]:bg-muted/50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring",
                        active && "bg-primary/[0.07] data-[hovered]:bg-primary/[0.09]",
                      )}
                    >
                      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-0.5 bg-primary transition-opacity", active ? "opacity-100" : "opacity-0")} />
                      <Avatar name={d.company} shape="square" size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{d.company}</div>
                        <div className="truncate text-xs text-muted-foreground">{d.contact} · closes {d.close}</div>
                      </div>
                      <Badge variant={STAGE_TONE[d.stage]} size="sm" className="hidden @md:inline-flex">{d.stage}</Badge>
                      <span className="w-20 shrink-0 text-right text-sm font-medium tabular-nums">{money(d.amount)}</span>
                    </GridListItem>
                  )
                }}
              </GridList>
            </div>
          </div>
        )}

        {shown && !full ? (
          <PeekPanel
            isOpen={!!deal}
            onOpenChange={(o) => { if (!o) setOpenId(null) }}
            modal={mode === "modal"}
            contained
            title={shown.company}
            description={<span className="inline-flex items-center gap-2"><Badge variant={STAGE_TONE[shown.stage]} size="sm" dot>{shown.stage}</Badge>{money(shown.amount)} · {shown.owner}</span>}
            position={{ index: shownIndex, total: deals.length }}
            onPrevious={shownIndex > 0 ? () => go(shownIndex - 1) : undefined}
            onNext={shownIndex < deals.length - 1 ? () => go(shownIndex + 1) : undefined}
            onOpenFullPage={() => { setFullId(shown.id); setOpenId(null) }}
            defaultWidth={400}
            minWidth={340}
            maxWidth={620}
            storageKey="peek-panel-example-width"
          >
            <PeekPanelBody>
              <DealDetail deal={shown} />
            </PeekPanelBody>
            <PeekPanelFooter>
              <Button variant="outline" size="sm" onPress={() => logCall(shown)}><Phone /> Log call</Button>
              <Button size="sm" isDisabled={shown.stage === "Won"} onPress={() => markWon(shown.id)}><Trophy /> {shown.stage === "Won" ? "Won" : "Mark as won"}</Button>
            </PeekPanelFooter>
          </PeekPanel>
        ) : null}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};