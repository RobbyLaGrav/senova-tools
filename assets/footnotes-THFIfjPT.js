var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { FootnoteRef, Footnotes, FootnotesProvider } from "@/components/ui/footnotes"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Footnotes",
  description: "Accessible footnotes: superscript numbers assigned in document order, a hover or focus preview of each note, and jump-to-note with a ↩ link back that only scrolls the article's own box.",
  category: "Typography",
  tags: ["footnote", "endnote", "citation", "reference", "sidenote", "article", "notes"],
  agent: "Wrap the article in <FootnotesProvider>, place <FootnoteRef id note> after the cited words (reuse an id to cite the same note again) and <Footnotes title> at the end. Numbers come from the order refs appear. Pressing a ref focuses its note; ↩ returns to the ref it came from. Use Citation for source chips in AI answers instead.",
} satisfies Meta

const p = "text-[15px] leading-7 text-foreground/80"

export default function Example() {
  return (
    <div className="w-full max-w-[640px] overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b px-5 py-2.5 text-xs text-muted-foreground">
        <span>Lumen Journal · Operations</span>
        <span className="tabular-nums">4 min read</span>
      </div>
      <FootnotesProvider className="max-h-[440px] overflow-y-auto px-5 pb-6 pt-5 sm:px-8">
        <article>
          <h2 className="font-display text-[28px] leading-tight tracking-tight">Why we moved the morning shift to 5:30</h2>
          <p className={\`\${p} mt-4\`}>
            For two years our crews started at 6:30, which left barely half an hour between the last mop and the first resident
            <FootnoteRef id="survey" note="From 412 resident badge swipes logged across North Tower and Garden Court, October 2026." />{" "}
            walking through the lobby. Floors were still wet, carts were still out, and the complaints followed.
          </p>
          <p className={\`\${p} mt-4\`}>
            Moving the start an hour earlier was not free. Night differential pay begins at 5:00 in our contracts
            <FootnoteRef id="pay" note="Section 4.3 of the 2026 crew agreement: a 12% premium for hours worked between 22:00 and 06:00." />,
            so every early hour costs more. We offset it by trimming the evening walk-through, which had overlapped with the day porter for years.
          </p>
          <p className={\`\${p} mt-4\`}>
            The result after one quarter: lobby complaints down 34%, and floor scores in the resident survey
            <FootnoteRef id="survey" note="From 412 resident badge swipes logged across North Tower and Garden Court, October 2026." />{" "}
            up from 3.6 to 4.4 out of 5. Crew B asked to keep the new hours
            <FootnoteRef id="crew" note={<>Vote held on November 14; 9 of 11 crew members chose the 5:30 start. Notes are in the <em>Crew B</em> folder.</>} />{" "}
            when the trial ended.
          </p>
          <p className={\`\${p} mt-4\`}>
            We will roll the change out to the two remaining buildings in January, after the holiday schedule settles.
          </p>
        </article>
        <Footnotes />
      </FootnotesProvider>
    </div>
  )
}
`;export{e as default};