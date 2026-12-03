var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Label, Radio, RadioGroup } from "react-aria-components"
import { Coins, Image as ImageIcon, Lock, Sparkles, Video, Wand2 } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Pricing: credit packs",
  description: "Selectable prepaid credit packs with bonus badges and per-credit rates, plus a live order summary showing what the credits buy.",
  category: "Marketing",
  tags: ["pricing", "credits", "packs", "prepaid", "ai", "top up"],
  agent: "Use for pay-as-you-go/credit products (AI generation, SMS). Edit PACKS and COSTS. Selection is a React Aria RadioGroup; wire the checkout button.",
  height: 960,
} satisfies Meta

const PACKS = [
  { id: "s", credits: 500, bonus: 0, price: 10 },
  { id: "m", credits: 2_000, bonus: 200, price: 35, tag: "Popular" },
  { id: "l", credits: 6_000, bonus: 1_000, price: 90 },
  { id: "xl", credits: 20_000, bonus: 5_000, price: 250, tag: "Best value" },
]

const COSTS = [
  { icon: ImageIcon, label: "Image (1024²)", credits: 4 },
  { icon: Wand2, label: "Upscale 4×", credits: 2 },
  { icon: Video, label: "Video, 5 sec", credits: 40 },
]

export default function PricingCredits() {
  const [id, setId] = React.useState("m")
  const pack = PACKS.find((p) => p.id === id)!
  const total = pack.credits + pack.bonus

  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="soft" className="gap-1.5"><Coins /> Pay as you go</Badge>
          <h2 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Credits that never expire</h2>
          <p className="mt-4 text-lg text-muted-foreground">No subscription. Top up Pixelmint when you need to, and use credits across every model.</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <RadioGroup value={id} onChange={setId} className="grid gap-3 sm:grid-cols-2">
            <Label className="sr-only">Credit pack</Label>
            {PACKS.map((p) => (
              <Radio
                key={p.id}
                value={p.id}
                className="group relative flex cursor-default flex-col rounded-2xl border bg-card p-5 outline-none transition-all data-[hovered]:border-foreground/25 data-[selected]:border-primary data-[selected]:shadow-md data-[selected]:ring-1 data-[selected]:ring-primary data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-5 place-items-center rounded-full border-2 border-input transition-colors group-data-[selected]:border-primary">
                    <span className="size-2.5 scale-0 rounded-full bg-primary transition-transform group-data-[selected]:scale-100" />
                  </span>
                  {p.tag ? <Badge variant={p.tag === "Best value" ? "success" : "soft"} size="sm">{p.tag}</Badge> : null}
                </div>
                <p className="mt-6 text-3xl font-semibold tracking-tight tabular-nums">{p.credits.toLocaleString("en-US")}</p>
                <p className="mb-6 text-sm text-muted-foreground">credits{p.bonus ? <span className="font-medium text-success"> + {p.bonus.toLocaleString("en-US")} bonus</span> : null}</p>
                <div className="mt-auto flex items-end justify-between border-t pt-4">
                  <span className="text-xl font-semibold">\${p.price}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">\${((p.price / (p.credits + p.bonus)) * 100).toFixed(2)} / 100 cr</span>
                </div>
              </Radio>
            ))}
          </RadioGroup>

          <aside className="flex flex-col rounded-2xl border bg-muted/50 p-6">
            <h3 className="font-semibold">Order summary</h3>
            <div className="mt-6 rounded-xl bg-gradient-to-br from-brand-from to-brand-to p-5 text-white shadow-lg shadow-brand-to/20">
              <div className="flex items-center gap-2 text-sm text-white/80"><Sparkles className="size-4" /> You'll receive</div>
              <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums" aria-live="polite">{total.toLocaleString("en-US")}</p>
              <p className="text-sm text-white/80">credits</p>
            </div>
            <p className="mt-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">That's about</p>
            <ul className="mt-3 space-y-3 text-sm">
              {COSTS.map(({ icon: Icon, label, credits }) => (
                <li key={label} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-muted-foreground"><Icon className="size-4" />{label}</span>
                  <span className="font-medium tabular-nums">{Math.floor(total / credits).toLocaleString("en-US")}×</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <div className="flex items-baseline justify-between border-t pt-4">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-2xl font-semibold tabular-nums">\${pack.price}.00</span>
              </div>
              <Button size="lg" className="mt-4 w-full" onPress={() => { toast.promise(new Promise((done) => setTimeout(done, 900)), { loading: "Opening secure checkout…", success: \`\${total.toLocaleString("en-US")} credits added to your balance\`, error: "Payment failed" }) }}>Buy credits</Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" /> Secure checkout · VAT calculated at payment</p>
            </div>
          </aside>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};