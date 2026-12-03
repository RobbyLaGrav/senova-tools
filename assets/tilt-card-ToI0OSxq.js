var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Headphones } from "@/components/ui/icons"
import { TiltCard } from "@/components/ui/tilt-card"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tilt Card",
  description: "A 3D card that tilts toward the pointer with a moving glare and springs back when you leave.",
  category: "Motion",
  tags: ["3d", "parallax", "hover", "perspective", "glare", "card"],
  agent: "Wrap showcase content (a credit card, product shot, ticket). maxTilt degrees, scale on hover, glare, perspective. Children can pop out with [transform:translateZ(40px)]. Size it with className; style the surface with innerClassName.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <TiltCard className="h-52 w-80" innerClassName="border-0 bg-gradient-to-br from-brand-from to-brand-to text-white shadow-xl shadow-brand-to/30">
        <div className="flex h-full flex-col justify-between p-6 [transform:translateZ(40px)]">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold tracking-tight">Lumen</span>
            <span className="h-8 w-11 rounded-md bg-white/25 ring-1 ring-white/40" />
          </div>
          <div>
            <p className="whitespace-nowrap font-mono text-[17px] tracking-[0.12em]">4821 •••• •••• 0937</p>
            <div className="mt-3 flex justify-between text-xs uppercase tracking-wider text-white/80">
              <span>Ada Nwosu</span>
              <span>09/29</span>
            </div>
          </div>
        </div>
      </TiltCard>
      <TiltCard maxTilt={8} className="w-64">
        <div className="p-5">
          <div className="flex h-32 items-center justify-center rounded-xl bg-gradient-to-br from-chart-2/25 to-chart-5/25 [transform:translateZ(30px)]">
            <Headphones className="size-14 text-foreground/70" strokeWidth={1.5} />
          </div>
          <div className="mt-4 [transform:translateZ(20px)]">
            <p className="font-semibold tracking-tight">Halcyon Studio Pro</p>
            <p className="text-sm text-muted-foreground">Adaptive noise cancelling</p>
            <p className="mt-3 text-lg font-semibold">$349</p>
          </div>
        </div>
      </TiltCard>
    </div>
  )
}
`;export{e as default};