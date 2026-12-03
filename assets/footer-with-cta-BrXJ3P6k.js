var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, CircleCheck } from "@/components/ui/icons"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { LinkButton, Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Footer: with CTA card",
  description: "A footer topped by a floating call-to-action card that overlaps the section above, followed by brand, link columns and socials.",
  category: "Marketing",
  tags: ["footer", "cta", "call to action", "overlap", "links"],
  agent: "Use as the last section of a landing page to combine the final CTA and footer. Edit the CTA copy and COLUMNS. The card overlaps via negative margin.",
  height: 520,
} satisfies Meta

const COLUMNS = [
  { title: "Product", links: ["Boards", "Docs", "Automations", "Templates"] },
  { title: "Company", links: ["About", "Customers", "Careers", "Blog"] },
  { title: "Legal", links: ["Privacy", "Terms", "DPA", "Security"] },
]

export default function FooterWithCta() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <div className="bg-background pt-24">
      <footer className="bg-muted/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative isolate -translate-y-16 overflow-hidden rounded-3xl bg-foreground px-6 py-10 text-background shadow-xl sm:px-12 sm:py-12">
            <div aria-hidden className="absolute -right-10 -top-24 -z-10 size-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-70 blur-3xl" />
            <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Ready when your team is.</h2>
                <p className="mt-2 max-w-md opacity-70">Free for 14 days, then $8 per member. Bring your Asana or Notion boards with you.</p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <LinkButton href="#" onPress={() => setCta({ title: "Start your free trial", text: "14 days free, then $8 per member. Bring your Asana or Notion boards.", submit: "Start free trial", done: "Your trial has started" })} size="lg" className="bg-background text-foreground data-[hovered]:bg-background/90">Start free trial <ArrowRight /></LinkButton>
                <LinkButton href="#" onPress={() => setCta({ title: "Talk to sales", text: "Tell us where to reach you and someone from our team will reply within a day.", submit: "Contact sales", done: "Thanks, we'll be in touch" })} size="lg" variant="ghost" className="border border-background/25 text-background data-[hovered]:bg-background/10">Talk to sales</LinkButton>
              </div>
            </div>
          </div>

          <div className="-mt-4 grid gap-10 pb-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <a href="#" onClick={go("/")} className="flex items-center gap-2 font-semibold tracking-tight">
                <svg viewBox="0 0 24 24" className="size-6 text-primary" aria-hidden><rect x="3" y="3" width="7" height="18" rx="2" fill="currentColor" /><rect x="14" y="3" width="7" height="11" rx="2" fill="currentColor" opacity=".55" /></svg>
                Trellis
              </a>
              <p className="mt-3 max-w-xs text-sm text-muted-foreground">Project boards that keep everyone in the loop, without the meetings.</p>
              <div className="mt-5 flex gap-4 text-muted-foreground">
                <a href="#" onClick={go("Trellis on X")} aria-label="X" className="hover:text-foreground"><XIcon className="size-4" /></a>
                <a href="#" onClick={go("Trellis on GitHub")} aria-label="GitHub" className="hover:text-foreground"><GitHubIcon className="size-4" /></a>
                <a href="#" onClick={go("Trellis on LinkedIn")} aria-label="LinkedIn" className="hover:text-foreground"><LinkedInIcon className="size-4" /></a>
              </div>
            </div>
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h3 className="text-sm font-medium">{c.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {c.links.map((l) => <li key={l}><a href="#" onClick={go(path(l))} className="hover:text-foreground">{l}</a></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <p className="border-t py-6 text-xs text-muted-foreground">© 2026 Trellis Software Ltd. Registered in England & Wales.</p>
        </div>
      </footer>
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
`;export{e as default};