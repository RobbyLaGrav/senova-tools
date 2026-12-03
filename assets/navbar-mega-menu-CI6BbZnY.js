var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Header, Menu, MenuItem, MenuSection, MenuTrigger, Popover, Separator } from "react-aria-components"
import { ArrowRight, BarChart3, BookOpen, Boxes, Building2, ChevronDown, CreditCard, FileCode as FileCode2, GraduationCap, Landmark, Menu as MenuIcon, Newspaper, Receipt, Rocket, ShoppingBag, Sparkles, Users, Workflow, CircleCheck } from "@/components/ui/icons"
import { type Icon as LucideIcon } from "@/components/ui/icons"
import { LinkButton, Button } from "@/components/ui/button"
import { popoverSurface } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"

export const meta = {
  title: "Navbar: mega menu",
  description: "A header with rich dropdown panels: icon-led items with descriptions, a secondary column and a featured promo, all keyboard navigable via React Aria menus.",
  category: "Marketing",
  tags: ["navbar", "mega menu", "dropdown", "header", "navigation", "menu"],
  agent: "Use for products with many sections. Edit MENUS (each panel has \`items\`, \`more\` links and a \`feature\`). Arrow keys move through items; Escape closes.",
  height: 560,
} satisfies Meta

type Item = { id: string; title: string; desc: string; icon: LucideIcon }
type Panel = { label: string; items: Item[]; more: { title: string; links: string[] }; feature: { eyebrow: string; title: string; cta: string } }

const MENUS: Panel[] = [
  {
    label: "Products",
    items: [
      { id: "payments", title: "Payments", desc: "Accept cards, wallets and bank debits in 135 currencies.", icon: CreditCard },
      { id: "billing", title: "Billing", desc: "Subscriptions, usage-based pricing and smart dunning.", icon: Receipt },
      { id: "connect", title: "Connect", desc: "Pay out sellers and service providers on your platform.", icon: Boxes },
      { id: "treasury", title: "Treasury", desc: "Embedded accounts with yield, cards and transfers.", icon: Landmark },
      { id: "radar", title: "Radar", desc: "ML fraud prevention trained on billions of payments.", icon: Sparkles },
      { id: "insights", title: "Insights", desc: "Revenue analytics and exports to your warehouse.", icon: BarChart3 },
    ],
    more: { title: "Developers", links: ["API reference", "SDKs", "Webhooks", "Sandbox"] },
    feature: { eyebrow: "New", title: "Tap to Pay on iPhone, now in 22 countries", cta: "Learn more" },
  },
  {
    label: "Solutions",
    items: [
      { id: "startups", title: "Startups", desc: "Launch fast with credits and a free first year.", icon: Rocket },
      { id: "enterprise", title: "Enterprise", desc: "Global scale with dedicated support and SLAs.", icon: Building2 },
      { id: "saas", title: "SaaS", desc: "Recurring revenue, invoicing and tax, automated.", icon: Workflow },
      { id: "marketplaces", title: "Marketplaces", desc: "Onboard sellers and split payments instantly.", icon: ShoppingBag },
    ],
    more: { title: "Industries", links: ["Retail", "Healthcare", "Education", "Nonprofits"] },
    feature: { eyebrow: "Case study", title: "How Fernway cut payment failures by 38%", cta: "Read story" },
  },
  {
    label: "Resources",
    items: [
      { id: "docs", title: "Documentation", desc: "Guides and references for every product.", icon: FileCode2 },
      { id: "guides", title: "Guides", desc: "Playbooks on pricing, tax and global expansion.", icon: BookOpen },
      { id: "academy", title: "Academy", desc: "Free courses for finance and engineering teams.", icon: GraduationCap },
      { id: "community", title: "Community", desc: "Meetups, forums and our developer Discord.", icon: Users },
    ],
    more: { title: "Company", links: ["Blog", "Newsroom", "Careers", "Contact"] },
    feature: { eyebrow: "Report", title: "The 2026 State of Online Payments", cta: "Download" },
  },
]

const itemCls = "group flex cursor-default gap-3 rounded-xl p-3 outline-none transition-colors data-[focused]:bg-accent"

