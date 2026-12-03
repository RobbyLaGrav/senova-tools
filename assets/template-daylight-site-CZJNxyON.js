var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, CheckCircle2, CornerDownLeft, Paperclip } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import { DaylightCrm, daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: Daylight marketing site",
  description: "A photo-led product site in the Daylight theme: full-bleed photograph hero with an editorial serif headline, the real working product overlapping the photo as the hero object, a plain explanation of the assistant, an evidence-first close-up, a 'made for places' photo grid and a photo call to action.",
  category: "Templates",
  tags: ["template", "marketing", "landing", "daylight", "photography", "saas"],
  agent: "Swap the photos (daylightPhoto(name) reads /photos/daylight/<name>.jpg; keep CREDITS.md for the bundled ones), the headline and the three promises. The product shot is the live DaylightCrm template with embedded; replace it with your own app. No testimonials are included on purpose: add real, attributable ones only.",
  height: 1200,
} satisfies Meta

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

const PROMISES = [
  ["It notices", "It reads your inbox, calendar and invoices and spots what changed: a signed contract, a quote gone quiet, a follow-up that slipped."],
  ["It shows its work", "Each suggestion comes with its evidence and the exact changes it will make. One key to accept, and undo is always there."],
  ["It stays out of the way", "No bot to babysit. Suggestions sit on the record they belong to and disappear once you've decided."],
] as const

const PLACES = [
  ["brightline", "Property managers", "Renewals, walkthroughs and every building in the portfolio."],
  ["lumen", "Clinics and care", "Referrals, visits and the practice behind each one."],
  ["fieldwork", "Studios and trades", "Quotes, site visits and the follow-up after the job."],
] as const

