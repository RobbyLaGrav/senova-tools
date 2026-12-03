var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { RibbonBackdrop } from "@/components/ui/ribbon-backdrop"
import { Toaster, toast } from "@/components/ui/toast"
import { WordRise } from "@/components/ui/word-rise"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Ribbon Backdrop",
  description: "Soft glossy silk ribbons drawn by a tiny WebGL shader in the theme's brand colours, drifting slowly behind a hero.",
  category: "Signature",
  tags: ["webgl", "shader", "gradient", "hero background", "silk", "ribbon", "backdrop", "brand"],
  agent: "Use as the background of one hero or launch section; content goes in children. Colours default to the brand tokens; pass colors (4 stops, dark to light) to recolour, speed to calm it, calmCenter to keep text readable. Has a CSS gradient fallback without WebGL and a still frame for reduced motion. For a lighter CSS-only backdrop use Aurora.",
} satisfies Meta

export default function Example() {
  return (
    <RibbonBackdrop className="w-full max-w-[880px] rounded-2xl border shadow-sm" contentClassName="flex min-h-[400px] flex-col items-center justify-center px-6 py-14 text-center">
      <span className="rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">Fieldnote 3.0 is live</span>
      <WordRise text="Notes that write" accent="themselves." className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] tracking-tight @sm:text-5xl @xl:text-6xl" />
      <p className="mt-4 max-w-lg text-[15px] text-muted-foreground">Record a meeting, get the decisions, owners and dates. Fieldnote files them where your team already works.</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <MagneticButton variant="gradient" size="lg" className="rounded-full" onPress={() => toast.success("Workspace created", { description: "Fieldnote is ready at fieldnote.app/acme." })}>
          Start for free <ArrowRight />
        </MagneticButton>
        <Button variant="outline" size="lg" className="rounded-full bg-background/60 backdrop-blur" onPress={() => toast("Demo booked", { description: "Thursday, 10:30. A calendar invite is on its way." })}>
          Book a demo
        </Button>
      </div>
      <p className="mt-4 font-hand text-lg text-muted-foreground">no card needed. cancel any time.</p>
      <Toaster />
    </RibbonBackdrop>
  )
}
`;export{e as default};