var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Annotation } from "@/components/ui/annotation"
import { ReactiveWordmark } from "@/components/ui/reactive-wordmark"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Reactive Wordmark",
  description: "A big brand wordmark whose letters thin and narrow as the cursor comes near, with one gradient sliced across them.",
  category: "Signature",
  tags: ["wordmark", "logo", "variable font", "cursor", "hero", "typography", "brand"],
  agent: "Use once, as the brand band at the foot of a hero or a footer. Needs a variable font with wght (and ideally wdth) axes: pass fontFamily (defaults to the theme display font). Key props: text, weight and width ranges, radius, gradient (false for solid ink). Size it with a text-[..] class. For headlines use WordRise.",
} satisfies Meta

const WORDS = ["Senova", "Lumen", "Orbit"]

export default function Example() {
  const [word, setWord] = React.useState("Senova")
  // The note sits to the right of the control when the box has room for it, above it otherwise.
  const boxRef = React.useRef<HTMLDivElement>(null)
  const [wide, setWide] = React.useState(true)
  React.useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWide(e!.contentRect.width >= 680))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={boxRef} className={\`flex w-full max-w-[860px] flex-col items-center gap-6 \${wide ? "py-6" : "pb-6 pt-28"}\`}>
      <Annotation label={"pick a word, then bring\\nyour cursor closer"} placement={wide ? "right" : "top"} tilt={-3} offset={6}>
        <SegmentedControl aria-label="Wordmark" value={word} onChange={setWord}>
          {WORDS.map((w) => <SegmentedControlItem key={w} value={w}>{w}</SegmentedControlItem>)}
        </SegmentedControl>
      </Annotation>
      <ReactiveWordmark key={word} text={word.toUpperCase()} fontFamily="'Bricolage Grotesque', var(--font-sans)" className="w-full text-[clamp(3rem,23cqw,10.5rem)]" fade />
      <p className="max-w-md text-center text-sm text-muted-foreground">Weight and width follow the cursor letter by letter, on a spring. Screen readers hear one word.</p>
    </div>
  )
}
`;export{e as default};