var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form, TextField } from "react-aria-components"
import { ArrowRight, Check } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { FieldError, Label } from "@/components/ui/field"
import { Input } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Footer: with newsletter",
  description: "A footer led by a newsletter signup on the left (with validation and success state) and three compact link columns on the right.",
  category: "Marketing",
  tags: ["footer", "newsletter", "subscribe", "email", "links"],
  agent: "Use on content-heavy or e-commerce sites. Replace the onSubmit handler with your ESP call; edit COLUMNS.",
  height: 430,
} satisfies Meta

const COLUMNS = [
  { title: "Shop", links: ["Coffee", "Equipment", "Subscriptions", "Gift cards"] },
  { title: "Learn", links: ["Brew guides", "Origins", "Journal", "Wholesale"] },
  { title: "Help", links: ["Shipping", "Returns", "FAQ", "Contact"] },
]

export default function FooterNewsletter() {
  const [subscribed, setSubscribed] = React.useState(false)
  return (
    <footer className="bg-muted/50">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr]">
          <div className="max-w-md">
            <a href="#" onClick={go("/")} className="text-xl font-semibold tracking-tight">Lumen Roasters</a>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight">Fresh drops, first.</h2>
            <p className="mt-2 text-sm text-muted-foreground">New single origins every other Friday, brew tips, and 10% off your first bag.</p>
            {subscribed ? (
              <p role="status" className="mt-6 flex items-center gap-2 text-sm font-medium text-success animate-fade-in"><Check className="size-4" /> You're on the list. Check your inbox.</p>
            ) : (
              <Form className="mt-6" onSubmit={(e) => { e.preventDefault(); setSubscribed(true) }}>
                <TextField name="email" type="email" isRequired className="flex flex-col gap-2">
                  <Label className="sr-only">Email</Label>
                  <div className="flex gap-2">
                    <Input placeholder="you@example.com" className="h-10 bg-background" />
                    <Button type="submit" size="lg" aria-label="Subscribe" className="shrink-0">Subscribe <ArrowRight className="hidden sm:block" /></Button>
                  </div>
                  <FieldError />
                </TextField>
              </Form>
            )}
            <p className="mt-3 text-xs text-muted-foreground">Unsubscribe anytime. We never share your email.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {c.links.map((l) => <li key={l}><a href="#" onClick={go(path(l))} className="transition-colors hover:text-primary">{l}</a></li>)}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© 2026 Lumen Roasters · Roasted in Portland, Oregon</p>
          <p className="flex gap-4"><a href="#" onClick={go("/privacy")} className="hover:text-foreground">Privacy</a><a href="#" onClick={go("/terms")} className="hover:text-foreground">Terms</a><a href="#" onClick={go("/accessibility")} className="hover:text-foreground">Accessibility</a></p>
        </div>
      </div>
      <Toaster />
    </footer>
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