var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Briefcase, Check, Clock, Home, MapPin, MessageSquare, Navigation, Phone, Wrench, X } from "@/components/ui/icons"
import { CarDisplay } from "@/components/ui/car-display"
import { DriveList, type DriveListItem } from "@/components/ui/drive-list"
import { TurnCard, type TurnKind } from "@/components/ui/turn-card"
import { VoicePrompt } from "@/components/ui/voice-prompt"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mobile app: crew drive mode",
  description: "The drive mode of a field-crew app on an in-car screen: today's jobs as a paged list, a job screen with three big actions (Directions, Call, Running late), turn-by-turn with the next turn and arrival, preset replies instead of typing, and a spoken confirm that sends itself unless touched. A Parked / Moving switch shows what changes while the vehicle moves: fewer rows, no notes, no free text.",
  category: "Mobile apps",
  tags: ["mobile app", "car", "drive mode", "field service", "crew", "jobs", "navigation", "voice", "dispatch", "automotive", "template"],
  agent: "A drive-mode design built from CarDisplay, DriveList, TurnCard and VoicePrompt. Replace JOBS and ROUTE with your data; wire Directions to your maps hand-off, Call to tel:, and the replies to your messaging. Keep the moving rules: at most 3 rows, one detail line, no typing, auto-confirm only for reversible actions. Shipping this inside Apple CarPlay or Android Auto needs a native app built on their templates and their approval; this block is for the app's own drive mode, mockups and design reviews.",
  height: 760,
} satisfies Meta

type Screen = { name: "jobs" } | { name: "job"; id: string } | { name: "nav"; id: string } | { name: "replies"; id: string }
type Status = "done" | "next" | "later" | "onsite"

const JOBS = [
  { id: "oak", title: "Oakridge Apartments", place: "Unit 4B, 120 Oak St", task: "Leak under kitchen sink", time: "8:00", contact: "Sam (manager)", status: "done" as Status, icon: <Check /> },
  { id: "harper", title: "Harper residence", place: "48 Maple Ave", task: "Water heater service", time: "9:30", contact: "Dana Harper", status: "next" as Status, icon: <Wrench /> },
  { id: "lumen", title: "Lumen Clinic", place: "9 Cedar Circle", task: "Quarterly HVAC check", time: "11:00", contact: "Front desk", status: "later" as Status, icon: <Home /> },
  { id: "field", title: "Fieldwork Studio", place: "212 Mill Rd", task: "Quote: new fixtures", time: "1:15", contact: "Priya", status: "later" as Status, icon: <Home /> },
  { id: "bright", title: "Brightline Lofts", place: "77 River St", task: "Walkthrough with manager", time: "3:00", contact: "Leo", status: "later" as Status, icon: <Clock /> },
]

const ROUTE: { turn: TurnKind; distance: string; road: string; exit?: number; lanes?: boolean[] }[] = [
  { turn: "right", distance: "0.4 mi", road: "Elm St", lanes: [false, true] },
  { turn: "roundabout", distance: "1.2 mi", road: "Cedar Circle", exit: 2 },
  { turn: "left", distance: "500 ft", road: "Maple Ave", lanes: [true, false, false] },
  { turn: "arrive", distance: "150 ft", road: "48 Maple Ave" },
]

const REPLIES = [
  { id: "omw", title: "On my way", detail: "With your arrival time" },
  { id: "late10", title: "Running 10 minutes late", detail: "Sorry, see you soon" },
  { id: "here", title: "I'm outside", detail: "Parking now" },
  { id: "call", title: "Call me when you can", detail: "I'll pull over to talk" },
]

