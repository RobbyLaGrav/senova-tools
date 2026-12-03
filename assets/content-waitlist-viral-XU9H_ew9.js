var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowRight, Crown, Gift, Lock, Mail, Sparkles, Trophy, Zap } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/text-field"
import { CopyButton } from "@/components/ui/copy-button"
import { Avatar } from "@/components/ui/avatar"
import { LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { NumberTicker } from "@/components/ui/number-ticker"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Waitlist: viral referral position",
  description: "Waitlist with referral mechanics: join with email, see your animated queue position, share a personal link, unlock reward tiers per referral and climb a live leaderboard.",
  category: "Content",
  tags: ["waitlist", "referral", "viral", "share", "leaderboard", "pre-launch", "rewards", "growth"],
  agent: "Use for a pre-launch waitlist with referrals. Replace TIERS, LEADERS, START_POSITION and the share URL. 'Simulate a referral' demonstrates the flow; wire referrals from your backend.",
  height: 900,
} satisfies Meta

const START_POSITION = 4_812
const JUMP = 350
const TIERS = [
  { n: 1, icon: Zap, title: "Skip the line", body: "Jump 350 spots" },
  { n: 3, icon: Gift, title: "Founding badge", body: "Forever on your profile" },
  { n: 5, icon: Sparkles, title: "Early access", body: "Get in on day one" },
  { n: 10, icon: Crown, title: "Pro free for a year", body: "Worth $240" },
]
const LEADERS = [
  { name: "Priya Nair", refs: 142 },
  { name: "Lucas Moreau", refs: 97 },
  { name: "Aiko Tanaka", refs: 81 },
  { name: "Sam Okoye", refs: 64 },
]

export default function ContentWaitlistViral() {
  const [email, setEmail] = React.useState<string | null>(null)
  const [refs, setRefs] = React.useState(0)
  const position = Math.max(1, START_POSITION - refs * JUMP)
  const handle = email ? email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "") || "you" : "you"
  const link = \`https://parallel.so/w/\${handle}\`
  const next = TIERS.find((t) => t.n > refs)

  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-80 w-[56rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-from/20 to-brand-to/20 blur-3xl" />
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div>
          <p className="text-sm font-medium text-primary">Parallel private beta</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">An AI analyst for every spreadsheet you own.</h2>
          <p className="mt-4 max-w-lg text-pretty text-lg text-muted-foreground">We're letting people in a few hundred at a time. Invite friends to move up the list and unlock rewards.</p>

          <div className="mt-10 rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
            {!email ? (
              <Form onSubmit={(e) => { e.preventDefault(); setEmail(String(new FormData(e.currentTarget).get("email"))) }}>
                <label htmlFor="wl-email" className="text-sm font-medium">Join 12,480 people on the waitlist</label>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Input id="wl-email" name="email" type="email" required placeholder="you@company.com" className="h-11 w-full sm:flex-1" />
                  <Button type="submit" size="lg" className="h-11">Get my spot<ArrowRight /></Button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" />No spam. One email when it's your turn.</p>
              </Form>
            ) : (
              <div className="animate-fade-in">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">You're in line, {handle}</p>
                    <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">#<NumberTicker value={position} from={position + JUMP} duration={900} startOnView={false} /></p>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-1 text-xs font-medium text-success"><Mail className="size-3" />Confirmed</span>
                </div>
                <div className="mt-6">
                  <p className="text-sm font-medium">Your referral link</p>
                  <div className="mt-2 flex items-center gap-2 rounded-xl border bg-muted/40 py-1.5 pl-3 pr-1.5">
                    <span className="min-w-0 flex-1 truncate font-mono text-sm">{link}</span>
                    <CopyButton value={link} label="Copy" variant="outline" size="sm" />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="outline" size="sm"><XIcon />Share on X</Button>
                    <Button variant="outline" size="sm"><LinkedInIcon />LinkedIn</Button>
                    <Button variant="ghost" size="sm" onPress={() => setRefs((r) => r + 1)}>Simulate a referral</Button>
                  </div>
                </div>
                <p className="mt-6 text-sm text-muted-foreground">
                  {next ? <>Each friend who joins moves you up <strong className="text-foreground">{JUMP} spots</strong>. {next.n - refs} more to unlock <strong className="text-foreground">{next.title}</strong>.</> : <>You've unlocked every reward. Legend.</>}
                </p>
              </div>
            )}
          </div>
          <div className="mt-6 grid grid-cols-3 divide-x rounded-2xl border bg-card/60 text-center">
            {[{ v: "12,480", l: "on the waitlist" }, { v: "312", l: "joined this hour" }, { v: "Feb", l: "public launch" }].map((x) => (
              <div key={x.l} className="px-3 py-4"><p className="text-xl font-semibold tracking-tight tabular-nums">{x.v}</p><p className="text-xs text-muted-foreground">{x.l}</p></div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:pt-2">
          <div className="rounded-3xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Rewards</h3>
              <span className="text-sm tabular-nums text-muted-foreground">{refs} referral{refs === 1 ? "" : "s"}</span>
            </div>
            <div className="relative mt-5">
              <div aria-hidden className="absolute bottom-4 left-[19px] top-4 w-0.5 bg-muted" />
              <div aria-hidden className="absolute left-[19px] top-4 w-0.5 bg-gradient-to-b from-brand-from to-brand-to transition-[height] duration-700 ease-out-expo" style={{ height: \`\${Math.min(100, (refs / 10) * 100)}%\`, maxHeight: "calc(100% - 2rem)" }} />
              <ol className="relative space-y-4">
                {TIERS.map((t) => {
                  const unlocked = refs >= t.n
                  return (
                    <li key={t.n} className="flex items-center gap-4">
                      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full border-2 bg-card transition-all duration-500", unlocked ? "border-transparent bg-gradient-to-br from-brand-from to-brand-to text-white shadow-md shadow-brand-to/30" : "text-muted-foreground")}>
                        <t.icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-sm font-medium", !unlocked && "text-muted-foreground")}>{t.title}</p>
                        <p className="text-xs text-muted-foreground">{t.body}</p>
                      </div>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium tabular-nums", unlocked ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>{unlocked ? "Unlocked" : \`\${t.n} ref\${t.n === 1 ? "" : "s"}\`}</span>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
          <div className="rounded-3xl border bg-card p-6">
            <h3 className="flex items-center gap-2 font-semibold"><Trophy className="size-4 text-warning" />This week's top referrers</h3>
            <ol className="mt-4 space-y-3">
              {LEADERS.map((l, i) => (
                <li key={l.name} className="flex items-center gap-3 text-sm">
                  <span className="w-4 text-xs font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
                  <Avatar name={l.name} size="xs" />
                  <span className="flex-1 font-medium">{l.name}</span>
                  <span className="tabular-nums text-muted-foreground">{l.refs}</span>
                </li>
              ))}
              {email ? (
                <li className="flex items-center gap-3 rounded-lg bg-primary/[0.06] px-2 py-1.5 text-sm ring-1 ring-primary/15 -mx-2">
                  <span className="w-4 text-xs font-semibold text-muted-foreground">–</span>
                  <Avatar name={handle} size="xs" />
                  <span className="flex-1 font-medium">You</span>
                  <span className="tabular-nums text-muted-foreground">{refs}</span>
                </li>
              ) : null}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};