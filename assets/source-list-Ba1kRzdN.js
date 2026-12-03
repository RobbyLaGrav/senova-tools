var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { AiSummaryCard, type SummaryPoint } from "@/components/ui/ai-summary-card"
import { SourceList, type AnswerSource } from "@/components/ui/source-list"
import { Toaster } from "@/components/ui/toast"
import { scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Source List",
  description: "The sources behind an AI answer: type icon, title, system, person and date, a snippet with the matched phrase highlighted and a relevance bar, filterable by type, with a toggle to exclude any source from the next answer.",
  category: "AI",
  tags: ["ai", "sources", "citations", "evidence", "provenance", "retrieval", "rag", "exclude", "relevance"],
  agent: "Use under or beside an AI answer to show and control its evidence. Pass \`sources\` (AnswerSource[]: id, type email | call | file | web | record, title, system, person, date, snippet, highlight, relevance 0-1, href); numbers follow the array order, so give AiSummaryCard the same array and its citation chips line up. \`excluded\` + \`onExcludedChange\` control which sources the next answer may use; \`activeId\` highlights the item whose chip is hovered; \`idPrefix\` sets item ids for scrolling. \`readOnly\` hides the toggles.",
} satisfies Meta

const DAY = 86_400_000
const fmt = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" })

function buildSources(now: number): AnswerSource[] {
  const at = (days: number) => ({ date: fmt(now - days * DAY), dateTime: new Date(now - days * DAY).toISOString() })
  return [
    { id: "renewal-email", type: "email", title: "Re: Renewal terms for 2027", system: "Gmail", person: "Priya Shah", ...at(3), snippet: "We'd like to lock in a two-year term at the current rate if we can sign before December 15.", highlight: "two-year term at the current rate", relevance: 0.94, href: "#renewal-email" },
    { id: "qbr-call", type: "call", title: "Quarterly check-in call (32 min)", system: "Aircall", person: "Marcus Lee", ...at(6), snippet: "Priya said the imaging sync issue is the one thing that would make them look elsewhere.", highlight: "imaging sync issue", relevance: 0.81 },
    { id: "expansion-email", type: "email", title: "Second location opening in March", system: "Gmail", person: "Priya Shah", ...at(12), snippet: "Our Riverside clinic opens March 3 and will need six more seats from day one.", highlight: "six more seats", relevance: 0.88, href: "#expansion-email" },
    { id: "ticket-8812", type: "record", title: "Ticket #8812: Imaging sync errors", system: "Senova Help Desk", person: "Dana Ortiz", ...at(9), snippet: "Reopened. Sync fails for files over 40 MB; fix scheduled for the next release.", highlight: "Reopened", relevance: 0.77 },
    { id: "inv-1042", type: "file", title: "Invoice #1042 · $3,200", system: "QuickBooks", person: "Accounts", ...at(48), snippet: "Status: overdue. Net 30, issued for October seats. Two reminders sent.", highlight: "overdue", relevance: 0.72, href: "#inv-1042" },
    { id: "pricing-page", type: "web", title: "Halcyon Dental: Our locations", system: "halcyondental.com", person: "Public site", ...at(21), snippet: "Coming spring: Riverside Family Dentistry, our second location.", highlight: "second location", relevance: 0.38, href: "#pricing-page" },
  ]
}

const POINTS: SummaryPoint[] = [
  { id: "renewal", text: "Renewal looks likely but price-sensitive: Priya wants a two-year term at the current rate if they can sign before Dec 15.", citations: ["renewal-email", "qbr-call"] },
  { id: "expansion", text: "A second clinic in Riverside opens March 3 and needs six more seats.", citations: ["expansion-email", "pricing-page"] },
  { id: "risk", text: "The reopened imaging sync ticket is the main risk to the renewal.", citations: ["ticket-8812", "qbr-call"] },
  { id: "billing", text: "Invoice #1042 ($3,200) is still overdue after two reminders.", citations: ["inv-1042"] },
]

export default function Example() {
  const [now] = React.useState(() => Date.now())
  const sources = React.useMemo(() => buildSources(now), [now])
  const [excluded, setExcluded] = React.useState<string[]>(["pricing-page"])
  const [points, setPoints] = React.useState(() => POINTS.map((p) => ({ ...p, citations: p.citations.filter((c) => c !== "pricing-page") })))
  const [active, setActive] = React.useState<string | null>(null)

  // The next answer only uses sources that aren't excluded; points left with no evidence are dropped.
  const regenerate = () => {
    const next = POINTS.map((p) => ({ ...p, citations: p.citations.filter((c) => !excluded.includes(c)) })).filter((p) => p.citations.length > 0)
    setPoints(next)
    return next
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @2xl:items-start">
      <AiSummaryCard
        subject="Halcyon Dental Group"
        points={points}
        sources={sources}
        generatedAt={now - 2 * 60_000}
        showSourcesToggle={false}
        onRegenerate={regenerate}
        onActiveSourceChange={setActive}
        sourceIdPrefix="evidence"
        onCitationPress={(s) => {
          setActive(s.id)
          scrollWithin(document.getElementById(\`evidence-\${s.id}\`), "nearest", "smooth")
        }}
      />
      {/* Its own scroll box keeps the pair compact; citation presses scroll only inside it. */}
      <div className="max-h-[22rem] overflow-y-auto overscroll-contain pr-1 @2xl:max-h-[33rem]">
        <SourceList
          sources={sources}
          excluded={excluded}
          onExcludedChange={setExcluded}
          activeId={active}
          idPrefix="evidence"
          title="Sources for this summary"
        />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};