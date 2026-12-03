var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { FeedbackWidget, type FeedbackPayload } from "@/components/ui/feedback-widget"
import { CalendarDays, Users, Receipt, LayoutDashboard } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Feedback Widget",
  description: "A floating Feedback button that opens a small panel with emoji sentiment, a note, an optional screenshot and a sent state.",
  category: "Feedback",
  tags: ["feedback", "widget", "floating button", "bug report", "sentiment", "support", "survey"],
  agent: "Render once in the app shell for in-product feedback. Handle \`onSubmit({ sentiment, message, includeScreenshot, page })\` (return a promise for pending, throw to keep the draft). \`strategy=\\"absolute\\"\` keeps it inside a container; \`placement\` picks the corner. For scored surveys use NpsSurvey.",
} satisfies Meta

const NAV = [
  { icon: LayoutDashboard, label: "Today" },
  { icon: CalendarDays, label: "Schedule" },
  { icon: Users, label: "Clients" },
  { icon: Receipt, label: "Invoices" },
]

export default function Example() {
  const [log, setLog] = React.useState<FeedbackPayload[]>([])
  return (
    <div className="relative flex h-[440px] w-full max-w-[860px] overflow-hidden rounded-2xl border bg-background shadow-sm">
      <aside className="hidden w-44 shrink-0 flex-col gap-1 border-r bg-muted/30 p-3 @xl:flex">
        <p className="px-2 pb-2 text-sm font-semibold tracking-tight">Brightside Ops</p>
        {NAV.map((n, i) => (
          <span key={n.label} className={\`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm \${i === 1 ? "bg-accent font-medium" : "text-muted-foreground"}\`}>
            <n.icon className="size-4" /> {n.label}
          </span>
        ))}
      </aside>
      <main className="flex-1 p-5">
        <p className="text-lg font-semibold tracking-tight">Schedule · Thursday 3 Dec</p>
        <div className="mt-4 grid gap-2">
          {["7:30 Lakeside Offices · Downtown crew", "10:00 Okafor residence · Eastside crew", "18:30 Harbor View Dental · Eastside crew"].map((j) => (
            <div key={j} className="rounded-lg border bg-card px-3 py-2.5 text-sm shadow-xs">{j}</div>
          ))}
        </div>
        <div className="mt-4 text-xs text-muted-foreground" aria-live="polite">
          {log.length ? \`Received \${log.length} \${log.length === 1 ? "note" : "notes"}. Last: \${log[0]!.message || "(no text)"}\${log[0]!.includeScreenshot ? " · with screenshot" : ""}\` : "No feedback received yet. Press Feedback in the corner to send a note."}
        </div>
      </main>
      <FeedbackWidget
        strategy="absolute"
        onSubmit={(f) => new Promise((r) => setTimeout(() => { setLog((l) => [f, ...l]); r(null) }, 700))}
      />
    </div>
  )
}
`;export{e as default};