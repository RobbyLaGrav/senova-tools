var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Check, Coffee, Pause, Repeat, Truck } from "@/components/ui/icons"
import { Radio, RadioGroup } from "react-aria-components"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Subscription picker: plan, size and cadence",
  description: "A subscribe-and-save product picker: one-time vs subscription, roast profile cards, bag size, delivery cadence and grind, with a live per-delivery price, savings and first-ship date.",
  category: "E-commerce",
  tags: ["ecommerce", "subscription", "subscribe and save", "pricing", "plan picker", "coffee", "recurring"],
  agent: "Use on a consumable product page or /subscribe. Replace ROASTS, SIZES and CADENCES. Price = size price × (1 − discount) for subscriptions; wire Subscribe to your billing provider.",
  height: 920,
} satisfies Meta

const ROASTS = [
  { id: "bright", title: "Bright & fruity", description: "Ethiopia, Kenya · berry, citrus, floral", hue: 20, badge: undefined },
  { id: "balanced", title: "Balanced", description: "Colombia, Guatemala · caramel, apple, cocoa", hue: 50, badge: "Most popular" },
  { id: "rich", title: "Rich & chocolatey", description: "Brazil, Sumatra · dark chocolate, molasses", hue: 30, badge: undefined },
]
const SIZES = [{ id: "250", label: "250 g", cups: "~17 cups", price: 16 }, { id: "500", label: "500 g", cups: "~34 cups", price: 29 }, { id: "1000", label: "1 kg", cups: "~68 cups", price: 52 }]
const CADENCES = [{ id: "1", label: "Every week" }, { id: "2", label: "Every 2 weeks" }, { id: "4", label: "Every 4 weeks" }]
const GRINDS = ["Whole bean", "Espresso", "Pour-over", "French press"]
const DISCOUNT = 0.15
const GRIND_NOTES: Record<string, string> = { "Whole bean": "Stays fresh longest. Grind just before you brew.", Espresso: "Fine, for espresso machines and moka pots.", "Pour-over": "Medium-fine, for V60, Kalita and Chemex.", "French press": "Coarse, for French press and cold brew." }