export default function TemplateDaylightSite() {
  return (
    <div data-theme="daylight" className="min-h-svh bg-background text-foreground">
      {/* Hero */}
      <header className="relative isolate h-[min(860px,100svh)] min-h-[640px] overflow-hidden bg-[oklch(0.25_0.02_70)]">
        <Photo name="hero" className="absolute inset-0 -z-10 size-full object-[60%_70%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(20_16_10/.86)_0%,rgb(20_16_10/.66)_38%,rgb(20_16_10/.18)_72%,rgb(20_16_10/.05)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(20_16_10/.5)_0%,transparent_22%,transparent_60%,rgb(20_16_10/.7)_100%)]" />
        <nav aria-label="Main" className="mx-auto flex max-w-[1240px] items-center gap-8 px-6 py-5 text-white">
          <a href="#" className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em]"><span className="grid size-7 place-items-center rounded-lg bg-white text-[13px] text-black">N</span>Northwind</a>
          <div className="hidden items-center gap-7 text-sm text-white/80 md:flex">{["Product", "Assistant", "Customers", "Pricing"].map((t) => <a key={t} href={\`#\${t.toLowerCase()}\`} className="hover:text-white">{t}</a>)}</div>
          <div className="ml-auto flex items-center gap-2">
            <a href="#product" className="hidden px-3 text-sm text-white/85 hover:text-white sm:block">Sign in</a>
            <LinkButton href="#product" size="sm" className="bg-white text-black shadow-none data-[hovered]:bg-white/90">Start free</LinkButton>
          </div>
        </nav>
        <div className="absolute inset-x-0 bottom-0 pb-[210px] sm:pb-[230px]">
          <div className="mx-auto max-w-[1240px] px-6 text-white">
            <p className="text-[13px] font-medium text-white/75">The CRM for businesses that happen in real places</p>
            <h1 className="font-display mt-3 max-w-[900px] text-[clamp(2.7rem,6.4vw,5.6rem)] leading-[0.98]">Know every customer the way the corner shop did.</h1>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <p className="max-w-[470px] text-[16.5px] leading-relaxed text-white/90">Every call, quote, visit and invoice in one calm place, with an assistant that catches what changed and does the follow-ups you'd forget.</p>
              <div className="flex gap-2 sm:ml-auto">
                <LinkButton href="#product" size="xl" className="bg-white text-black shadow-none data-[hovered]:bg-white/90">Start free</LinkButton>
                <LinkButton href="#product" size="xl" variant="ghost" className="text-white ring-1 ring-white/40 data-[hovered]:bg-white/10 data-[hovered]:text-white">See the product <ArrowRight /></LinkButton>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* The working product, overlapping the photograph */}
      <section id="product" aria-label="Product" className="relative z-10 mx-auto -mt-[170px] max-w-[1320px] px-4 sm:px-6">
        <div className="overflow-hidden rounded-[18px] shadow-[0_2px_4px_rgb(0_0_0/.06),0_30px_80px_-20px_rgb(0_0_0/.45),0_0_0_1px_rgb(0_0_0/.08)]"><DaylightCrm embedded /></div>
        <p className="mt-4 text-center text-[13px] text-muted-foreground">This is the working product. Press Enter on the suggestion, try ⌘K, or click any deal.</p>
      </section>

      {/* What changed */}
      <section id="assistant" className="mx-auto mt-32 grid max-w-[1240px] gap-14 px-6 lg:grid-cols-[1fr_1.25fr]">
        <h2 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05]">An assistant that works where you work, not in a chat window.</h2>
        <div className="grid gap-10 sm:grid-cols-3 lg:gap-8">
          {PROMISES.map(([t, d], i) => (
            <div key={t} className="border-t border-input pt-5">
              <div className="text-xs tabular-nums text-muted-foreground">0{i + 1}</div>
              <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.01em]">{t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The suggestion, up close */}
      <section className="mx-auto mt-28 grid max-w-[1240px] items-center gap-10 px-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[18px]">
          <Photo name="oakridge" alt="An apartment building" className="aspect-[4/3] w-full" />
          <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
            <div className="rounded-2xl border bg-card p-4 shadow-xl">
              <div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="grid size-4 place-items-center rounded-full bg-info text-info-foreground"><svg viewBox="0 0 16 16" width="9" height="9" aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg></span><span className="font-medium text-info">Assistant</span> · 08:12</div>
              <div className="mt-1 text-[15px] font-semibold">Oakridge Apartments signed the agreement</div>
              <div className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-xs"><Paperclip className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate">Oakridge_Service_Agreement_signed.pdf</span></div>
              <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-[12.5px] text-muted-foreground">Stage <s>Negotiating</s> → <b className="text-success">Won</b></span>
                <Button size="sm" className="ml-auto">Move to Won <CornerDownLeft className="size-3.5 opacity-60" /></Button></div>
            </div>
          </div>
        </div>
        <div className="lg:pl-8">
          <p className="text-[13px] font-medium text-info">Evidence, then action</p>
          <h2 className="font-display mt-3 text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.08]">You see why before you say yes.</h2>
          <p className="mt-4 max-w-[480px] text-base leading-relaxed text-foreground/70">The assistant never moves a deal on a hunch. It brings the signed PDF, names who sent it, and lists exactly what will change, so saying yes takes a second and saying no takes one more.</p>
          <ul className="mt-7 space-y-3 text-[14.5px]">
            {["Every change is signed: you, a teammate, or the assistant", "Undo on everything, for 30 days", "Nothing leaves your workspace without your OK"].map((t) => (
              <li key={t} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />{t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Places */}
      <section id="customers" className="mx-auto mt-32 max-w-[1240px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display max-w-[620px] text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.08]">Made for work that happens somewhere.</h2>
          <p className="max-w-[380px] text-[15px] leading-relaxed text-foreground/70">Every account carries the place it belongs to: the building, the clinic, the studio. You remember a place long before you remember a name.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PLACES.map(([p, t, d]) => (
            <figure key={t} className="group">
              <div className="overflow-hidden rounded-2xl"><Photo name={p} className="aspect-[4/5] w-full transition duration-700 group-hover:scale-[1.03]" /></div>
              <figcaption className="mt-4"><div className="text-base font-semibold">{t}</div><div className="mt-1 text-sm text-foreground/70">{d}</div></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Close */}
      <section id="pricing" className="mx-auto mt-32 max-w-[1240px] px-6">
        <div className="relative isolate overflow-hidden rounded-[22px] bg-[oklch(0.25_0.02_70)] px-8 py-20 text-white sm:px-14">
          <Photo name="halcyon" className="absolute inset-0 -z-10 size-full opacity-55" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          <h2 className="font-display max-w-[640px] text-[clamp(2rem,4vw,3.4rem)] leading-[1.04]">Start with today. Bring the rest over in an afternoon.</h2>
          <p className="mt-4 max-w-[460px] text-base text-white/80">Import from a spreadsheet or your old CRM. Your first suggestions show up within the hour.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <LinkButton href="#product" size="xl" className="bg-white text-black shadow-none data-[hovered]:bg-white/90">Start free</LinkButton>
            <LinkButton href="#product" size="xl" variant="ghost" className="text-white ring-1 ring-white/40 data-[hovered]:bg-white/10 data-[hovered]:text-white">Open the demo</LinkButton>
          </div>
        </div>
      </section>

      <footer className="mx-auto mt-20 flex max-w-[1240px] flex-wrap items-center gap-4 border-t px-6 py-8 text-[13px] text-muted-foreground">
        <span className="font-semibold text-foreground">Northwind</span><span>© 2026</span>
        <span className="ml-auto">Photos: Wikimedia Commons contributors, CC BY / CC BY-SA (see photos/daylight/CREDITS.md)</span>
      </footer>
    </div>
  )
}
`;export{e as default};