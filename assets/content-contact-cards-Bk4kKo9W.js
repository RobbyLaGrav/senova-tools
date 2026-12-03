var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowUpRight, BookOpen, Building2, LifeBuoy, Mail, MessageCircle, MessagesSquare, Users } from "@/components/ui/icons"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Contact: support channel cards",
  description: "Support hub with a live-chat hero card showing online agents and response time, plus channel cards for email, docs, community, enterprise sales and status.",
  category: "Content",
  tags: ["contact", "support", "help", "channels", "live chat", "cards", "customer service"],
  agent: "Use on a Support or Contact page. Replace CHANNELS (title, body, action, meta) and AGENTS. The live-chat card's online state follows the agent list; wire each card's href to your channels.",
  height: 860,
} satisfies Meta

const AGENTS = ["Maya Chen", "Jonah Okafor", "Elena Rossi", "Theo Garcia", "Sofia Lindqvist"]

const CHANNELS = [
  { icon: Mail, title: "Email support", body: "Detailed questions, billing and account changes. Every ticket gets a human reply.", action: "support@lumen.app", meta: "Replies in ~2 hours", tone: "text-chart-1 bg-chart-1/10" },
  { icon: BookOpen, title: "Help center", body: "320 guides, videos and troubleshooting articles, updated every week.", action: "Browse guides", meta: "Most questions solved here", tone: "text-chart-2 bg-chart-2/10" },
  { icon: Users, title: "Community", body: "Ask other Lumen builders, share templates and get early feature previews.", action: "Join 14k members", meta: "Very active", tone: "text-chart-3 bg-chart-3/10" },
  { icon: Building2, title: "Talk to sales", body: "SSO, procurement, custom contracts or a guided demo for your team.", action: "Book a call", meta: "Teams of 50+", tone: "text-chart-4 bg-chart-4/10" },
]

export default function ContentContactCards() {
  const [hour, setHour] = React.useState<number | null>(null)
  React.useEffect(() => setHour(new Date().getHours()), [])
  const online = hour == null || (hour >= 7 && hour < 22)

  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl border bg-card shadow-sm"><LifeBuoy className="size-6 text-primary" /></span>
          <h2 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">We're here to help</h2>
          <p className="mt-4 text-lg text-muted-foreground">Real people, every day of the week. Pick the channel that suits you.</p>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          <AriaLink href="#" onPress={() => toast(online ? "Live chat opened" : "Leave a message", { description: online ? "Maya from support will be with you in about a minute." : "We're back at 7:00 and will reply first thing." })} className="group relative isolate flex flex-col justify-between overflow-hidden rounded-3xl bg-foreground p-7 text-background outline-none ring-offset-2 ring-offset-background data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring lg:row-span-2">
            <div aria-hidden className="absolute -right-20 -top-20 -z-10 size-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-40 blur-3xl transition-opacity group-data-[hovered]:opacity-60" />
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-background/10"><MessageCircle className="size-5" /></span>
                <span className="flex items-center gap-2 rounded-full bg-background/10 px-3 py-1 text-xs font-medium">
                  <span className={cn("size-2 rounded-full", online ? "bg-success" : "bg-warning")} />
                  {online ? "Online now" : "Back at 7:00"}
                </span>
              </div>
              <h3 className="mt-8 text-3xl font-semibold tracking-tight">Live chat</h3>
              <p className="mt-2 text-background/70">The fastest way to reach us. Chat with a product specialist right inside Lumen or here.</p>
            </div>
            <div className="mt-10">
              <div className="rounded-2xl bg-background/10 p-4 backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <Avatar name={AGENTS[0]} size="sm" status="online" />
                  <div className="rounded-2xl rounded-tl-sm bg-background px-3 py-2 text-sm text-foreground">Hi! I'm Maya. What are you working on today?</div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 pl-11">
                  {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse-soft rounded-full bg-background/60" style={{ animationDelay: \`\${i * 150}ms\` }} />)}
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AvatarGroup people={AGENTS.map((name) => ({ name }))} max={4} size="sm" className="[&_span]:ring-foreground" />
                  <span className="text-sm text-background/70">Median reply <strong className="text-background">47s</strong></span>
                </div>
                <span className="grid size-10 place-items-center rounded-full bg-background text-foreground transition-transform group-data-[hovered]:rotate-45"><ArrowUpRight className="size-4" /></span>
              </div>
            </div>
          </AriaLink>

          {CHANNELS.map((c) => (
            <AriaLink key={c.title} href="#" onPress={() => toast(c.title, { description: \`\${c.action} · \${c.meta}\` })} className="group flex flex-col rounded-3xl border bg-card p-6 outline-none transition-all data-[hovered]:-translate-y-0.5 data-[hovered]:shadow-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <div className="flex items-start justify-between">
                <span className={cn("grid size-11 place-items-center rounded-xl", c.tone)}><c.icon className="size-5" /></span>
                <ArrowUpRight className="size-4 text-muted-foreground transition-all group-data-[hovered]:-translate-y-0.5 group-data-[hovered]:translate-x-0.5 group-data-[hovered]:text-foreground" />
              </div>
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{c.title}</h3>
              <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{c.body}</p>
              <div className="mt-6 flex items-center justify-between border-t pt-4 text-sm">
                <span className="font-medium">{c.action}</span>
                <span className="text-xs text-muted-foreground">{c.meta}</span>
              </div>
            </AriaLink>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border bg-muted/40 px-5 py-4 text-sm sm:flex-row">
          <span className="flex items-center gap-2.5"><MessagesSquare className="size-4 text-muted-foreground" />Having trouble right now? Check whether it's us first.</span>
          <AriaLink href="#" onPress={() => toast.success("All systems operational", { description: "No incidents in the last 30 days." })} className="flex items-center gap-2 font-medium outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
            <span className="size-2 rounded-full bg-success" />All systems operational
          </AriaLink>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};