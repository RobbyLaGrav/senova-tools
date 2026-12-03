var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Droplets, Flame, Footprints, Moon, Star } from "@/components/ui/icons"
import { AppleIcon } from "@/components/ui/brand-icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Hero: mobile app with phone mockup",
  description: "App-launch hero with App Store and Google Play badges, ratings, and a CSS phone showing activity rings and daily habits.",
  category: "Marketing",
  tags: ["hero", "mobile", "app", "phone", "mockup", "app store", "download", "health"],
  agent: "Download page for a mobile app. Replace HABITS, RINGS and store links. The phone is pure CSS; a second phone peeks behind on md+.",
  height: 760,
} satisfies Meta

const RINGS = [
  { label: "Move", value: 0.82, color: "var(--color-chart-1)", r: 46 },
  { label: "Sleep", value: 0.64, color: "var(--color-chart-2)", r: 36 },
  { label: "Mind", value: 0.91, color: "var(--color-chart-3)", r: 26 },
]
const HABITS = [
  { icon: Footprints, label: "8,000 steps", meta: "6,540 so far", done: false, tone: "bg-chart-1/15 text-chart-1" },
  { icon: Droplets, label: "Drink 2L water", meta: "Done at 4:12 pm", done: true, tone: "bg-chart-2/15 text-chart-2" },
  { icon: Moon, label: "Lights out by 11", meta: "7-day streak", done: false, tone: "bg-chart-5/15 text-chart-5" },
]

function GooglePlayIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" aria-hidden {...props}><path d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1Z" fill="#00d7fe" /><path d="m16.8 8.6-3.4 3.4L3.6 1.8c.2-.1.5-.1.8 0l12.4 6.8Z" fill="#00f076" /><path d="m16.8 15.4-12.4 6.8c-.3.1-.6.1-.8 0l9.8-10.2 3.4 3.4Z" fill="#ff3a44" /><path d="m20.4 12c0 .4-.2.8-.6 1l-3 1.7-3.4-3.4 3.4-3.4 3 1.7c.4.2.6.6.6 1Z" fill="#ffd500" /></svg>
}

function StoreButton({ href, icon, top, bottom }: { href: string; icon: React.ReactNode; top: string; bottom: string }) {
  return (
    <a href={href} onClick={(e) => { e.preventDefault(); toast(\`Would open Morrow on \${bottom}\`) }} className="inline-flex h-14 items-center gap-3 rounded-xl bg-foreground px-5 text-background transition-transform hover:-translate-y-0.5">
      {icon}<span className="text-left leading-tight"><span className="block text-[10px] opacity-75">{top}</span><span className="block text-lg font-semibold tracking-tight">{bottom}</span></span>
    </a>
  )
}

function Phone({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative w-[270px] rounded-[2.75rem] border-[10px] border-foreground bg-foreground shadow-xl", className)}>
      <div className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-foreground" />
      <div className="overflow-hidden rounded-[2.1rem] bg-background">{children}</div>
    </div>
  )
}

export default function HeroMobileApp() {
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div aria-hidden className="absolute right-[-10%] top-1/2 -z-10 size-[36rem] -translate-y-1/2 rounded-full bg-gradient-to-br from-chart-3/25 via-chart-2/20 to-transparent blur-3xl" />
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-chart-3 to-chart-2 text-white shadow-md"><Flame className="size-6" /></span>
            <div><p className="font-semibold">Morrow</p><p className="flex items-center gap-1 text-xs text-muted-foreground"><span className="flex text-warning">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3 fill-current" />)}</span>4.9 · 61k ratings</p></div>
          </div>
          <h1 className="mt-8 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Tiny habits.<br />Remarkable years.</h1>
          <p className="mt-5 max-w-md text-pretty text-lg text-muted-foreground">Morrow reads your sleep, steps and mood, then suggests one small thing to do today. Most people stick with it longer than their gym membership.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <StoreButton href="#" icon={<AppleIcon className="size-7" />} top="Download on the" bottom="App Store" />
            <StoreButton href="#" icon={<GooglePlayIcon className="size-6" />} top="Get it on" bottom="Google Play" />
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Apple Design Award finalist · Editors’ Choice in 42 countries</p>
        </div>

        <div className="relative flex justify-center">
          <Phone className="absolute left-1/2 top-10 hidden -translate-x-[95%] -rotate-6 opacity-60 md:block">
            <div className="h-[520px] bg-gradient-to-b from-chart-2/20 to-background p-6 pt-12"><p className="text-sm font-semibold">Sleep</p><p className="mt-3 text-3xl font-semibold">7h 42m</p><div className="mt-6 flex h-40 items-end gap-1.5">{[50, 70, 40, 80, 65, 90, 75].map((h, i) => <span key={i} className="flex-1 rounded-t-md bg-chart-2/60" style={{ height: \`\${h}%\` }} />)}</div></div>
          </Phone>
          <Phone className="relative md:translate-x-16">
            <div className="h-[560px] px-5 pb-6 pt-12">
              <div className="flex items-center justify-between"><div><p className="text-xs text-muted-foreground">Thursday, Nov 28</p><p className="text-lg font-semibold tracking-tight">Good morning, Sam</p></div><span className="grid size-8 place-items-center rounded-full bg-muted text-xs font-medium">SK</span></div>
              <div className="mt-5 flex items-center gap-4 rounded-2xl bg-muted/60 p-4">
                <svg viewBox="0 0 110 110" className="size-24 -rotate-90" aria-hidden>
                  {RINGS.map((r) => (
                    <g key={r.label}>
                      <circle cx="55" cy="55" r={r.r} fill="none" stroke={r.color} strokeOpacity=".18" strokeWidth="9" />
                      <circle cx="55" cy="55" r={r.r} fill="none" stroke={r.color} strokeWidth="9" strokeLinecap="round" strokeDasharray={\`\${2 * Math.PI * r.r * r.value} \${2 * Math.PI * r.r}\`} />
                    </g>
                  ))}
                </svg>
                <div className="grid gap-1.5 text-xs">{RINGS.map((r) => <p key={r.label} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: r.color }} />{r.label}<span className="ml-auto font-semibold">{Math.round(r.value * 100)}%</span></p>)}</div>
              </div>
              <p className="mb-2 mt-4 text-xs font-medium text-muted-foreground">Today’s habits</p>
              <div className="grid gap-2">
                {HABITS.map((h) => (
                  <div key={h.label} className="flex items-center gap-3 rounded-xl border p-2.5">
                    <span className={cn("grid size-8 place-items-center rounded-lg", h.tone)}><h.icon className="size-4" /></span>
                    <div className="min-w-0 flex-1"><p className="text-xs font-medium">{h.label}</p><p className="text-[10px] text-muted-foreground">{h.meta}</p></div>
                    <span className={cn("grid size-5 place-items-center rounded-full border-2", h.done ? "border-success bg-success text-white" : "border-muted-foreground/30")}>{h.done ? <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden><path d="m2.5 6 2.5 2.5 4.5-5" stroke="currentColor" strokeWidth="2" fill="none" /></svg> : null}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-gradient-to-r from-chart-3 to-chart-2 p-3 text-white"><p className="text-[10px] uppercase tracking-wider opacity-80">Tip of the day</p><p className="text-xs font-medium">A walk after lunch lifts focus by 18%.</p></div>
            </div>
          </Phone>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};