var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Grain } from "@/components/ui/grain"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Grain",
  description: "A subtle animated film-grain overlay from SVG noise that gives flat gradients a tactile, printed feel.",
  category: "Signature",
  tags: ["noise", "film grain", "texture", "overlay", "gradient", "background"],
  agent: "Put <Grain/> last inside any relative surface (it ignores pointer events and inherits the radius), or fixed for the whole page. opacity 0.06-0.2 is the useful range; animate jitters it like film (off for reduced motion); frequency sets fineness. Pair with gradients, Aurora or RibbonBackdrop.",
} satisfies Meta

export default function Example() {
  const [amount, setAmount] = React.useState(18)
  const [moving, setMoving] = React.useState(true)
  return (
    <div className="flex w-full max-w-[820px] flex-col gap-6">
      <div className="grid grid-cols-2 gap-4">
        {[false, true].map((on) => (
          <div key={String(on)} className="relative isolate flex h-56 flex-col justify-end overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_10%_10%,var(--brand-to),transparent_60%),radial-gradient(90%_90%_at_90%_80%,var(--chart-5),transparent_60%),linear-gradient(135deg,var(--brand-from),var(--primary))] p-4 text-white shadow-md @lg:p-5">
            <div className="text-xs font-medium tracking-wide uppercase opacity-80">{on ? "With grain" : "Without"}</div>
            <div className="mt-1 font-display text-2xl leading-tight @lg:text-3xl">Halcyon Winter Edit</div>
            {on ? <Grain opacity={amount / 100} animate={moving} className="mix-blend-overlay dark:mix-blend-soft-light" /> : null}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4 rounded-xl border bg-card px-5 py-4 @md:flex-row @md:items-end @md:gap-8">
        <Slider label="Grain strength" value={amount} onChange={(v) => setAmount(v as number)} minValue={0} maxValue={40} formatOptions={{ style: "unit", unit: "percent" }} className="w-full @md:flex-1" />
        <Switch isSelected={moving} onChange={setMoving}>Film jitter</Switch>
      </div>
    </div>
  )
}
`;export{e as default};