function BigAction({ icon, label, onPress, tone = "default", disabled }: { icon: React.ReactNode; label: string; onPress: () => void; tone?: "primary" | "default"; disabled?: boolean }) {
  return (
    <AriaButton
      onPress={onPress}
      isDisabled={disabled}
      className={cn(
        "flex min-h-[48px] flex-col items-center justify-center gap-[0.8cqw] rounded-[1.8cqw] px-[1.6cqw] text-[max(13px,2.4cqw)] font-semibold outline-none transition-transform data-[pressed]:scale-[0.98] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-40 [&_svg]:size-[max(20px,4cqw)]",
        tone === "primary" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
      )}
    >
      {icon}
      {label}
    </AriaButton>
  )
}

function Rail({ screen, go, nextId }: { screen: Screen; go: (s: Screen) => void; nextId: string }) {
  const items = [
    { key: "jobs", label: "Jobs", icon: <Briefcase />, to: { name: "jobs" } as Screen },
    { key: "nav", label: "Directions", icon: <Navigation />, to: { name: "nav", id: nextId } as Screen },
    { key: "replies", label: "Replies", icon: <MessageSquare />, to: { name: "replies", id: nextId } as Screen },
  ]
  const active = screen.name === "job" ? "jobs" : screen.name
  return (
    <nav aria-label="Drive mode" className="flex w-[max(64px,11cqw)] shrink-0 flex-col gap-[1cqw] border-l bg-card/60 p-[1.2cqw]">
      {items.map((it) => (
        <AriaButton
          key={it.key}
          aria-current={active === it.key ? "page" : undefined}
          onPress={() => go(it.to)}
          className={cn(
            "flex min-h-[44px] flex-1 flex-col items-center justify-center gap-[0.5cqw] rounded-[1.4cqw] text-[max(10px,1.7cqw)] font-medium text-muted-foreground outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-[max(18px,3.4cqw)]",
            active === it.key && "bg-primary/15 text-primary",
          )}
        >
          {it.icon}
          {it.label}
        </AriaButton>
      ))}
    </nav>
  )
}

