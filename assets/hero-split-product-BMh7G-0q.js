var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, Check, CircleDashed, CircleDot, CircleCheck, Inbox, Layers, Search, Settings2, Zap, Play } from "@/components/ui/icons"
import { Button as AriaButton } from "react-aria-components"
import { LinkButton, Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: split with product mockup",
  description: "Two-column hero with copy and benefit checklist on the left and a live-feeling CSS issue tracker window on the right.",
  category: "Marketing",
  tags: ["hero", "split", "product", "mockup", "app window", "saas"],
  agent: "Landing hero for a SaaS app. Replace COPY, POINTS and the ISSUES rows in the mockup. Clicking a row selects it. Mockup stacks under the copy below lg.",
  height: 720,
} satisfies Meta

const POINTS = ["Triage 300 issues in the time it takes to make coffee", "Cycles that plan themselves from your velocity", "Two-way sync with GitHub and Slack"]

type Status = "todo" | "progress" | "done"
const ISSUES: { id: string; title: string; status: Status; label: string; owner: string }[] = [
  { id: "FLD-482", title: "Offline mode drops edits made during sync", status: "progress", label: "Bug", owner: "Ava Lindqvist" },
  { id: "FLD-479", title: "Keyboard shortcut sheet for the editor", status: "todo", label: "Feature", owner: "Marcus Ode" },
  { id: "FLD-476", title: "Migrate search to the new index", status: "progress", label: "Infra", owner: "Lena Fischer" },
  { id: "FLD-471", title: "Weekly digest email redesign", status: "done", label: "Design", owner: "Kai Moreno" },
  { id: "FLD-468", title: "Rate-limit public API by workspace", status: "todo", label: "Infra", owner: "Noor Haddad" },
  { id: "FLD-465", title: "Inline comments on checklist items", status: "done", label: "Feature", owner: "Ava Lindqvist" },
]

const statusIcon: Record<Status, React.ReactNode> = {
  todo: <CircleDashed className="size-3.5 text-muted-foreground" />,
  progress: <CircleDot className="size-3.5 text-warning" />,
  done: <CircleCheck className="size-3.5 text-success" />,
}
const labelTone: Record<string, string> = { Bug: "bg-destructive/10 text-destructive", Feature: "bg-info/10 text-info", Infra: "bg-chart-5/10 text-chart-5", Design: "bg-success/10 text-success" }

