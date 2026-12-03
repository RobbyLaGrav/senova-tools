var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Logo cloud: simple row",
  description: "Quiet single-band logo cloud with a one-line caption and six typographic wordmarks that sharpen on hover.",
  category: "Marketing",
  tags: ["logos", "logo cloud", "customers", "social proof", "trusted by"],
  agent: "Drop directly under a hero. Replace LOGOS with your customers (glyph is an inline SVG, className styles the wordmark). Wraps to 3×2 on phones.",
  height: 260,
} satisfies Meta

type Logo = { name: string; className: string; glyph?: React.ReactNode }
const LOGOS: Logo[] = [
  { name: "Acme", className: "font-black tracking-tight", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M10 2 18 17H2z" fill="currentColor" /></svg> },
  { name: "Halcyon", className: "font-display text-[1.6rem] italic" },
  { name: "orbit", className: "font-semibold lowercase tracking-tight", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="3" /></svg> },
  { name: "NORTHWIND", className: "text-base font-medium tracking-[0.3em]" },
  { name: "Lumen", className: "font-bold tracking-tighter", glyph: <svg viewBox="0 0 20 20" className="size-5" aria-hidden><circle cx="10" cy="10" r="4" fill="currentColor" /><path d="M10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2 2M14.4 14.4l2 2M3.6 16.4l2-2M14.4 5.6l2-2" stroke="currentColor" strokeWidth="1.6" /></svg> },
  { name: "fieldnote", className: "font-mono text-lg font-medium" },
]

export default function LogosSimple() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-sm text-muted-foreground">Trusted by product teams at <span className="font-medium text-foreground">2,000+ companies</span>, from seed to IPO</p>
        <ul className="mt-10 grid grid-cols-2 items-center gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {LOGOS.map((l) => (
            <li key={l.name} className={cn("flex items-center justify-center gap-2 text-xl text-muted-foreground/70 grayscale transition-colors duration-300 hover:text-foreground", l.className)}>
              {l.glyph}{l.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
`;export{e as default};