function MegaPanel({ panel }: { panel: Panel }) {
  return (
    <Popover placement="bottom start" offset={10} className={cn(popoverSurface, "w-[min(calc(100vw-2rem),760px)] overflow-hidden p-0")}>
      <div className="grid md:grid-cols-[1fr_15rem]">
        <Menu aria-label={panel.label} className="grid content-start gap-1 p-3 outline-none sm:grid-cols-2" onAction={() => {}}>
          {panel.items.map(({ id, title, desc, icon: Icon }) => (
            <MenuItem key={id} id={id} href="#" textValue={title} className={itemCls}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-background text-muted-foreground transition-colors group-data-[focused]:border-primary/30 group-data-[focused]:text-primary">
                <Icon className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{desc}</span>
              </span>
            </MenuItem>
          ))}
        </Menu>
        <div className="hidden flex-col gap-4 border-l bg-muted/50 p-5 md:flex">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{panel.more.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {panel.more.links.map((l) => <li key={l}><a href="#" className="hover:text-primary">{l}</a></li>)}
            </ul>
          </div>
          <a href="#" className="group mt-auto block overflow-hidden rounded-xl bg-gradient-to-br from-brand-from to-brand-to p-4 text-white">
            <span className="text-[11px] font-medium uppercase tracking-wider text-white/80">{panel.feature.eyebrow}</span>
            <span className="mt-1 block text-sm font-semibold leading-snug">{panel.feature.title}</span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium">{panel.feature.cta} <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" /></span>
          </a>
        </div>
      </div>
    </Popover>
  )
}

export default function NavbarMegaMenu() {
  const [cta, setCta] = React.useState<Cta | null>(null)
  return (
    <div className="min-h-[560px] bg-background">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <a href="#" onClick={go("/")} className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <svg viewBox="0 0 24 24" className="size-6 text-primary" aria-hidden><path d="M4 7h16M4 12h10M4 17h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
            Tillpoint
          </a>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {MENUS.map((m) => (
              <MenuTrigger key={m.label}>
                <AriaButton className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[pressed]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring aria-expanded:bg-accent aria-expanded:text-foreground">
                  {m.label}
                  <ChevronDown className="size-3.5 transition-transform duration-200 [[aria-expanded=true]>&]:rotate-180" />
                </AriaButton>
                <MegaPanel panel={m} />
              </MenuTrigger>
            ))}
            <a href="#" onClick={go("/pricing")} className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">Pricing</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LinkButton href="#" onPress={() => toast("Would open /sign-in")} variant="ghost" size="sm" className="hidden sm:inline-flex">Sign in</LinkButton>
            <LinkButton href="#" onPress={() => setCta({ title: "Contact sales", text: "Tell us about your business and a payments specialist will reply within one business day.", submit: "Contact sales", done: "Thanks, we\\'ll be in touch" })} size="sm">Contact sales</LinkButton>
            <MenuTrigger>
              <AriaButton aria-label="Open navigation" className="grid size-9 place-items-center rounded-lg border outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring lg:hidden">
                <MenuIcon className="size-4" />
              </AriaButton>
              <Popover placement="bottom end" offset={8} className={cn(popoverSurface, "max-h-[70vh] w-[min(calc(100vw-2rem),320px)] overflow-auto p-1.5")}>
                <Menu aria-label="Navigation" className="outline-none">
                  {MENUS.map((m, i) => (
                    <MenuSection key={m.label}>
                      {i > 0 ? <Separator className="mx-2 my-1.5 h-px bg-border" /> : null}
                      <Header className="px-2.5 pb-1 pt-2 text-xs font-medium text-muted-foreground">{m.label}</Header>
                      {m.items.map(({ id, title, icon: Icon }) => (
                        <MenuItem key={id} id={\`m-\${id}\`} href="#" textValue={title} className="flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none data-[focused]:bg-accent">
                          <Icon className="size-4 text-muted-foreground" />{title}
                        </MenuItem>
                      ))}
                    </MenuSection>
                  ))}
                </Menu>
              </Popover>
            </MenuTrigger>
          </div>
        </div>
      </header>

      <div className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-0 [mask-image:linear-gradient(to_bottom,black_50%,transparent)] bg-[linear-gradient(115deg,transparent_40%,color-mix(in_oklch,var(--color-brand-from)_18%,transparent)_55%,color-mix(in_oklch,var(--color-brand-to)_18%,transparent)_70%,transparent_85%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Financial infrastructure to grow your revenue</h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">Join millions of businesses that use Tillpoint to accept payments, send payouts and manage money online.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="#" onPress={() => setCta({ title: "Start now", text: "Create an account to accept your first payment today. No setup fees.", submit: "Create account", done: "Check your inbox" })} size="lg">Start now <ArrowRight /></LinkButton>
            <LinkButton href="#" onPress={() => setCta({ title: "Contact sales", text: "Tell us about your business and a payments specialist will reply within one business day.", submit: "Contact sales", done: "Thanks, we\\'ll be in touch" })} size="lg" variant="outline">Contact sales</LinkButton>
          </div>
        </div>
      </div>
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
`;export{e as default};