var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { PullQuote } from "@/components/ui/pull-quote"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pull Quote",
  description: "An editorial pull quote in three styles (hairline rules, an accent bar, large centred serif) with optional attribution and a Share quote action that copies the line.",
  category: "Typography",
  tags: ["pull quote", "quote", "editorial", "article", "blockquote", "share", "magazine"],
  agent: "Use inside long-form articles to lift one memorable line out of the body copy; use Blockquote for quotes that belong in the flow or testimonials. variant='rule' | 'accent' | 'large-serif'; attribution={{ name, role, avatar }} adds a figcaption (avatar true for initials or an image URL); shareable adds a copy action with inline feedback and onShare.",
} satisfies Meta

const p = "text-[15px] leading-7 text-foreground/80"

export default function Example() {
  return (
    <article className="mx-auto w-full max-w-[640px] py-4">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Field notes · 6 min read</p>
      <h2 className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-[34px]">What a year of night shifts taught us about clean buildings</h2>
      <p className={\`\${p} mt-5\`}>
        When Halcyon took on the Oakridge account, the brief was simple: lobbies spotless by 7 a.m., no residents tripping over carts. The hard part was everything the brief left out, from who refills the soap to what happens when the freight elevator is down.
      </p>

      <PullQuote shareable attribution={{ name: "Jamie Lee", role: "Property manager, Oakridge Residences", avatar: true }}>
        Residents never notice a clean lobby. They notice the one morning it isn't.
      </PullQuote>

      <p className={p}>
        So the crews stopped measuring hours and started measuring mornings. Every shift ends with six photos of the same six spots, and the supervisor signs off before anyone clocks out.
      </p>

      <PullQuote variant="accent" shareable attribution={{ name: "Tom Becker", role: "Night supervisor, Crew B" }}>
        The checklist got shorter and the buildings got cleaner. We cut eleven steps nobody could explain.
      </PullQuote>

      <p className={p}>
        Complaints fell by a third in the first quarter. More surprising, crew turnover halved: people stay when they can see their work land.
      </p>

      <PullQuote variant="large-serif" shareable attribution={{ name: "Dana Ortiz", role: "Founder, Halcyon Cleaning", avatar: true }}>
        A building tells you how it is cared for before anyone says a word.
      </PullQuote>
    </article>
  )
}
`;export{e as default};