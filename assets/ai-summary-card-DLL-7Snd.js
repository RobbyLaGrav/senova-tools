var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { AiSummaryCard, type AnswerSource, type SummaryPoint } from "@/components/ui/ai-summary-card"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Toaster } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "AI Summary Card",
  description: "An AI-written summary with honest provenance: cited bullets with source previews, how many sources and when, regenerate with a streaming reveal, feedback with reasons, copy, Show sources and a note when sources are old.",
  category: "AI",
  tags: ["ai", "summary", "assistant", "citations", "sources", "provenance", "feedback", "regenerate", "account brief"],
  agent: "Use to summarise a record (account, deal, ticket) from its emails, calls, files and records. Pass \`points\` ({ id, text, citations: sourceIds }), \`sources\` (AnswerSource[]: numbers follow this order) and \`generatedAt\`. \`onRegenerate\` returns new points (sync or a promise) and the card reveals them like a stream; \`onFeedback\` gets { rating, reasons, comment }; \`staleAfterDays\` shows the old-sources note. Render a <Toaster/> once. Next to a SourceList set \`showSourcesToggle={false}\` and wire \`onActiveSourceChange\`/\`onCitationPress\`. For a one-off chat answer use AiMessage with Citation.",
} satisfies Meta

const DAY = 86_400_000
const fmt = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" })

function buildSources(now: number): AnswerSource[] {
  const at = (days: number) => ({ date: fmt(now - days * DAY), dateTime: new Date(now - days * DAY).toISOString() })
  return [
    { id: "renewal-email", type: "email", title: "Re: Renewal terms for 2027", system: "Gmail", person: "Priya Shah", ...at(3), snippet: "We'd like to lock in a two-year term at the current rate if we can sign before December 15.", highlight: "two-year term at the current rate", relevance: 0.94, href: "#renewal-email" },
    { id: "qbr-call", type: "call", title: "Quarterly check-in call (32 min)", system: "Aircall", person: "Marcus Lee", ...at(6), snippet: "Priya said the imaging sync issue is the one thing that would make them look elsewhere.", highlight: "imaging sync issue", relevance: 0.81 },
    { id: "inv-1042", type: "file", title: "Invoice #1042 · $3,200", system: "QuickBooks", person: "Accounts", ...at(48), snippet: "Status: overdue. Net 30, issued for October seats. Two reminders sent.", highlight: "overdue", relevance: 0.72, href: "#inv-1042" },
    { id: "expansion-email", type: "email", title: "Second location opening in March", system: "Gmail", person: "Priya Shah", ...at(12), snippet: "Our Riverside clinic opens March 3 and will need six more seats from day one.", highlight: "six more seats", relevance: 0.88, href: "#expansion-email" },
    { id: "ticket-8812", type: "record", title: "Ticket #8812: Imaging sync errors", system: "Senova Help Desk", person: "Dana Ortiz", ...at(9), snippet: "Reopened. Sync fails for files over 40 MB; fix scheduled for the next release.", highlight: "Reopened", relevance: 0.77 },
    { id: "inv-1088", type: "file", title: "Invoice #1088 · $3,200", system: "QuickBooks", person: "Accounts", ...at(18), snippet: "Status: paid in full, four days early.", highlight: "paid in full", relevance: 0.41, href: "#inv-1088" },
  ]
}

const DRAFTS: SummaryPoint[][] = [
  [
    { id: "renewal", text: "Renewal looks likely but price-sensitive: Priya wants a two-year term at the current rate if they can sign before Dec 15.", citations: ["renewal-email", "qbr-call"] },
    { id: "expansion", text: "Expansion is coming. A second clinic in Riverside opens March 3 and needs six more seats.", citations: ["expansion-email"] },
    { id: "billing", text: "Invoice #1042 ($3,200) is still overdue after two reminders; the November invoice was paid early.", citations: ["inv-1042", "inv-1088"] },
    { id: "risk", text: "The main risk is the reopened imaging sync ticket, which Priya called a reason to look elsewhere.", citations: ["ticket-8812", "qbr-call"] },
  ],
  [
    { id: "renewal", text: "Priya is ready to renew for two years at today's price, as long as the paperwork lands before Dec 15.", citations: ["renewal-email"] },
    { id: "risk", text: "Fix the imaging sync bug first: ticket #8812 is open again and came up on the last call.", citations: ["ticket-8812", "qbr-call"] },
    { id: "expansion", text: "Plan six extra seats for the Riverside clinic opening in March.", citations: ["expansion-email"] },
    { id: "billing", text: "Chase invoice #1042 ($3,200) before sending renewal terms; their other invoices are paid on time.", citations: ["inv-1042", "inv-1088"] },
  ],
]

export default function Example() {
  const [now] = React.useState(() => Date.now())
  const sources = React.useMemo(() => buildSources(now), [now])
  const [draft, setDraft] = React.useState(0)
  const points = React.useMemo(() => DRAFTS[draft % DRAFTS.length]!, [draft])

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-center gap-3 px-1">
        <Avatar name="Halcyon Dental" shape="square" size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold tracking-tight">Halcyon Dental Group</div>
          <div className="truncate text-xs text-muted-foreground">Account · 14 seats · Renews Dec 31</div>
        </div>
        <Badge variant="warning" size="sm" dot>At risk</Badge>
      </div>
      <AiSummaryCard
        subject="Last 60 days"
        points={points}
        sources={sources}
        generatedAt={now - 2 * 60_000}
        staleAfterDays={30}
        onRegenerate={() => {
          const next = draft + 1
          setDraft(next)
          return DRAFTS[next % DRAFTS.length]
        }}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};