export default function CommercePricingSubscriptionBox() {
  const [mode, setMode] = React.useState("sub")
  const [roast, setRoast] = React.useState("balanced")
  const [size, setSize] = React.useState("500")
  const [cadence, setCadence] = React.useState("2")
  const [grind, setGrind] = React.useState("Whole bean")
  const [done, setDone] = React.useState(false)
  const [grindPicked, setGrindPicked] = React.useState(false)
  const s = SIZES.find((x) => x.id === size)!
  const sub = mode === "sub"
  const each = sub ? s.price * (1 - DISCOUNT) : s.price
  const perMonth = sub ? (each * 4.33) / Number(cadence) : each
  const r = ROASTS.find((x) => x.id === roast)!

  return (
    <section className="min-h-[920px] bg-background px-4 py-12 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl transition-colors duration-500" style={{ background: \`radial-gradient(circle at 50% 40%, oklch(0.95 0.04 \${r.hue}), oklch(0.78 0.09 \${r.hue}))\` }}>
            <div className="relative h-[62%] w-[44%] rounded-t-[28px] rounded-b-2xl shadow-2xl transition-colors duration-500" style={{ background: \`oklch(0.32 0.05 \${r.hue})\` }}>
              <div className="absolute inset-x-0 top-0 h-6 rounded-t-[28px] bg-black/20" />
              <div className="absolute inset-x-[12%] top-[28%] rounded-xl bg-[oklch(0.96_0.02_85)] p-3 text-center text-neutral-900">
                <div className="font-display text-lg leading-tight">Orbit</div>
                <div className="mt-1 text-[10px] font-medium uppercase tracking-widest text-neutral-600">{r.title}</div>
                <div className="mt-2 text-[10px] text-neutral-500">{s.label} · {grind}</div>
              </div>
            </div>
            {sub ? <Badge className="absolute left-5 top-5 bg-white/90 text-neutral-900" variant="outline"><Repeat /> Ships every {cadence === "1" ? "week" : \`\${cadence} weeks\`}</Badge> : null}
          </div>
          <ul className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <li className="rounded-xl border p-3"><Truck className="mx-auto mb-1 size-4" />Free shipping on subs</li>
            <li className="rounded-xl border p-3"><Pause className="mx-auto mb-1 size-4" />Skip or pause anytime</li>
            <li className="rounded-xl border p-3"><Coffee className="mx-auto mb-1 size-4" />Roasted to order</li>
          </ul>
        </div>

        <div className="flex flex-col gap-7">
          <div>
            <p className="text-sm font-medium text-primary">Orbit Coffee Club</p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight">Fresh coffee, on your schedule</h2>
            <p className="mt-2 text-muted-foreground">Pick a roast profile and we’ll rotate single origins from our current harvest.</p>
          </div>

          <SegmentedControl aria-label="Purchase type" value={mode} onChange={setMode} fullWidth size="lg">
            <SegmentedControlItem value="once">One-time · \${s.price}</SegmentedControlItem>
            <SegmentedControlItem value="sub">Subscribe · save 15%</SegmentedControlItem>
          </SegmentedControl>

          <RadioCards label="Roast profile" value={roast} onChange={setRoast} columns={3}>
            {ROASTS.map((x) => (
              <RadioCard key={x.id} value={x.id} title={x.title} description={x.description} badge={x.badge} icon={<span className="size-4 rounded-full" style={{ background: \`oklch(0.5 0.1 \${x.hue})\` }} />} />
            ))}
          </RadioCards>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Bag size</span>
            <RadioGroup aria-label="Bag size" value={size} onChange={setSize} orientation="horizontal" className="grid grid-cols-3 gap-3">
              {SIZES.map((x) => (
                <Radio key={x.id} value={x.id} className="flex cursor-default flex-col items-center rounded-xl border p-3 text-center outline-none transition-colors data-[hovered]:border-foreground/30 data-[selected]:border-primary data-[selected]:bg-primary/[0.05] data-[selected]:shadow-[0_0_0_1px_var(--color-primary)] data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  <span className="font-semibold">{x.label}</span>
                  <span className="text-xs text-muted-foreground">{x.cups}</span>
                  <span className="mt-1 text-sm tabular-nums">{sub ? <><span className="mr-1 text-xs text-muted-foreground line-through">\${x.price}</span>\${(x.price * (1 - DISCOUNT)).toFixed(2)}</> : \`$\${x.price}\`}</span>
                </Radio>
              ))}
            </RadioGroup>
          </div>

          {sub ? (
            <div className="flex animate-fade-in flex-col gap-2">
              <span className="text-sm font-medium">Delivery</span>
              <SegmentedControl aria-label="Delivery cadence" value={cadence} onChange={setCadence} fullWidth>
                {CADENCES.map((c) => <SegmentedControlItem key={c.id} value={c.id}>{c.label}</SegmentedControlItem>)}
              </SegmentedControl>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Grind</span>
            <div className="flex flex-wrap gap-2">
              {GRINDS.map((g) => (
                <Button key={g} size="sm" variant="outline" onPress={() => { setGrind(g); setGrindPicked(true) }} aria-pressed={grind === g} className={cn("rounded-full", grind === g && "border-foreground bg-foreground text-background data-[hovered]:bg-foreground/90 data-[hovered]:text-background")}>{g}</Button>
              ))}
            </div>
            {grindPicked ? <p className="animate-fade-in text-xs text-muted-foreground">{GRIND_NOTES[grind]}</p> : null}
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="text-sm text-muted-foreground">{sub ? "Per delivery" : "Total"}</div>
                <div className="text-3xl font-semibold tabular-nums tracking-tight">\${each.toFixed(2)}</div>
              </div>
              {sub ? (
                <div className="text-right text-sm">
                  <div className="font-medium text-success">You save \${(s.price - each).toFixed(2)} each time</div>
                  <div className="text-muted-foreground">≈ \${perMonth.toFixed(2)} / month</div>
                </div>
              ) : null}
            </div>
            <Separator className="my-4" />
            <ul className="grid gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
              <li className="flex items-center gap-2"><Check className="size-4 text-success" />First bag ships Tue, Dec 1</li>
              <li className="flex items-center gap-2"><Check className="size-4 text-success" />{sub ? "Free shipping, always" : "Free shipping over $75"}</li>
              {sub ? <><li className="flex items-center gap-2"><Check className="size-4 text-success" />Change roast anytime</li><li className="flex items-center gap-2"><Check className="size-4 text-success" />Cancel in two clicks</li></> : null}
            </ul>
            <Button size="xl" className="mt-5 w-full" onPress={() => setDone(true)}>
              {done ? <><Check /> {sub ? "Subscribed — welcome to the club" : "Added to bag"}</> : sub ? \`Subscribe · $\${each.toFixed(2)} per delivery\` : \`Add to bag · $\${each.toFixed(2)}\`}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};