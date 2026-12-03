var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Blockquote } from "@/components/ui/blockquote"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Blockquote",
  description: "Quotations in four styles, from a quiet inline quote to a large editorial pull quote with attribution.",
  category: "Typography",
  tags: ["quote", "pull quote", "testimonial", "citation", "callout"],
  agent: "Use variant='pull' for one standout quote in an article or landing page, 'card' for testimonials, 'accent' for a tinted callout, default inside body copy. Pass author and source for a semantic figcaption; cite for the source URL.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-12 py-4">
      <Blockquote variant="pull" author="Maya Okafor" source="Head of Design, Lumen">
        The best interface is the one that gets out of the way the moment you know what you want.
      </Blockquote>
      <div className="grid gap-6 @2xl:grid-cols-2">
        <Blockquote variant="card" author="Daniel Brooks" source="CTO, Northwind">
          We replaced three internal dashboards in a week. Our support team noticed before engineering did.
        </Blockquote>
        <div className="flex flex-col justify-center gap-6">
          <Blockquote author="Ursula K. Le Guin">
            The only thing that makes life possible is permanent, intolerable uncertainty.
          </Blockquote>
          <Blockquote variant="accent">
            Heads up: API keys created before March rotate automatically on December 1.
          </Blockquote>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};