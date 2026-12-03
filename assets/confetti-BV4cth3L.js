var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { PartyPopper, Rocket, Sparkles } from "@/components/ui/icons"
import { ConfettiButton, fire, fireworks, sideCannons } from "@/components/ui/confetti"
import * as React from "react"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Confetti",
  description: "Canvas confetti with physics, theme-coloured pieces and presets: burst, side cannons and fireworks.",
  category: "Motion",
  tags: ["celebration", "party", "success", "canvas", "burst", "fireworks"],
  agent: "Call fire(options) from any handler (returns a Promise when done), or use <ConfettiButton> to burst from the pressed button. Presets: sideCannons(), fireworks(ms). Options: particleCount, spread, angle, origin {x,y}, colors, shapes, scalar. Skipped under reduced motion. Reserve for real wins.",
} satisfies Meta

export default function Example() {
  const [last, setLast] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-8 text-center">
      <div className="flex flex-col items-center rounded-2xl border bg-card px-10 py-8 shadow-md">
        <span className="flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
          <Rocket className="size-6" />
        </span>
        <h3 className="mt-4 text-xl font-semibold tracking-tight">Your first deploy is live</h3>
        <p className="mt-1 text-sm text-muted-foreground">northwind-web.vercel.app is serving traffic in 3 regions.</p>
        <ConfettiButton className="mt-5" variant="gradient">
          <PartyPopper /> Celebrate
        </ConfettiButton>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onPress={() => { setLast("Burst"); void fire({ particleCount: 160, spread: 90 }) }}>Burst</Button>
        <Button variant="outline" onPress={() => { setLast("Side cannons"); void sideCannons() }}>Side cannons</Button>
        <Button variant="outline" onPress={() => { setLast("Fireworks"); void fireworks(2400) }}><Sparkles /> Fireworks</Button>
        <Button variant="outline" onPress={() => { setLast("Gold"); void fire({ shapes: ["circle"], scalar: 1.6, particleCount: 60, colors: ["var(--warning)", "var(--chart-4)"] }) }}>Gold</Button>
      </div>
      <p className="-mt-5 h-4 text-xs text-muted-foreground" aria-live="polite">{last ? \`\${last} fired\` : ""}</p>
    </div>
  )
}
`;export{e as default};