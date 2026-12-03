var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Truncate } from "@/components/ui/truncate"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Truncate",
  description: "Clamp text to any number of lines with an ellipsis, a full-text tooltip and an animated Show more toggle.",
  category: "Typography",
  tags: ["line clamp", "ellipsis", "read more", "show more", "overflow", "expand"],
  agent: "Wrap long text: <Truncate lines={3}>. The toggle only appears when text actually overflows. lines={1} for single-line truncation (tables, list rows). expandable={false} to only clamp. Controlled via expanded/onExpandedChange.",
} satisfies Meta

const review =
  "We moved our whole support operation over in a weekend. The import kept every tag and macro, the shared inbox finally feels fast, and the reporting answers the questions our COO actually asks on Monday mornings. The only thing we miss is the old keyboard shortcut for snoozing, and the team shipped a fix for that two days after we asked. Honestly the best migration we have done in years."

export default function Example() {
  return (
    <div className="grid w-full max-w-3xl gap-6 @2xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
          <span className="min-w-0 font-semibold">Renata Silva · Head of Support, Halcyon</span>
          <span className="text-warning">★★★★★</span>
        </div>
        <Truncate lines={3}>{review}</Truncate>
      </div>
      <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Recent files</p>
        {[
          "Q4-board-update-final-v3-with-appendix-and-financial-model.pdf",
          "brand-guidelines-2026-revision-for-partner-agencies.fig",
          "notes.md",
        ].map((f) => (
          <div key={f} className="flex items-center gap-2 text-sm">
            <span className="size-2 shrink-0 rounded-full bg-primary/60" />
            <Truncate lines={1} expandable={false} className="min-w-0 text-sm leading-6">{f}</Truncate>
          </div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};