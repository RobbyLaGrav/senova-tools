var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Sparkles } from "@/components/ui/icons"
import { BorderBeam } from "@/components/ui/border-beam"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Border Beam",
  description: "A light that travels around a card's border, inheriting its radius. Stack two for a richer trail.",
  category: "Motion",
  tags: ["border", "glow", "beam", "highlight", "animated border", "card"],
  agent: "Place <BorderBeam /> as the last child of a \`relative\` rounded element. size (beam length), duration (s per lap), delay (negative to offset a second beam), colorFrom/colorTo, borderWidth, reverse. Use on one featured card, e.g. the recommended pricing plan.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="relative w-80 rounded-2xl border bg-card p-6 shadow-md">
        <div className="flex items-center justify-between">
          <p className="font-semibold tracking-tight">Pro</p>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Most popular</span>
        </div>
        <p className="mt-4 text-4xl font-semibold tracking-tight">$24<span className="text-base font-normal text-muted-foreground"> / seat / mo</span></p>
        <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
          <li>Unlimited projects and guests</li>
          <li>Advanced automations</li>
          <li>Priority support, 4h response</li>
        </ul>
        <Button className="mt-6 w-full" onPress={() => toast.success("You're on Pro", { description: "$24 per seat, billed monthly. Advanced automations are unlocked." })}>Upgrade to Pro</Button>
        <BorderBeam duration={8} size={120} />
        <BorderBeam duration={8} size={120} delay={-4} colorFrom="var(--chart-2)" colorTo="var(--chart-3)" />
      </div>
      <div className="relative flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-xs">
        <Sparkles className="size-4 text-primary" />
        Introducing Copilot for Sheets
        <BorderBeam size={40} duration={5} borderWidth={1.5} />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};