function AppWindow() {
  const [active, setActive] = React.useState("FLD-482")
  return (
    <div className="relative isolate">
      <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-from/25 via-transparent to-brand-to/25 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
        <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-destructive/60" /><span className="size-2.5 rounded-full bg-warning/70" /><span className="size-2.5 rounded-full bg-success/60" />
          <div className="mx-auto flex h-6 w-full max-w-56 items-center gap-1.5 rounded-md border bg-background px-2 text-[11px] text-muted-foreground"><Search className="size-3" />Search issues</div>
        </div>
        <div className="flex">
          <aside className="hidden w-44 shrink-0 border-r bg-sidebar p-3 text-xs sm:block">
            <div className="mb-3 flex items-center gap-2 font-semibold"><span className="size-5 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />Fieldnote</div>
            {[[Inbox, "Inbox", 4], [Layers, "My issues", 12], [Zap, "Active cycle", 0], [Settings2, "Settings", 0]].map(([Icon, label, n], i) => {
              const I = Icon as typeof Inbox
              return (
                <div key={label as string} className={cn("mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5", i === 1 ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground")}>
                  <I className="size-3.5" />{label as string}{(n as number) > 0 ? <span className="ml-auto text-[10px] text-muted-foreground">{n as number}</span> : null}
                </div>
              )
            })}
            <p className="mb-1 mt-4 px-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Teams</p>
            {["Mobile", "Platform", "Growth"].map((t, i) => (
              <div key={t} className="flex items-center gap-2 px-2 py-1.5 text-muted-foreground"><span className={cn("size-2 rounded-sm", ["bg-chart-1", "bg-chart-2", "bg-chart-3"][i])} />{t}</div>
            ))}
          </aside>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between border-b px-4 py-2.5 text-xs">
              <span className="font-medium">My issues</span>
              <span className="flex items-center gap-1 text-muted-foreground"><span className="size-1.5 rounded-full bg-success" />Synced</span>
            </div>
            <ul>
              {ISSUES.map((it) => (
                <li key={it.id}>
                  <AriaButton
                    onPress={() => setActive((a) => (a === it.id ? "" : it.id))}
                    aria-pressed={active === it.id}
                    className={cn("flex w-full items-center gap-3 border-b px-4 py-2.5 text-left text-xs outline-none transition-colors data-[hovered]:bg-accent/60 data-[focus-visible]:bg-accent", active === it.id && "bg-primary/[0.06] shadow-[inset_2px_0] shadow-primary")}
                  >
                    <span className="hidden w-14 shrink-0 font-mono text-[10.5px] text-muted-foreground sm:block">{it.id}</span>
                    {statusIcon[it.status]}
                    <span className={cn("min-w-0 flex-1 truncate", it.status === "done" && "text-muted-foreground line-through decoration-muted-foreground/40")}>{it.title}</span>
                    <span className={cn("hidden rounded-full px-1.5 py-0.5 text-[10px] font-medium md:inline", labelTone[it.label])}>{it.label}</span>
                    <Avatar name={it.owner} size="xs" />
                  </AriaButton>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HeroSplitProduct() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [video, setVideo] = React.useState(false)
  return (
    <section className="overflow-hidden bg-background px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div>
          <p className="text-sm font-medium text-primary">Issue tracking for teams that ship weekly</p>
          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">Plan less. Ship the thing.</h1>
          <p className="mt-5 max-w-lg text-pretty text-lg text-muted-foreground">Fieldnote is the issue tracker that gets out of the way: instant search, keyboard everything, and automations that close the loop for you.</p>
          <ul className="mt-8 grid gap-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="size-3" /></span>{p}</li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="#" onPress={() => setCta({ title: "Get started for free", text: "Free for up to 10 people. We\\'ll send a link to set up your workspace.", submit: "Create workspace", done: "Check your inbox" })} size="lg">Get started for free<ArrowRight /></LinkButton>
            <LinkButton href="#" onPress={() => setVideo(true)} size="lg" variant="ghost">Watch the 2-min tour</LinkButton>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">Free for teams up to 10. No card required.</p>
        </div>
        <AppWindow />
      </div>
      <VideoDialog title="Fieldnote in 2 minutes" isOpen={video} onOpenChange={setVideo} />
      <CtaDialog cta={cta} onClose={() => setCta(null)} />
    </section>
  )
}

type Cta = { title: string; text: string; submit: string; done: string }

/** Demo: a call to action opens a short email form that ends in a success state. Point onSubmit at your sign-up or sales endpoint. */
function CtaDialog({ cta, onClose }: { cta: Cta | null; onClose: () => void }) {
  const [sent, setSent] = React.useState(false)
  const last = React.useRef(cta)
  if (cta) last.current = cta
  const c = last.current
  return (
    <DialogContent size="sm" isOpen={!!cta} onOpenChange={(open) => { if (!open) { onClose(); setSent(false) } }}>
      {!c ? null : sent ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CircleCheck className="mb-1 size-10 text-success" />
          <DialogTitle>{c.done}</DialogTitle>
          <DialogDescription>We sent the next step to your inbox.</DialogDescription>
        </div>
      ) : (
        <Form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <DialogHeader>
            <DialogTitle>{c.title}</DialogTitle>
            <DialogDescription>{c.text}</DialogDescription>
          </DialogHeader>
          <TextField name="email" type="email" label="Work email" placeholder="you@company.com" isRequired autoFocus />
          <Button type="submit" className="w-full">{c.submit}</Button>
        </Form>
      )}
    </DialogContent>
  )
}

/** Demo: the tour opens in a dialog. Swap the placeholder for <VideoPlayer src="..."> with your recording. */
function VideoDialog({ title, isOpen, onOpenChange }: { title: string; isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <DialogContent size="lg" isOpen={isOpen} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white">
        <span className="grid size-16 place-items-center rounded-full bg-white/20 backdrop-blur"><Play className="size-7" /></span>
        <span className="absolute bottom-3 left-3 rounded-md bg-black/40 px-2 py-0.5 font-mono text-xs">Video placeholder</span>
      </div>
    </DialogContent>
  )
}
`;export{e as default};