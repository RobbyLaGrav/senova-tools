var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarClock, RotateCcw } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { FieldChange } from "@/components/ui/change-preview"
import {
  SuggestionActions,
  SuggestionBody,
  SuggestionCard,
  SuggestionChanges,
  SuggestionContent,
  SuggestionEvidence,
  SuggestionEvidenceItem,
  SuggestionFooter,
  SuggestionHeader,
  SuggestionTitle,
  type SuggestionStatus,
} from "@/components/ui/suggestion-card"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Suggestion Card",
  description: "One evidence-backed proposal from the assistant: what it noticed, the email or file it is based on, the exact field changes, and Accept / Not now, with Enter and Esc and a toast with Undo.",
  category: "AI",
  tags: ["assistant", "suggestion", "proposal", "ai", "human in the loop", "undo", "evidence", "agent"],
  agent: "Use when an assistant proposes one concrete change to the user's data. Compose SuggestionCard > SuggestionContent (SuggestionHeader noticedAt, SuggestionTitle, SuggestionBody, SuggestionEvidence of SuggestionEvidenceItem kind attachment | quote | note) + SuggestionFooter (SuggestionChanges changes, SuggestionActions acceptLabel). \`onAccept\` applies the change and returns an undo function, which becomes the toast's Undo and brings the card back. Render a <Toaster/> once. For permission before a tool runs use ApprovalCard.",
} satisfies Meta

