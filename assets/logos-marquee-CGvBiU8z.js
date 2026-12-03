var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Logo cloud: dual marquee",
  description: "Two rows of logo chips scrolling in opposite directions with soft edge fades, pausing on hover.",
  category: "Marketing",
  tags: ["logos", "marquee", "scrolling", "customers", "social proof", "animation"],
  agent: "Animated logo band for busy landing pages. Replace ROW_A / ROW_B (monogram, name, hue). Reduced motion stops the scroll globally.",
  height: 360,
} satisfies Meta

type Chip = { m: string; name: string; hue: number }
const ROW_A: Chip[] = [
  { m: "Q", name: "Quarry", hue: 30 }, { m: "K", name: "Kestrel", hue: 200 }, { m: "P", name: "Parallax", hue: 290 }, { m: "B", name: "Brightline", hue: 80 },
  { m: "H", name: "Halcyon", hue: 160 }, { m: "M", name: "Meridian", hue: 250 }, { m: "T", name: "Tessellate", hue: 340 },
]
const ROW_B: Chip[] = [
  { m: "N", name: "Northwind", hue: 220 }, { m: "L", name: "Lumen", hue: 60 }, { m: "O", name: "Orbit", hue: 270 }, { m: "F", name: "Fieldnote", hue: 140 },
  { m: "S", name: "Stackyard", hue: 15 }, { m: "V", name: "Vaultline", hue: 180 }, { m: "C", name: "Cadence", hue: 310 },
]

function Row({ items, reverse, duration }: { items: Chip[]; reverse?: boolean; duration: string }) {
  return (
    <>
    <ul className="sr-only">{items.map((c) => <li key={c.name}>{c.name}</li>)}</ul>
    <div aria-hidden className="group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <ul className={cn("flex w-max animate-marquee gap-4 py-1 [--marquee-gap:1rem] group-hover:[animation-play-state:paused]", reverse && "[animation-direction:reverse]")} style={{ ["--marquee-duration" as string]: duration }}>
        {[...items, ...items, ...items, ...items].map((c, i) => (
          <li key={i} aria-hidden={i >= items.length || undefined} className="flex shrink-0 items-center gap-3 rounded-full border bg-card py-2 pl-2 pr-5 shadow-xs">
            <span className="grid size-8 place-items-center rounded-full text-sm font-bold" style={{ background: \`oklch(0.92 0.06 \${c.hue})\`, color: \`oklch(0.4 0.13 \${c.hue})\` }}>{c.m}</span>
            <span className="font-semibold tracking-tight">{c.name}</span>
          </li>
        ))}
      </ul>
    </div>
    </>
  )
}

export default function LogosMarquee() {
  return (
    <section className="overflow-hidden bg-muted/40 py-16 sm:py-20">
      <div className="mx-auto mb-10 max-w-2xl px-4 text-center sm:px-6">
        <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">Powering 11,000 teams who ship on Fridays</h2>
        <p className="mt-2 text-sm text-muted-foreground">And sleep fine on Saturdays.</p>
      </div>
      <div className="grid gap-4">
        <Row items={ROW_A} duration="80s" />
        <Row items={ROW_B} duration="96s" reverse />
      </div>
    </section>
  )
}
`;export{e as default};