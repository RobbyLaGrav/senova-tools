var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowUpRight, CircleCheck, Play } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Navbar: floating glass pill",
  description: "A floating, rounded glass navigation pill over a vivid gradient hero, with a sliding active indicator that follows the selected link.",
  category: "Marketing",
  tags: ["navbar", "floating", "pill", "glass", "glassmorphism", "header"],
  agent: "Use on bold landing pages with an image/gradient hero. Edit LINKS. Uses \`sticky top-4\`; the pill indicator is pure CSS driven by the active index.",
  height: 480,
} satisfies Meta

const LINKS = ["Features", "Showcase", "Pricing", "Blog"]

export default function NavbarFloatingPill() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [video, setVideo] = React.useState(false)
  const [active, setActive] = React.useState(0)
  return (
    <div className="relative isolate min-h-[480px] overflow-hidden bg-background">
      {/* Vivid backdrop */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -left-20 -top-24 size-[28rem] rounded-full bg-brand-from/50 blur-3xl" />
        <div className="absolute -right-16 top-10 size-[26rem] rounded-full bg-brand-to/45 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-1/3 size-[30rem] rounded-full bg-chart-2/35 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.15] [background-image:radial-gradient(circle_at_1px_1px,var(--color-foreground)_1px,transparent_0)] [background-size:24px_24px]" />
      </div>

      <header className="sticky top-4 z-20 px-4">
        <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-full border border-white/40 bg-background/55 p-1.5 pl-4 shadow-lg shadow-black/5 ring-1 ring-black/5 backdrop-blur-xl dark:border-white/10">
          <a href="#" onClick={go("/")} className="flex items-center gap-2 font-semibold tracking-tight">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18" cy="7" r="3" className="fill-primary" /></svg>
            <span className="hidden sm:inline">Orbit</span>
          </a>
          <nav aria-label="Main" className="relative mx-auto flex">
            <span
              aria-hidden
              className="absolute inset-y-0 rounded-full bg-foreground/[0.07] transition-transform duration-300 ease-out-expo dark:bg-white/10"
              style={{ width: \`\${100 / LINKS.length}%\`, transform: \`translateX(\${active * 100}%)\` }}
            />
            {LINKS.map((l, i) => (
              <a
                key={l}
                href="#"
                onClick={(e) => { go(path(l))(e); setActive(i) }}
                aria-current={i === active ? "page" : undefined}
                className={cn("relative w-[4.5rem] rounded-full py-1.5 text-center text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:w-24 sm:text-sm", i === active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {l}
              </a>
            ))}
          </nav>
          <LinkButton href="#" onPress={() => toast("Would open app.orbit.design", { description: "Your canvases and recent files." })} size="sm" className="hidden rounded-full sm:inline-flex">Launch app <ArrowUpRight /></LinkButton>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pb-16 pt-20 text-center sm:pt-24">
        <h1 className="text-balance text-5xl font-semibold tracking-tighter sm:text-7xl">Design in orbit.</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-foreground/70">A multiplayer canvas where ideas, docs and prototypes live side by side.</p>
        <div className="mt-8 flex justify-center gap-3">
          <LinkButton href="#" onPress={() => setCta({ title: "Start for free", text: "Free for up to 3 canvases. We\\'ll send a link to set up your team.", submit: "Create account", done: "Check your inbox" })} size="lg" className="rounded-full">Start for free</LinkButton>
          <LinkButton href="#" onPress={() => setVideo(true)} size="lg" variant="glass" className="rounded-full">Watch film</LinkButton>
        </div>
      </div>
      <VideoDialog title="Design in orbit" isOpen={video} onOpenChange={setVideo} />
      <CtaDialog cta={cta} onClose={() => setCta(null)} />
      <Toaster />
    </div>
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

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
const path = (label: string) => "/" + label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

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