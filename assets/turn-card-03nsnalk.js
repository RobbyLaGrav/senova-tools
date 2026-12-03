var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CarDisplay } from "@/components/ui/car-display"
import { TurnCard, TurnGlyph, type TurnKind } from "@/components/ui/turn-card"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Turn Card",
  description: "The next-turn card for a drive-mode screen: one big arrow, the distance in large figures, the road, lane hints, a smaller \\"then\\" step and an arrival strip. Eight hand-drawn manoeuvre arrows on one grid; the whole card reads as one sentence to screen readers.",
  category: "Mobile",
  tags: ["mobile", "car", "drive mode", "navigation", "directions", "turn by turn", "maneuver", "eta", "lanes", "map", "automotive"],
  agent: "\`<TurnCard turn=\\"left\\" distance=\\"400 ft\\" road=\\"Maple Ave\\" then={{ turn: 'right', label: 'then right on Elm St' }} lanes={[true, true, false]} arrival={{ time: '9:24', minutes: 12, distance: '4.1 mi' }} />\`. turn: straight | left | right | slight-left | slight-right | u-turn | roundabout (with \`exit\`) | arrive. \`TurnGlyph\` draws just the arrow. Sits over a map on the side of a CarDisplay; it shows directions you already have, it does not route.",
} satisfies Meta

const ROUTE: { turn: TurnKind; distance: string; road: string; exit?: number; lanes?: boolean[] }[] = [
  { turn: "left", distance: "400 ft", road: "Maple Ave", lanes: [true, true, false] },
  { turn: "roundabout", distance: "0.3 mi", road: "Cedar Circle", exit: 2 },
  { turn: "slight-right", distance: "1.1 mi", road: "Route 9 North", lanes: [false, true, true] },
  { turn: "arrive", distance: "200 ft", road: "Harper residence, on the right" },
]

export default function Example() {
  const [i, setI] = React.useState(0)
  const step = ROUTE[i]
  const next = ROUTE[i + 1]
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <CarDisplay title="Directions" time="9:12" width={640}>
        <div className="relative size-full bg-[repeating-linear-gradient(35deg,transparent_0_38px,oklch(0.5_0.01_250/.12)_38px_40px),repeating-linear-gradient(125deg,transparent_0_58px,oklch(0.5_0.01_250/.1)_58px_60px)]">
          <svg viewBox="0 0 400 220" aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
            <path d="M330 230 C 320 160 300 140 250 120 S 160 80 120 20" className="fill-none stroke-primary" strokeWidth="9" strokeLinecap="round" />
            <circle cx="322" cy="190" r="9" className="fill-background stroke-primary" strokeWidth="4" />
          </svg>
          <TurnCard
            className="absolute left-[2cqw] top-[2cqw] w-[44%]"
            turn={step.turn}
            distance={step.distance}
            road={step.road}
            exit={step.exit}
            lanes={step.lanes}
            then={next ? { turn: next.turn, label: \`then \${next.road}\` } : undefined}
            arrival={{ time: "9:24", minutes: 12 - i * 3, distance: \`\${(4.1 - i * 1.2).toFixed(1)} mi\` }}
          />
        </div>
      </CarDisplay>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" size="sm" isDisabled={i === 0} onPress={() => setI(i - 1)}>Previous step</Button>
        <Button size="sm" isDisabled={i === ROUTE.length - 1} onPress={() => setI(i + 1)}>Next step</Button>
        <span className="ml-2 flex gap-1.5 text-muted-foreground">{(["straight", "left", "right", "slight-left", "slight-right", "u-turn", "roundabout", "arrive"] as TurnKind[]).map((t) => <TurnGlyph key={t} turn={t} className="size-5" />)}</span>
      </div>
    </div>
  )
}
`;export{e as default};