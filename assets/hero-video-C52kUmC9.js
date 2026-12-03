var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowRight, Maximize2, Pause, Play, Volume2, CircleCheck } from "@/components/ui/icons"
import { Button, LinkButton } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from "@/components/ui/dialog"
import type { Meta } from "@/lib/meta"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Hero: video with modal player",
  description: "Hero with a cinematic video poster; the play button opens a modal with a working placeholder player.",
  category: "Marketing",
  tags: ["hero", "video", "modal", "play button", "demo", "dialog"],
  agent: "Hero for products best explained by a demo video. Swap the Player component for your <video> or embed. VIDEO holds title and duration.",
  height: 860,
} satisfies Meta

const VIDEO = { title: "Cadence in 90 seconds", duration: 92, chapters: ["Record", "Trim with AI", "Share and react"] }

const fmt = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, "0")}\`

function Player() {
  const [playing, setPlaying] = React.useState(true)
  const [t, setT] = React.useState(0)
  React.useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((v) => (v >= VIDEO.duration ? 0 : v + 1)), 1000)
    return () => clearInterval(id)
  }, [playing])
  return (
    <div className="dark overflow-hidden rounded-xl bg-background text-foreground">
      <div className="relative aspect-video bg-gradient-to-br from-chart-2/40 via-background to-brand-to/40">
        <div aria-hidden className="absolute inset-0 [background-image:radial-gradient(oklch(1_0_0/0.08)_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Placeholder player</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{VIDEO.chapters[Math.min(2, Math.floor(t / 31))]}</p>
          </div>
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/50 py-1 pl-1 pr-3 text-xs text-white backdrop-blur"><Avatar name="June Park" size="xs" />June, Product Lead</div>
      </div>
      <div className="flex items-center gap-3 px-4 py-3 text-white">
        <AriaButton aria-label={playing ? "Pause" : "Play"} onPress={() => setPlaying((p) => !p)} className="grid size-8 place-items-center rounded-full bg-white text-black outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5 translate-x-px" />}
        </AriaButton>
        <span className="w-20 font-mono text-xs tabular-nums text-white/70">{fmt(t)} / {fmt(VIDEO.duration)}</span>
        <div className="relative h-1 flex-1 rounded-full bg-white/15"><div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-from to-brand-to transition-[width] duration-1000 ease-linear" style={{ width: \`\${(t / VIDEO.duration) * 100}%\` }} /></div>
        <Volume2 className="hidden size-4 text-white/70 sm:block" /><Maximize2 className="hidden size-4 text-white/70 sm:block" />
      </div>
    </div>
  )
}

export default function HeroVideo() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-muted to-transparent" />
      <div className="mx-auto max-w-5xl">
        <div className="grid items-end gap-6 md:grid-cols-[1.4fr_1fr]">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Say it once.<br /><span className="text-muted-foreground">Skip the meeting.</span></h1>
          <div>
            <p className="text-pretty text-muted-foreground">Cadence turns a two-minute screen recording into a summary, a task list and a searchable transcript your whole team actually reads.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <LinkButton href="#" onPress={() => setCta({ title: "Record your first Cadence", text: "Free for videos up to 5 minutes. We\\'ll send a link to install the recorder.", submit: "Get the recorder", done: "Check your inbox" })} size="lg">Record your first Cadence<ArrowRight /></LinkButton>
            </div>
          </div>
        </div>

        <Dialog>
          <AriaButton aria-label={\`Play video: \${VIDEO.title}\`} className="group relative mt-12 block aspect-video w-full overflow-hidden rounded-2xl border bg-card text-left shadow-xl outline-none data-[focus-visible]:ring-4 data-[focus-visible]:ring-ring">
            <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-chart-2/25 via-card to-brand-to/25" />
            {/* poster: a faux recording UI */}
            <div aria-hidden className="absolute inset-[6%] grid grid-cols-[1fr_auto] gap-4 opacity-90 sm:inset-[8%]">
              <div className="rounded-xl border bg-background/80 p-4 shadow-md backdrop-blur">
                <div className="h-2 w-24 rounded-full bg-foreground/80" />
                <div className="mt-3 grid gap-2">{[92, 76, 84, 60].map((w, i) => <div key={i} className="h-1.5 rounded-full bg-muted-foreground/25" style={{ width: \`\${w}%\` }} />)}</div>
                <div className="mt-5 grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] rounded-lg bg-gradient-to-br from-muted to-accent" />)}</div>
                <div className="mt-5 hidden items-end gap-[3px] sm:flex">{Array.from({ length: 64 }).map((_, i) => <span key={i} className={i < 22 ? "w-full rounded-full bg-primary/70" : "w-full rounded-full bg-muted-foreground/25"} style={{ height: \`\${6 + Math.round(Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31)) * 34)}px\` }} />)}</div>
                <div className="mt-4 hidden gap-2 text-[11px] sm:flex">{VIDEO.chapters.map((c, i) => <span key={c} className={i === 0 ? "rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary" : "rounded-full bg-muted px-2.5 py-1 text-muted-foreground"}>{String(i + 1).padStart(2, "0")} {c}</span>)}</div>
              </div>
              <div className="hidden w-40 flex-col items-center justify-end sm:flex">
                <div className="size-28 rounded-full bg-gradient-to-br from-brand-from to-brand-to p-1 shadow-lg"><div className="grid size-full place-items-center rounded-full bg-card text-2xl font-semibold">JP</div></div>
              </div>
            </div>
            <span className="absolute inset-0 grid place-items-center">
              <span className="relative grid size-20 place-items-center rounded-full bg-foreground/90 text-background shadow-xl transition-transform duration-300 ease-spring group-data-[hovered]:scale-110 sm:size-24">
                <span aria-hidden className="absolute inset-0 rounded-full bg-foreground/30 animate-ping-slow" />
                <Play className="relative size-7 translate-x-0.5 fill-current" />
              </span>
            </span>
            <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border bg-background/85 px-3 py-1.5 text-xs font-medium backdrop-blur sm:bottom-6 sm:left-6">
              <span className="size-1.5 rounded-full bg-destructive" />{VIDEO.title} · {fmt(VIDEO.duration)}
            </span>
          </AriaButton>
          <DialogContent size="xl" className="p-0" aria-label={VIDEO.title}>
            {({ close }) => (
              <>
                <DialogTitle className="pr-8">{VIDEO.title}</DialogTitle>
                <Player />
                <div className="flex justify-end"><Button variant="outline" size="sm" onPress={close}>Close</Button></div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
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
`;export{e as default};