/* ---------- A CRM deal ---------- */
type Deal = { stage: string; amount: number; close: string; next: string | null; tasks: string[] }
const DEAL: Deal = { stage: "Proposal", amount: 18400, close: "Dec 15", next: "Send revised proposal", tasks: ["Confirm X-ray room access"] }
const DEAL_CHANGES: FieldChange[] = [
  { field: "Stage", from: "Proposal", to: "Won", tone: "positive" },
  { field: "Amount", from: "$18,400", to: "$21,600", tone: "positive" },
  { field: "Close date", from: "Dec 15", to: "Today" },
  { field: "Next step", from: "Send revised proposal" },
  { field: "Task", to: "Kickoff call with Priya, Mon" },
]
const money = (n: number) => \`$\${n.toLocaleString("en-US")}\`

/* ---------- A calendar clash ---------- */
type Ev = { id: string; title: string; start: number; end: number; tone: "visit" | "meeting" | "focus" }
const DAY: Ev[] = [
  { id: "visit", title: "Lumen Clinics site visit", start: 13.5, end: 15, tone: "visit" },
  { id: "review", title: "Design review", start: 14, end: 15, tone: "meeting" },
  { id: "focus", title: "Focus: Q1 plan", start: 16, end: 17, tone: "focus" },
]
const CAL_CHANGES: FieldChange[] = [
  { field: "Design review", from: "2:00 PM", to: "4:00 PM", tone: "positive" },
  { field: "Focus block", from: "4:00–5:00 PM" },
  { field: "Attendees", to: "Update sent to 5 people" },
]
const clock = (h: number) => \`\${((Math.floor(h) + 11) % 12) + 1}:\${h % 1 ? "30" : "00"}\`

export default function Example() {
  const [deal, setDeal] = React.useState(DEAL)
  const [day, setDay] = React.useState(DAY)
  const [dealStatus, setDealStatus] = React.useState<SuggestionStatus>("open")
  const [calStatus, setCalStatus] = React.useState<SuggestionStatus>("open")
  const [keys, setKeys] = React.useState({ deal: 0, cal: 0 })

  const acceptDeal = () => {
    const before = deal
    setDeal({ stage: "Won", amount: 21600, close: "Today", next: null, tasks: [...before.tasks, "Kickoff call with Priya, Mon"] })
    return () => setDeal(before)
  }
  const acceptClash = () => {
    const before = day
    setDay((d) => d.filter((e) => e.id !== "focus").map((e) => (e.id === "review" ? { ...e, start: 16, end: 17 } : e)))
    return () => setDay(before)
  }
  const reset = (which: "deal" | "cal") => {
    if (which === "deal") { setDeal(DEAL); setDealStatus("open") } else { setDay(DAY); setCalStatus("open") }
    setKeys((k) => ({ ...k, [which]: k[which] + 1 }))
  }

  return (
    <div className="flex w-full min-w-0 max-w-4xl flex-col gap-5">
      {/* Deal */}
      <div className="grid items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        {dealStatus === "open" ? (
          <SuggestionCard
            key={keys.deal}
            aria-label="Suggested change to Harbor & Pine Dental"
            onAccept={acceptDeal}
            onStatusChange={setDealStatus}
            acceptedMessage="Harbor & Pine Dental moved to Won"
            acceptedDescription="Amount updated to $21,600 and a kickoff task added."
          >
            <SuggestionContent media={<Avatar name="Harbor Pine" shape="square" size="lg" />}>
              <SuggestionHeader noticedAt="08:12" />
              <SuggestionTitle>Harbor & Pine Dental signed for all four locations</SuggestionTitle>
              <SuggestionBody>Priya replied with a signed purchase order that adds the Westlake office. Mark the deal won at the new amount?</SuggestionBody>
              <SuggestionEvidence>
                <SuggestionEvidenceItem kind="quote" cite="Priya Nair, Harbor & Pine · email at 07:54">
                  We'll go ahead with all four locations on the 12-month plan. Signed PO attached.
                </SuggestionEvidenceItem>
                <SuggestionEvidenceItem kind="attachment" name="PO-2291_HarborPine_signed.pdf" meta="1 page" onPress={() => toast("PO-2291_HarborPine_signed.pdf", { description: "Purchase order · $21,600 · signed by Priya Nair, 29 Nov" })} />
                <SuggestionEvidenceItem kind="note">The fourth location is priced at $3,200, from your Oct 30 quote.</SuggestionEvidenceItem>
              </SuggestionEvidence>
            </SuggestionContent>
            <SuggestionFooter>
              <SuggestionChanges changes={DEAL_CHANGES} />
              <SuggestionActions acceptLabel="Mark as won" />
            </SuggestionFooter>
          </SuggestionCard>
        ) : (
          <Handled status={dealStatus} what="Harbor & Pine Dental" onReset={() => reset("deal")} />
        )}
        <DealRecord deal={deal} won={deal.stage === "Won"} />
      </div>

      {/* Calendar clash */}
      <div className="grid items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        {calStatus === "open" ? (
          <SuggestionCard
            key={keys.cal}
            aria-label="Suggested calendar change for Thursday"
            onAccept={acceptClash}
            onStatusChange={setCalStatus}
            acceptedMessage="Design review moved to 4:00 PM"
            acceptedDescription="Your focus block is gone and 5 attendees got the update."
          >
            <SuggestionContent media={<span className="grid size-12 place-items-center rounded-lg bg-warning/15 text-warning-foreground dark:text-warning"><CalendarClock className="size-5" /></span>}>
              <SuggestionHeader noticedAt="08:40">
                <Badge variant="warning" size="sm">Clash</Badge>
              </SuggestionHeader>
              <SuggestionTitle>Thursday's design review overlaps your site visit</SuggestionTitle>
              <SuggestionBody>You're at Lumen Clinics in Round Rock until 3:00, and the review starts at 2:00. Everyone on the review is free at 4:00.</SuggestionBody>
              <SuggestionEvidence>
                <SuggestionEvidenceItem kind="note">The visit includes a 25-minute drive back to the office.</SuggestionEvidenceItem>
                <SuggestionEvidenceItem kind="attachment" name="Free/busy for 5 attendees" meta="Thu 3 Dec" onPress={() => toast("Free/busy, Thu 3 Dec", { description: "All 5 attendees are free 4:00–5:00 PM." })} />
              </SuggestionEvidence>
            </SuggestionContent>
            <SuggestionFooter>
              <SuggestionChanges changes={CAL_CHANGES} />
              <SuggestionActions acceptLabel="Move review" />
            </SuggestionFooter>
          </SuggestionCard>
        ) : (
          <Handled status={calStatus} what="the Thursday clash" onReset={() => reset("cal")} />
        )}
        <DayColumn events={day} />
      </div>
      <Toaster />
    </div>
  )
}

function Handled({ status, what, onReset }: { status: SuggestionStatus; what: string; onReset: () => void }) {
  return (
    <div className="flex min-h-24 flex-wrap items-center gap-3 rounded-2xl border border-dashed px-5 py-4 text-sm">
      <p className="min-w-0 flex-1 text-muted-foreground">
        {status === "accepted" ? <>Applied the suggestion for {what}. Undo is in the toast.</> : <>Dismissed the suggestion for {what}. It won't come back today.</>}
      </p>
      <Button variant="outline" size="sm" onPress={onReset}><RotateCcw /> Reset demo</Button>
    </div>
  )
}

function DealRecord({ deal, won }: { deal: Deal; won: boolean }) {
  const hl = (on: boolean) => cn("rounded px-1 -mx-1 transition-colors duration-500", on && "bg-success/10")
  return (
    <aside aria-label="Deal record" className="rounded-2xl border bg-card p-4 text-[13px] shadow-xs">
      <div className="flex items-center gap-2.5">
        <Avatar name="Harbor Pine" shape="square" size="sm" />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-semibold">Harbor & Pine Dental</p>
          <p className="text-xs text-muted-foreground">4 clinics · Austin, TX</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
        <dt className="text-muted-foreground">Stage</dt>
        <dd><Badge variant={won ? "success" : "outline"} size="sm" dot>{deal.stage}</Badge></dd>
        <dt className="text-muted-foreground">Amount</dt>
        <dd className={cn("font-medium tabular-nums", hl(won))}>{money(deal.amount)}</dd>
        <dt className="text-muted-foreground">Close</dt>
        <dd className={hl(won)}>{deal.close}</dd>
        <dt className="text-muted-foreground">Next</dt>
        <dd className={cn(!deal.next && "text-muted-foreground")}>{deal.next ?? "None"}</dd>
      </dl>
      <p className="mt-4 text-xs font-medium text-muted-foreground">Tasks</p>
      <ul className="mt-1.5 space-y-1">
        {deal.tasks.map((t, i) => (
          <li key={t} className={cn("flex items-center gap-2", i > 0 && won && hl(true))}><span className="size-1.5 shrink-0 rounded-full bg-input" />{t}</li>
        ))}
      </ul>
    </aside>
  )
}

const H = 34 // px per hour
function DayColumn({ events }: { events: Ev[] }) {
  const overlaps = (a: Ev) => events.some((b) => b !== a && a.start < b.end && b.start < a.end)
  return (
    <aside aria-label="Thursday, 3 December" className="rounded-2xl border bg-card p-4 shadow-xs">
      <p className="text-[13px] font-semibold">Thursday, 3 Dec</p>
      <p className="text-xs text-muted-foreground">{events.some(overlaps) ? "1 clash" : "No clashes"}</p>
      <div className="relative mt-3" style={{ height: H * 4 + 10 }}>
        {[13, 14, 15, 16, 17].map((h) => (
          <div key={h} className="absolute inset-x-0 flex items-start gap-2 border-t border-border/70" style={{ top: (h - 13) * H }}>
            <span className="-mt-[7px] w-9 bg-card pr-1 text-[10.5px] tabular-nums text-muted-foreground">{clock(h)}</span>
          </div>
        ))}
        {events.map((e) => {
          const clash = overlaps(e)
          const right = clash && e.id === "review"
          return (
            <div
              key={e.id}
              className={cn(
                "absolute overflow-hidden rounded-md border px-1.5 py-1 text-[11px] leading-tight transition-[top,left,right] duration-500 ease-out-expo",
                e.tone === "visit" && "border-info/30 bg-info/10 text-info",
                e.tone === "meeting" && (clash ? "border-warning/50 bg-warning/15 text-warning-foreground dark:text-warning" : "border-success/30 bg-success/10 text-success"),
                e.tone === "focus" && "border-dashed bg-muted text-muted-foreground",
              )}
              style={{ top: (e.start - 13) * H + 1, height: (e.end - e.start) * H - 2, left: clash ? (right ? "calc(50% + 22px)" : "40px") : "40px", right: clash && !right ? "calc(50% - 18px)" : 0 }}
            >
              <p className="truncate font-medium">{e.title}</p>
              <p className="truncate tabular-nums opacity-75">{clock(e.start)}–{clock(e.end)}</p>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
`;export{e as default};