var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowRight, Menu, X, CircleCheck, Play } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { LinkButton, Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Navbar: simple",
  description: "A clean top navigation bar with logo, centered links with an active state, sign in and primary CTA, collapsing to a dropdown panel on phones.",
  category: "Marketing",
  tags: ["navbar", "header", "navigation", "top bar", "responsive"],
  agent: "Default site header. Edit LINKS (mark the current page with \`current\`). The mobile panel is a simple toggled region with aria-expanded.",
  height: 420,
} satisfies Meta

const LINKS = [
  { label: "Product", href: "#", current: true },
  { label: "Customers", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "Changelog", href: "#" },
  { label: "Docs", href: "#" },
]

export default function NavbarSimple() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  const [video, setVideo] = React.useState(false)
  const [current, setCurrent] = React.useState(LINKS.find((l) => l.current)?.label)
  const [open, setOpen] = React.useState(false)
  return (
    <div className="min-h-[420px] bg-background">
      <header className="relative z-20 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
          <a href="#" onClick={go("/")} className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="size-6 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />
            Lumen
          </a>
          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={(e) => { go(path(l.label))(e); setCurrent(l.label) }}
                aria-current={l.label === current ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent hover:text-foreground",
                  l.label === current ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:ml-0 md:flex">
            <LinkButton href="#" onPress={() => toast("Would open /sign-in")} variant="ghost" size="sm">Sign in</LinkButton>
            <LinkButton href="#" onPress={() => setCta({ title: "Get started", text: "Free for up to 10k tracked users. We\\'ll send a link to set up your project.", submit: "Create account", done: "Check your inbox" })} size="sm">Get started</LinkButton>
          </div>
          <AriaButton
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="navbar-simple-panel"
            onPress={() => setOpen((o) => !o)}
            className="ml-auto grid size-9 place-items-center rounded-lg border outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </AriaButton>
        </div>
        {open ? (
          <div id="navbar-simple-panel" className="absolute inset-x-0 top-full border-b bg-background px-4 pb-5 pt-2 shadow-lg animate-slide-in-top md:hidden">
            <nav aria-label="Mobile" className="grid">
              {LINKS.map((l) => (
                <a key={l.label} href={l.href} onClick={(e) => { go(path(l.label))(e); setCurrent(l.label); setOpen(false) }} className="rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-accent">{l.label}</a>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <LinkButton href="#" onPress={() => toast("Would open /sign-in")} variant="outline">Sign in</LinkButton>
              <LinkButton href="#" onPress={() => setCta({ title: "Get started", text: "Free for up to 10k tracked users. We\\'ll send a link to set up your project.", submit: "Create account", done: "Check your inbox" })}>Get started</LinkButton>
            </div>
          </div>
        ) : null}
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-16 text-center sm:px-6 sm:pt-24">
        <Badge variant="outline" className="gap-2"><span className="size-1.5 rounded-full bg-success" /> Lumen 3.0 is live</Badge>
        <h1 className="mx-auto mt-5 max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Product analytics without the SQL</h1>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground">Answer any question about your users in seconds. Then share it with your team.</p>
        <LinkButton href="#" onPress={() => setVideo(true)} variant="link" className="mt-4">See it in action <ArrowRight /></LinkButton>
      </div>
      <VideoDialog title="Lumen in action" isOpen={video} onOpenChange={setVideo} />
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