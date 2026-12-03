var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Citation, SourcesList, type CitationSource } from "@/components/ui/citation"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Citation",
  description: "Inline numbered source chips with a hover card (site, title, date, supporting quote), plus a matching sources list as cards or rows.",
  category: "AI",
  tags: ["sources", "references", "footnote", "grounding", "rag", "search", "llm"],
  agent: "Use in answers grounded on documents or web results. Put <Citation index source/> right after the claim it supports; numbers must match the order in <SourcesList sources/> below the answer. Give each source a \`snippet\` quoting the supporting text. For a single link preview use HoverCard.",
} satisfies Meta

const SOURCES: CitationSource[] = [
  { title: "Heat pumps in cold climates: field results from 2,400 homes", url: "https://fieldnote.io/research/cold-climate-heat-pumps", site: "fieldnote.io", date: "Feb 2026", snippet: "Median seasonal efficiency stayed above 2.4 even in zones where winter lows reach −20 °C." },
  { title: "What a heat pump really costs to run", url: "https://halcyonenergy.org/guides/running-costs", site: "halcyonenergy.org", date: "Oct 2025", snippet: "Households switching from oil saved $1,050 a year on average; from gas, savings were closer to $300." },
  { title: "Federal and state rebates for home electrification", url: "https://orbit-climate.com/rebates", site: "orbit-climate.com", date: "Jan 2026", snippet: "A 30% tax credit up to $2,000 applies to qualifying air-source heat pumps installed through 2032." },
  { title: "Sizing guide: Manual J load calculations for installers", url: "https://lumenhvac.com/learn/manual-j", site: "lumenhvac.com", date: "Aug 2025" },
]

export default function Example() {
  const [variant, setVariant] = React.useState<"cards" | "list">("cards")
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <p className="text-[15px] leading-relaxed">
        Yes, a cold-climate heat pump will work in Minneapolis. Modern units keep heating efficiently well below freezing
        <Citation index={1} source={SOURCES[0]} />, and coming from oil you would likely save around $1,000 a year
        <Citation index={2} source={SOURCES[1]} />. A federal credit covers 30% of the cost, up to $2,000
        <Citation index={3} source={SOURCES[2]} showSite />. Ask the installer for a room-by-room load calculation so the unit isn't oversized
        <Citation index={4} source={SOURCES[3]} />.
      </p>
      <div className="flex flex-col gap-2">
        <SegmentedControl size="sm" aria-label="Sources layout" value={variant} onChange={(v) => setVariant(v as "cards" | "list")} className="self-end">
          <SegmentedControlItem value="cards">Cards</SegmentedControlItem>
          <SegmentedControlItem value="list">List</SegmentedControlItem>
        </SegmentedControl>
        <SourcesList sources={SOURCES} variant={variant} />
      </div>
    </div>
  )
}
`;export{e as default};