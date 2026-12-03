var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Highlight } from "@/components/ui/highlight"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Highlight",
  description: "Marker-pen highlighted text that draws itself across the line when it scrolls into view.",
  category: "Typography",
  tags: ["marker", "emphasis", "mark", "underline", "animated text"],
  agent: "Wrap a key phrase in <Highlight>. color: yellow (default), primary, green, blue, pink. variant='underline' for a thick underline. Stagger several with delay. One or two per paragraph; it's a <mark>, so use it for genuinely highlighted text.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <h2 className="text-balance text-4xl font-semibold leading-tight tracking-tight">
        Close your books <Highlight delay={200}>in two days</Highlight>, not <Highlight color="pink" variant="underline" delay={900}>two weeks</Highlight>.
      </h2>
      <p className="text-[17px] leading-8 text-foreground/85">
        Ledgerly matches transactions automatically, so your team only reviews the exceptions.{" "}
        <Highlight color="green" delay={1400}>Teams reconcile 92% of entries without touching them</Highlight>, and every change is
        logged for audit. When something doesn&apos;t add up, you get <Highlight color="blue" delay={2000}>a plain-English explanation</Highlight> instead of a spreadsheet.
      </p>
      <div className="flex flex-wrap gap-3 text-sm">
        <Highlight animate={false}>yellow</Highlight>
        <Highlight animate={false} color="primary">primary</Highlight>
        <Highlight animate={false} color="green">green</Highlight>
        <Highlight animate={false} color="blue">blue</Highlight>
        <Highlight animate={false} color="pink">pink</Highlight>
        <Highlight animate={false} variant="underline" color="primary">underline</Highlight>
      </div>
    </div>
  )
}
`;export{e as default};