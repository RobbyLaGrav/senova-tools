var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ConfidenceMeter, type ConfidenceFactor } from "@/components/ui/confidence-meter"
import { AssistantMark } from "@/components/ui/provenance-tag"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Confidence Meter",
  description: "How sure the assistant is about a claim, and why: a small low/medium/high segmented meter with a label and a popover of the factors that raised or lowered it, inline inside a sentence or as a block row.",
  category: "AI",
  tags: ["confidence", "certainty", "uncertainty", "ai answer", "trust", "explainability", "evidence", "assistant"],
  agent: "Use next to any assistant claim a person might act on (a fact, a forecast, a match). Pass \`level\` (low | medium | high) or a 0-1 \`value\`, \`factors\` ({ label, effect: \\"raises\\" | \\"lowers\\", detail }) and a one-line \`description\`. \`mode=\\"inline\\"\` sits inside a sentence; \`mode=\\"block\\"\` (optionally \`showFactors\`) suits a side panel. Use Citation for sources and Provenance Tag for who did something.",
} satisfies Meta

type Claim = { id: string; value: number; text: React.ReactNode; description: string; factors: ConfidenceFactor[]; footer: string }

const CLAIMS: Claim[] = [
  {
    id: "paid",
    value: 0.96,
    text: <>Invoice <span className="font-mono text-[12.5px]">INV-2041</span> for $4,820 was paid in full on November 18</>,
    description: "The payment record, amount and invoice number all line up.",
    footer: "Checked against QuickBooks and Gmail at 09:41",
    factors: [
      { label: "Matches a QuickBooks payment", effect: "raises", detail: "Nov 18 · ACH · $4,820.00" },
      { label: "Amount and invoice number match exactly", effect: "raises" },
      { label: "Jamie Lee's email confirms the transfer", effect: "raises", detail: "Nov 18, 4:12 pm" },
    ],
  },
  {
    id: "renew",
    value: 0.64,
    text: <>Oakridge will probably renew the cleaning contract in March</>,
    description: "Good history, but two recent signals point the other way.",
    footer: "Based on 2 years of contracts and 14 emails",
    factors: [
      { label: "Renewed on time in 2024 and 2025", effect: "raises" },
      { label: "Opened the renewal reminder twice", effect: "raises", detail: "Nov 24 and Nov 26" },
      { label: "Asked about a cheaper plan on November 20", effect: "lowers" },
      { label: "Their facilities manager changed in October", effect: "lowers", detail: "Priya Nair replaced Tom Reyes" },
    ],
  },
  {
    id: "units",
    value: 0.32,
    text: <>They want 14 units deep-cleaned before December 15</>,
    description: "Only one old call note says 14; the schedule says otherwise.",
    footer: "Ask Jamie to confirm before you quote",
    factors: [
      { label: "Mentioned in a call note by Dana Ortiz", effect: "raises", detail: "Oct 23" },
      { label: "The note is five weeks old", effect: "lowers" },
      { label: "Only 9 units are on the December schedule", effect: "lowers" },
      { label: "No written request from Oakridge", effect: "lowers" },
    ],
  },
]

export default function Example() {
  const [mode, setMode] = React.useState<"inline" | "block">("inline")

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Press a label to see why.</p>
        <SegmentedControl size="sm" aria-label="Display" value={mode} onChange={(v) => setMode(v as "inline" | "block")}>
          <SegmentedControlItem value="inline">Inline</SegmentedControlItem>
          <SegmentedControlItem value="block">Block</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <article className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        <div className="flex items-start gap-3 border-b bg-muted/30 px-4 py-3">
          <Avatar name="Dana Ortiz" size="sm" />
          <p className="pt-1 text-[13.5px]">Where do we stand with Oakridge Property Group before Monday's call?</p>
        </div>

        <div className="flex flex-col gap-3 px-4 py-4">
          <div className="flex items-center gap-2 text-xs">
            <AssistantMark size={18} />
            <span className="font-medium text-info">Assistant</span>
            <span className="text-muted-foreground">· 3 claims, each with how sure it is</span>
          </div>

          {mode === "inline" ? (
            <ul key="inline" className="flex animate-fade-in flex-col gap-2.5 pl-1 text-[14px] leading-7">
              {CLAIMS.map((c) => (
                <li key={c.id} className="flex gap-2.5">
                  <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full bg-foreground/30" />
                  <p>
                    {c.text}{" "}
                    <ConfidenceMeter mode="inline" value={c.value} description={c.description} factors={c.factors} footer={c.footer} />
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <ul key="block" className="flex animate-fade-in flex-col gap-2.5">
              {CLAIMS.map((c) => (
                <li key={c.id} className="rounded-xl border bg-background px-4 py-3">
                  <p className="mb-2.5 text-[14px] font-medium leading-snug">{c.text}</p>
                  <ConfidenceMeter mode="block" value={c.value} description={c.description} factors={c.factors} footer={c.footer} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </div>
  )
}
`;export{e as default};