export default function AppCrewDrive() {
  const [moving, setMoving] = React.useState(true)
  const [screen, setScreen] = React.useState<Screen>({ name: "jobs" })
  const [statuses, setStatuses] = React.useState<Record<string, Status>>(() => Object.fromEntries(JOBS.map((j) => [j.id, j.status])))
  const [step, setStep] = React.useState(0)
  const [ask, setAsk] = React.useState<{ jobId: string; reply: string; n: number } | null>(null)
  const [notice, setNotice] = React.useState<{ text: string; ok: boolean } | null>(null)
  const nextId = JOBS.find((j) => statuses[j.id] === "next" || statuses[j.id] === "onsite")?.id ?? JOBS[1].id

  React.useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 3200)
    return () => clearTimeout(t)
  }, [notice])

  const job = (id: string) => JOBS.find((j) => j.id === id)!
  const label = (s: Status, time: string) => (s === "done" ? "Done" : s === "onsite" ? "On site" : time)
  const tone = (s: Status): DriveListItem["tone"] => (s === "done" ? "success" : s === "onsite" ? "warning" : s === "next" ? "primary" : "default")
  const items: DriveListItem[] = JOBS.map((j) => ({
    id: j.id,
    title: j.title,
    detail: moving ? j.place : \`\${j.place} · \${j.task}\`,
    icon: statuses[j.id] === "done" ? <Check /> : j.icon,
    tone: tone(statuses[j.id]),
    trailing: label(statuses[j.id], j.time),
  }))

  const go = (s: Screen) => {
    if (s.name === "nav") setStep(0)
    setScreen(s)
  }

  let body: React.ReactNode
  if (screen.name === "jobs") {
    body = <DriveList key={moving ? "m" : "p"} aria-label="Today's jobs" items={items} pageSize={moving ? 3 : 4} onAction={(id) => go({ name: "job", id })} />
  } else if (screen.name === "job") {
    const j = job(screen.id)
    const s = statuses[j.id]
    body = (
      <div className="flex size-full flex-col gap-[2cqw] p-[2.4cqw]">
        <div className="flex items-start gap-[2cqw]">
          <div className="min-w-0 flex-1">
            <p className="text-[max(12px,2cqw)] font-medium text-muted-foreground">{s === "done" ? "Finished" : s === "onsite" ? "On site" : \`Booked \${j.time}\`}</p>
            <h2 className="truncate text-[max(20px,4.2cqw)] font-semibold leading-tight tracking-[-0.02em]">{j.title}</h2>
            <p className="mt-[0.6cqw] flex items-center gap-[0.8cqw] truncate text-[max(13px,2.4cqw)] text-muted-foreground"><MapPin aria-hidden className="size-[1em] shrink-0" />{j.place}</p>
            {!moving ? <p className="mt-[1cqw] truncate text-[max(13px,2.4cqw)]">{j.task} · {j.contact}</p> : null}
          </div>
          <AriaButton onPress={() => go({ name: "jobs" })} className="rounded-[1.2cqw] bg-muted px-[2cqw] py-[1cqw] text-[max(12px,2cqw)] font-medium outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">All jobs</AriaButton>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-[1.6cqw]">
          <BigAction tone="primary" icon={<Navigation />} label="Directions" disabled={s === "done"} onPress={() => go({ name: "nav", id: j.id })} />
          <BigAction icon={<Phone />} label={\`Call \${j.contact.split(" ")[0]}\`} onPress={() => setNotice({ text: \`Calling \${j.contact}…\`, ok: true })} />
          {s === "onsite" ? (
            <BigAction icon={<Check />} label="Finish job" onPress={() => { setStatuses((p) => ({ ...p, [j.id]: "done" })); setNotice({ text: \`\${j.title} marked done\`, ok: true }); go({ name: "jobs" }) }} />
          ) : (
            <BigAction icon={<Clock />} label="Running late" disabled={s === "done"} onPress={() => setAsk({ jobId: j.id, reply: "Running 10 minutes late", n: Date.now() })} />
          )}
        </div>
      </div>
    )
  } else if (screen.name === "nav") {
    const j = job(screen.id)
    const r = ROUTE[step]
    const nx = ROUTE[step + 1]
    const last = step === ROUTE.length - 1
    body = (
      <div className="relative size-full overflow-hidden bg-[repeating-linear-gradient(35deg,transparent_0_38px,oklch(0.5_0.01_250/.12)_38px_40px),repeating-linear-gradient(125deg,transparent_0_58px,oklch(0.5_0.01_250/.1)_58px_60px)]">
        <svg viewBox="0 0 400 220" aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
          <path d="M330 240 C 320 170 300 150 250 125 S 170 90 140 30" className="fill-none stroke-primary" strokeWidth="9" strokeLinecap="round" strokeDasharray={last ? undefined : "0"} />
          <circle cx={318 - step * 40} cy={190 - step * 38} r="9" className="fill-background stroke-primary transition-all duration-500" strokeWidth="4" />
          <circle cx="140" cy="30" r="7" className="fill-primary" />
        </svg>
        <TurnCard
          className="absolute left-[2cqw] top-[2cqw] w-[min(48%,22rem)]"
          turn={r.turn}
          distance={r.distance}
          road={r.road}
          exit={r.exit}
          lanes={r.lanes}
          then={nx ? { turn: nx.turn, label: \`then \${nx.road}\` } : undefined}
          arrival={{ time: "9:24", minutes: Math.max(1, 12 - step * 4), distance: \`\${Math.max(0.1, 4.1 - step * 1.4).toFixed(1)} mi\` }}
        />
        <div className="absolute bottom-[2cqw] right-[2cqw] flex gap-[1.2cqw]">
          {last ? (
            <AriaButton
              onPress={() => { setStatuses((p) => ({ ...p, [j.id]: "onsite" })); setNotice({ text: \`Checked in at \${j.title}\`, ok: true }); go({ name: "job", id: j.id }) }}
              className="min-h-[48px] rounded-[1.6cqw] bg-primary px-[3cqw] text-[max(14px,2.6cqw)] font-semibold text-primary-foreground shadow-lg outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
            >I'm here</AriaButton>
          ) : (
            <AriaButton onPress={() => setStep(step + 1)} className="min-h-[48px] rounded-[1.6cqw] bg-card px-[2.4cqw] text-[max(12px,2.2cqw)] font-medium shadow-lg ring-1 ring-border outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">Simulate next turn</AriaButton>
          )}
        </div>
      </div>
    )
  } else {
    const j = job(screen.id)
    body = (
      <div className="flex size-full flex-col">
        <p className="px-[2.4cqw] pt-[1.6cqw] text-[max(12px,2cqw)] text-muted-foreground">Reply to {j.contact} · {moving ? "typing is off while moving" : "or open the phone to type"}</p>
        <div className="min-h-0 flex-1">
          <DriveList aria-label={\`Replies to \${j.contact}\`} items={REPLIES.map((r) => ({ ...r, icon: <MessageSquare /> }))} pageSize={moving ? 3 : 4} onAction={(id) => setAsk({ jobId: j.id, reply: REPLIES.find((r) => r.id === id)!.title, n: Date.now() })} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full flex-col items-center gap-6 bg-muted/40 px-4 py-8 @container">
      <div className="flex w-full max-w-[920px] flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.01em]">Crew drive mode</h1>
          <p className="mt-1 max-w-[520px] text-sm text-muted-foreground">Big targets, short lines, no typing. Switch to Moving to see what the screen drops while the van is in motion.</p>
        </div>
        <SegmentedControl aria-label="Vehicle" value={moving ? "moving" : "parked"} onChange={(v) => setMoving(v === "moving")}>
          <SegmentedControlItem value="parked">Parked</SegmentedControlItem>
          <SegmentedControlItem value="moving">Moving</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <CarDisplay title="Crew" time="9:12" temperature="18°" width={920}>
        <div className="flex size-full">
          <div className="relative min-w-0 flex-1">{body}</div>
          <Rail screen={screen} go={go} nextId={nextId} />
        </div>
        {notice ? (
          <div role="status" className="absolute left-1/2 top-[1.4cqw] z-10 flex -translate-x-1/2 items-center gap-[1cqw] rounded-full bg-foreground px-[2.4cqw] py-[1cqw] text-[max(12px,2.1cqw)] font-medium text-background shadow-lg">
            {notice.ok ? <Check aria-hidden className="size-[1.1em]" /> : <X aria-hidden className="size-[1.1em]" />}{notice.text}
          </div>
        ) : null}
        {ask ? (
          <div className="absolute inset-0 z-20 grid place-items-center bg-background/70 p-[3cqw] backdrop-blur-sm">
            <VoicePrompt
              key={ask.n}
              className="w-[min(92%,32rem)]"
              question={\`Send ‘\${ask.reply}’ to \${job(ask.jobId).contact.split(" ")[0]}?\`}
              detail={\`\${job(ask.jobId).title} · \${job(ask.jobId).time} job\`}
              choices={[{ id: "send", label: "Send", tone: "primary" }, { id: "cancel", label: "Cancel" }]}
              autoChoice="send"
              listening
              onSelect={(id) => { setNotice(id === "send" ? { text: \`Sent to \${job(ask.jobId).contact}\`, ok: true } : { text: "Not sent", ok: false }); setAsk(null) }}
            />
          </div>
        ) : null}
      </CarDisplay>

      <ul className="grid w-full max-w-[920px] gap-4 text-sm text-muted-foreground @2xl:grid-cols-3">
        <li><b className="block text-foreground">Pages, never scrolls</b>Three rows while moving, four when parked, with big page buttons.</li>
        <li><b className="block text-foreground">Say it, don't type it</b>Preset replies and a spoken confirm that sends itself unless you touch it.</li>
        <li><b className="block text-foreground">One job, three actions</b>Directions, call, and running late or finish. Nothing else competes.</li>
      </ul>
    </div>
  )
}
`;export{e as default};