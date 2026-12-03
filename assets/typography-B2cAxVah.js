var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { H1, H2, H3, H4, P, Lead, Large, Small, Muted, InlineCode, List, Eyebrow } from "@/components/ui/typography"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Typography",
  description: "A cohesive type scale: headings, lead, body, small, muted, inline code and lists that share one rhythm.",
  category: "Typography",
  tags: ["text", "heading", "h1", "paragraph", "type scale", "lead", "list"],
  agent: "Use H1–H4, P, Lead, Muted, Small, InlineCode and List for hand-built UI copy so spacing and tracking stay consistent. H1 \`display\` switches to the serif display face. For CMS/markdown HTML use Prose instead.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl gap-10 @2xl:grid-cols-[1fr_220px]">
      <article>
        <Eyebrow>Engineering · 6 min read</Eyebrow>
        <H1 className="mt-3">Shipping a calmer on-call</H1>
        <Lead className="mt-4">How we cut pages by 64% in one quarter without hiding a single real incident.</Lead>
        <H2 className="mt-10">Start with the noise</H2>
        <P>
          Every alert now carries an owner and a runbook. We tagged each one in <InlineCode>alerts.yaml</InlineCode> and
          deleted anything nobody could explain in a sentence.
        </P>
        <List>
          <li>Merge duplicate alerts that fire on the same symptom.</li>
          <li>Page only on user-facing impact; everything else goes to a queue.</li>
          <li>Review the noisiest five every Monday.</li>
        </List>
        <H3 className="mt-8">What we measured</H3>
        <P>Pages per week, time to acknowledge, and how often the runbook actually helped.</P>
      </article>
      <aside className="flex flex-col gap-5 border-t pt-6 @2xl:border-l @2xl:border-t-0 @2xl:pl-6 @2xl:pt-1">
        <div>
          <Muted>Pages per week</Muted>
          <Large className="mt-1 text-3xl">41 → 15</Large>
        </div>
        <div>
          <H4>Scale</H4>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-baseline justify-between"><span className="text-4xl font-semibold tracking-tight">Aa</span><Small className="text-muted-foreground">H1 · 48</Small></li>
            <li className="flex items-baseline justify-between"><span className="text-3xl font-semibold tracking-tight">Aa</span><Small className="text-muted-foreground">H2 · 30</Small></li>
            <li className="flex items-baseline justify-between"><span className="text-2xl font-semibold tracking-tight">Aa</span><Small className="text-muted-foreground">H3 · 24</Small></li>
            <li className="flex items-baseline justify-between"><span className="text-lg font-semibold">Aa</span><Small className="text-muted-foreground">H4 · 18</Small></li>
            <li className="flex items-baseline justify-between"><span className="text-[15px]">Aa</span><Small className="text-muted-foreground">Body · 15</Small></li>
          </ul>
        </div>
        <Muted>Updated Nov 24 by Priya Raman</Muted>
      </aside>
    </div>
  )
}
`;export{e as default};