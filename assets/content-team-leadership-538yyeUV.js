var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink } from "react-aria-components"
import { ArrowRight } from "@/components/ui/icons"
import { LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { initials } from "@/components/ui/avatar"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Team: leadership portraits",
  description: "Editorial leadership section with large gradient-initial portraits; selecting a leader reveals their bio, focus areas and links in a featured panel.",
  category: "Content",
  tags: ["team", "leadership", "executives", "founders", "about", "portraits", "editorial"],
  agent: "Use on About or Investors pages. Replace LEADERS (name, title, bio, focus, hue). Portraits are generated gradients with initials; swap in real photos by replacing <Portrait>. Clicking a portrait selects it.",
  height: 1080,
} satisfies Meta

interface Leader { name: string; title: string; hue: number; bio: string; focus: string[]; prev: string }

const LEADERS: Leader[] = [
  { name: "Margot Delacroix", title: "Chief Executive Officer", hue: 25, prev: "Previously VP Product at Stripe", bio: "Margot started Lumen after a decade building payment infrastructure, convinced that finance teams deserved tools as fast as the ones engineers use. She sets the company's direction and still reviews every pricing change personally.", focus: ["Strategy", "Fundraising", "Pricing"] },
  { name: "Samuel Achterberg", title: "Chief Technology Officer", hue: 250, prev: "Previously Principal Engineer at Figma", bio: "Samuel leads the 40-person engineering org and the real-time ledger that powers every Lumen workspace. He believes the best architecture is the one you can explain on a single whiteboard.", focus: ["Platform", "Security", "Hiring"] },
  { name: "Adaeze Nwosu", title: "Chief Operating Officer", hue: 145, prev: "Previously Head of Ops at Monzo", bio: "Adaeze runs operations, finance and people. She scaled Lumen from 12 to 140 employees across three continents without adding a single recurring meeting.", focus: ["Operations", "People", "Finance"] },
  { name: "Ravi Chandrasekar", title: "Chief Product Officer", hue: 290, prev: "Previously Director of Product at Notion", bio: "Ravi owns the product roadmap and the design team. He spends one day a week on customer calls and ships a changelog entry nearly every Friday.", focus: ["Roadmap", "Design", "Research"] },
  { name: "Elena Kowalski", title: "VP, Customer Success", hue: 200, prev: "Previously Customer Success at Gusto", bio: "Elena built Lumen's support and onboarding programs from scratch. Her team holds a 98% CSAT and a median first response under four minutes.", focus: ["Support", "Onboarding", "Retention"] },
]

function Portrait({ leader, large, className }: { leader: Leader; large?: boolean; className?: string }) {
  const h = leader.hue
  return (
    <div
      aria-hidden
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: \`radial-gradient(120% 90% at 30% 15%, oklch(0.86 0.09 \${h}) 0%, oklch(0.62 0.14 \${h}) 45%, oklch(0.32 0.1 \${(h + 40) % 360}) 100%)\` }}
    >
      <div className="absolute inset-0 opacity-[0.18] mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "6px 6px" }} />
      <div className="absolute -bottom-1/4 left-1/2 aspect-square w-[85%] -translate-x-1/2 rounded-full bg-white/15 blur-[1px]" />
      <div className="absolute bottom-[38%] left-1/2 aspect-square w-[36%] -translate-x-1/2 rounded-full bg-white/20" />
      <span className={cn("absolute bottom-3 left-4 font-display leading-none text-white/90", large ? "text-8xl sm:text-9xl" : "text-5xl")}>{initials(leader.name)}</span>
    </div>
  )
}

export default function ContentTeamLeadership() {
  const [active, setActive] = React.useState(0)
  const [shown, setShown] = React.useState(0)
  const leader = LEADERS[active]

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 border-b pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <h2 className="max-w-3xl text-balance font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">
            The people accountable for <em className="text-muted-foreground">every decision</em> we make.
          </h2>
          <p className="max-w-xs text-sm text-muted-foreground">Lumen's leadership team, as of November 2026. Backed by Index Ventures and Accel.</p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <article id="leader-detail" key={\`\${leader.name}-\${shown}\`} className="animate-fade-in">
            <Portrait leader={leader} large className="aspect-[4/5] w-full rounded-3xl shadow-xl" />
            <div className="mt-6 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{leader.name}</h3>
                <p className="text-muted-foreground">{leader.title}</p>
              </div>
              <div className="flex gap-1">
                {[{ l: "LinkedIn", I: LinkedInIcon }, { l: "X", I: XIcon }].map(({ l, I }) => (
                  <AriaLink key={l} href="#" onPress={() => toast(\`Opening \${leader.name} on \${l}\`)} aria-label={\`\${leader.name} on \${l}\`} className="grid size-9 place-items-center rounded-full border text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    <I className="size-4" />
                  </AriaLink>
                ))}
              </div>
            </div>
            <p className="mt-4 text-pretty leading-relaxed text-foreground/85">{leader.bio}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {leader.focus.map((f) => <span key={f} className="rounded-full border px-2.5 py-1 text-xs font-medium">{f}</span>)}
              <span className="text-xs text-muted-foreground">· {leader.prev}</span>
            </div>
          </article>

          <div className="grid grid-cols-2 content-start gap-4 sm:gap-5">
            {LEADERS.map((l, i) => (
              <AriaButton
                key={l.name}
                onPress={() => { setActive(i); setShown((n) => n + 1); scrollWithin(document.getElementById("leader-detail"), "nearest", "smooth") }}
                aria-pressed={active === i}
                className={cn("group text-left outline-none", i === 0 && "col-span-2 sm:col-span-1")}
              >
                <div className={cn("overflow-hidden rounded-2xl ring-offset-4 ring-offset-background transition-all group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring", active === i ? "ring-2 ring-foreground" : "opacity-80 group-data-[hovered]:opacity-100")}>
                  <Portrait leader={l} className="aspect-[4/3] transition-transform duration-500 ease-out-expo group-data-[hovered]:scale-[1.03]" />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{l.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{l.title}</p>
                  </div>
                  <ArrowRight className={cn("size-4 shrink-0 transition-all", active === i ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-data-[hovered]:translate-x-0 group-data-[hovered]:opacity-60")} />
                </div>
              </AriaButton>
            ))}
            <div className="col-span-2 flex flex-col justify-between rounded-2xl bg-muted/60 p-5 sm:col-span-1">
              <p className="font-display text-2xl leading-tight">"We hire people who write clearly and decide quickly."</p>
              <p className="mt-4 text-sm text-muted-foreground">Board: Index Ventures, Accel, Sarah Guo</p>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};