var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RotateCcw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { WordRise } from "@/components/ui/word-rise"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Word Rise",
  description: "A headline that rises in word by word, with an optional gradient accent phrase that reads as one sweep of colour.",
  category: "Signature",
  tags: ["headline", "hero", "text animation", "stagger", "gradient text", "entrance"],
  agent: "Use for the main hero headline: pure CSS, so it animates from server HTML before hydration. Props: text, accent (gradient phrase), after, as (h1/h2), stagger and delay in ms. Replay by changing key. For scroll-linked reveals use WordReveal; for typing use Typewriter.",
} satisfies Meta

export default function Example() {
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-[820px] flex-col items-center gap-8 text-center">
      <div key={run} className="flex flex-col items-center gap-5">
        <WordRise text="The UI library your" accent="agent already knows" className="max-w-3xl font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl" />
        <WordRise as="p" text="Ship the dashboard on Friday. Keep" accent="every line" after="of the source." delay={700} stagger={35} duration={0.7} className="max-w-xl text-lg text-muted-foreground" />
      </div>
      <Button variant="outline" size="sm" onPress={() => setRun((n) => n + 1)}>
        <RotateCcw /> Replay
      </Button>
    </div>
  )
}
`;export{e as default};