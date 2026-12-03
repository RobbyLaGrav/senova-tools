var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Gift, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CTA: sticky bottom bar",
  description: "A floating, dismissible call-to-action bar pinned to the bottom of the viewport, shown over a sample article with a countdown offer.",
  category: "Marketing",
  tags: ["cta", "sticky", "bottom bar", "floating", "promo", "offer", "countdown"],
  agent: "Use on blog/docs/long pages. The bar is \`sticky bottom-4\` inside its section; move it to the page root with \`fixed inset-x-4 bottom-4\` to pin it site-wide. Edit OFFER.",
  height: 560,
} satisfies Meta

const OFFER = { title: "Black Friday: 40% off Inkwell Pro", detail: "Unlimited documents, AI drafting and custom domains.", code: "INK40", endsInHours: 31 }

function useCountdown(hours: number) {
  const [left, setLeft] = React.useState(hours * 3600)
  React.useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60
  return [h, m, s].map((n) => String(n).padStart(2, "0"))
}

export default function CtaStickyBar() {
  const [open, setOpen] = React.useState(true)
  const [claimed, setClaimed] = React.useState(false)
  const [h, m, s] = useCountdown(OFFER.endsInHours)

  return (
    <section className="relative bg-background">
      {/* Sample page content */}
      <article className="mx-auto max-w-2xl px-4 pb-10 pt-16 sm:px-6">
        <p className="text-sm text-muted-foreground">Writing · 7 min read</p>
        <h2 className="mt-3 text-balance font-display text-4xl leading-tight tracking-tight sm:text-5xl">The case for writing your first draft badly</h2>
        <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-muted-foreground">
          <p>Every great essay you've read started as something embarrassing. The difference between people who publish and people who don't is rarely talent; it's a willingness to let the first version be bad.</p>
          <p>Perfectionism masquerades as quality control, but it's really fear wearing a nice jacket. When you edit while you draft, you're asking one part of your brain to create and another to judge, at the same time.</p>
          <p>Try this instead: set a timer for twenty-five minutes and write without deleting a single word. Typos stay. Bad sentences stay. You're not writing an essay; you're building the clay you'll sculpt tomorrow.</p>
          <p>Most of the clay will go. That's fine. What remains will be better than anything you could have written by polishing sentence one for an hour.</p>
        </div>
      </article>

      {open ? (
        <div className="z-20 px-4 pb-4 sm:sticky sm:bottom-4 sm:px-6">
          <div role="region" aria-label="Special offer" className="relative mx-auto flex max-w-4xl flex-col gap-4 rounded-2xl border bg-popover/90 p-4 shadow-xl backdrop-blur-xl animate-slide-in-bottom sm:flex-row sm:items-center sm:gap-5 sm:pl-5">
            <div className="flex min-w-0 items-center gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white"><Gift className="size-5" /></span>
              <div className="min-w-0 pr-8 sm:pr-0">
                <p className="font-semibold tracking-tight">{OFFER.title}</p>
                <p className="text-sm text-muted-foreground">{OFFER.detail} Code <span className="font-mono font-medium text-foreground">{OFFER.code}</span></p>
              </div>
            </div>
            <div className="flex items-center gap-4 sm:ml-auto">
              <div className="flex gap-1 font-mono text-sm tabular-nums" aria-label={\`Offer ends in \${h} hours \${m} minutes\`}>
                {[h, m, s].map((v, i) => (
                  <React.Fragment key={i}>
                    <span className="rounded-md bg-muted px-1.5 py-1">{v}</span>
                    {i < 2 ? <span className="py-1 text-muted-foreground">:</span> : null}
                  </React.Fragment>
                ))}
              </div>
              <Button className="ml-auto sm:ml-0" variant={claimed ? "soft" : "default"} onPress={() => { navigator.clipboard?.writeText(OFFER.code).catch(() => {}); setClaimed(true) }}>{claimed ? \`Code \${OFFER.code} copied\` : "Claim offer"}</Button>
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Dismiss offer" className="absolute right-3 top-3 sm:static" onPress={() => setOpen(false)}><X /></Button>
          </div>
        </div>
      ) : (
        <div className="px-4 pb-10 text-center">
          <Button variant="outline" size="sm" onPress={() => setOpen(true)}>Show the offer bar again</Button>
        </div>
      )}
    </section>
  )
}
`;export{e as default};