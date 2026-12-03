var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Form, Link as AriaLink } from "react-aria-components"
import { ArrowRight, BarChart3, Bot, Check, ChevronRight, Inbox, Layers, Menu as MenuIcon, MessageSquareText, Quote, Sparkles, Tags, Users, X, Zap } from "@/components/ui/icons"
import { Accordion, AccordionItem } from "@/components/ui/accordion"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Button, LinkButton } from "@/components/ui/button"
import { Marquee } from "@/components/ui/marquee"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { NumberTicker } from "@/components/ui/number-ticker"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: marketing site",
  description: "Beacon, a complete cohesive landing page: sticky navbar with mobile menu and section links, hero with live product mockup, logo marquee, bento features, how-it-works, testimonials, pricing with billing toggle, FAQ, CTA and footer.",
  category: "Templates",
  tags: ["template", "landing page", "marketing", "website", "saas", "hero", "pricing", "faq", "footer"],
  agent: "Use as a full SaaS landing page. Replace BRAND copy, FEATURES, TESTIMONIALS, PLANS and FAQS. Navbar links scroll to sections by id; the pricing toggle switches monthly/annual prices. Every section is a private component you can reorder or remove.",
  height: 860,
} satisfies Meta

const SECTIONS = [{ id: "features", label: "Features" }, { id: "how", label: "How it works" }, { id: "customers", label: "Customers" }, { id: "pricing", label: "Pricing" }, { id: "faq", label: "FAQ" }]
const LOGOS = ["Northwind", "Lumen", "Halcyon", "Orbit", "Fieldnote", "Acme", "Copperleaf", "Vantage", "Kestrel", "Mosaic"]

const TESTIMONIALS = [
  { quote: "We used to read feedback in five different tools. Beacon clusters it automatically, and our roadmap meetings went from two hours to twenty minutes.", name: "Priya Raman", role: "VP Product, Halcyon" },
  { quote: "The AI summaries are scarily good. It found a pricing complaint hiding in 400 support tickets that none of us had noticed.", name: "Lucas Moreau", role: "Head of CX, Orbit" },
  { quote: "Closing the loop is my favourite feature. Customers get an email the day we ship what they asked for. NPS went up 14 points.", name: "Amara Okafor", role: "Founder, Fieldnote" },
]

const PLANS = [
  { name: "Starter", monthly: 0, annual: 0, desc: "For small teams getting organised", features: ["1,000 feedback items / mo", "3 integrations", "Public roadmap", "Community support"], cta: "Start free" },
  { name: "Growth", monthly: 59, annual: 49, desc: "For product teams that ship weekly", features: ["Unlimited feedback", "AI clustering & summaries", "All 40+ integrations", "Close-the-loop emails", "Priority support"], cta: "Start 14-day trial", featured: true },
  { name: "Enterprise", monthly: null, annual: null, desc: "For companies with advanced needs", features: ["SSO & SCIM", "Custom data retention", "Dedicated success manager", "99.99% uptime SLA"], cta: "Talk to sales" },
]

const FAQS = [
  { q: "Where does Beacon pull feedback from?", a: "Intercom, Zendesk, Slack, Gong, app store reviews, email, and our own in-app widget, plus 40 more. Anything else can come in through the API or a CSV." },
  { q: "How does the AI clustering work?", a: "Every piece of feedback is embedded and grouped with similar requests, even when customers use different words. You can merge, split and rename clusters; Beacon learns from your edits." },
  { q: "Is our customer data used to train models?", a: "Never. Your data is only used to serve your workspace. We're SOC 2 Type II certified and offer EU data residency." },
  { q: "Can we try it before buying?", a: "Yes. Growth includes a 14-day trial with no card required, and we'll import your last 90 days of feedback for free." },
]

function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="relative grid size-7 place-items-center rounded-lg bg-foreground text-background">
        <span className="absolute size-2.5 rounded-full bg-gradient-to-br from-brand-from to-brand-to" />
        <span className="absolute size-5 rounded-full border border-background/40" />
      </span>
      Beacon
    </span>
  )
}

function useScrollTo() {
  return (id: string) => {
    const el = document.getElementById(\`mk-\${id}\`)
    if (!el) return
    scrollWithin(el, "start", "smooth")
    // Mark the section we jumped to so the navbar can highlight it and styles can react.
    el.setAttribute("data-arrived", "")
    setTimeout(() => el.removeAttribute("data-arrived"), 1200)
  }
}

function SignInDialog({ trigger }: { trigger: React.ReactElement }) {
  return (
    <Dialog>
      {trigger}
      <DialogContent size="sm" aria-label="Sign in to Beacon">
        {({ close }) => (
          <Form onSubmit={(e) => { e.preventDefault(); close(); toast.success("Signed in", { description: "Taking you to your Beacon workspace." }) }}>
            <DialogHeader><DialogTitle>Sign in to Beacon</DialogTitle></DialogHeader>
            <DialogBody className="grid gap-4">
              <TextField label="Work email" name="email" type="email" isRequired autoFocus />
              <TextField label="Password" name="password" type="password" isRequired />
            </DialogBody>
            <DialogFooter><Button variant="outline" onPress={close}>Cancel</Button><Button type="submit">Sign in</Button></DialogFooter>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Navbar() {
  const [open, setOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const scrollTo = useScrollTo()
  const [active, setActive] = React.useState<string | null>(null)
  const go = (id: string) => { setActive(id); scrollTo(id) }
  React.useEffect(() => {
    const io = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id.replace("mk-", "")) }, { rootMargin: "-40% 0px -55% 0px" })
    SECTIONS.forEach((s) => { const el = document.getElementById(\`mk-\${s.id}\`); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on(); window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])
  return (
    <header className={cn("sticky top-0 z-40 transition-colors", scrolled || open ? "border-b bg-background/85 backdrop-blur-md" : "border-b border-transparent")}>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <AriaLink href="#" onPress={() => { setActive(null); scrollTo("top") }} aria-label="Beacon home" className="outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><Logo /></AriaLink>
        <ul className="hidden items-center gap-1 md:flex">
          {SECTIONS.map((s) => <li key={s.id}><AriaButton onPress={() => go(s.id)} aria-current={active === s.id ? "true" : undefined} className={cn("rounded-md px-3 py-1.5 text-sm text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", active === s.id && "text-foreground")}>{s.label}</AriaButton></li>)}
        </ul>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <SignInDialog trigger={<Button variant="ghost" size="sm">Sign in</Button>} />
          <Button size="sm" onPress={() => go("pricing")}>Start free<ArrowRight /></Button>
        </div>
        <Button variant="ghost" size="icon-sm" className="ml-auto md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onPress={() => setOpen((o) => !o)}>{open ? <X /> : <MenuIcon />}</Button>
      </nav>
      {open ? (
        <div className="animate-fade-in border-t px-4 pb-4 md:hidden">
          <ul className="py-2">{SECTIONS.map((s) => <li key={s.id}><AriaButton onPress={() => { setOpen(false); go(s.id) }} className="flex w-full items-center justify-between rounded-md px-2 py-2.5 text-left outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{s.label}<ChevronRight className="size-4 text-muted-foreground" /></AriaButton></li>)}</ul>
          <div className="grid grid-cols-2 gap-2"><SignInDialog trigger={<Button variant="outline">Sign in</Button>} /><Button onPress={() => { setOpen(false); go("pricing") }}>Start free</Button></div>
        </div>
      ) : null}
    </header>
  )
}

function ProductMockup() {
  const [active, setActive] = React.useState(0)
  const clusters = [
    { title: "Bulk edit for tasks", count: 214, trend: "+38%", tone: "bg-chart-1", quotes: ["Please let me change due dates on many tasks at once", "Bulk editing would save me an hour a week"] },
    { title: "Calendar sync is slow", count: 162, trend: "+12%", tone: "bg-chart-2", quotes: ["Events take 10 minutes to appear", "Google Calendar sync lags behind"] },
    { title: "Dark mode for mobile", count: 98, trend: "+4%", tone: "bg-chart-3", quotes: ["My eyes at 11pm say thank you in advance", "Dark mode on iOS please"] },
    { title: "Export to CSV", count: 71, trend: "−2%", tone: "bg-chart-4", quotes: ["Need CSV export for finance", "Let us export filtered views"] },
  ]
  const c = clusters[active]
  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-x-10 -top-10 bottom-0 -z-10 rounded-[3rem] bg-gradient-to-b from-brand-from/20 via-brand-to/10 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-foreground/10">
        <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-foreground/15" /><span className="size-2.5 rounded-full bg-foreground/15" /><span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="mx-auto rounded-md border bg-background px-3 py-0.5 text-[11px] text-muted-foreground">app.beacon.so/insights</span>
        </div>
        <div className="grid md:grid-cols-[12rem_1fr_16rem]">
          <aside className="hidden border-r bg-sidebar p-3 text-xs md:block">
            {[[Inbox, "Inbox", "1.2k"], [Layers, "Insights", ""], [BarChart3, "Trends", ""], [Tags, "Tags", ""], [Users, "Customers", ""]].map(([I, l, n], i) => {
              const Icon = I as typeof Inbox
              return <div key={l as string} className={cn("mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5", i === 1 ? "bg-sidebar-accent font-medium" : "text-muted-foreground")}><Icon className="size-3.5" />{l as string}<span className="ml-auto">{n as string}</span></div>
            })}
          </aside>
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">Top requests this month</p><span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"><Sparkles className="size-3" />AI clustered</span></div>
            <ul className="space-y-1.5">
              {clusters.map((cl, i) => (
                <li key={cl.title}>
                  <AriaButton onPress={() => setActive(i)} className={cn("flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm outline-none transition-all data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", active === i ? "border-primary/40 bg-primary/[0.05] shadow-sm" : "bg-background data-[hovered]:border-foreground/20")}>
                    <span className={cn("size-2 rounded-full", cl.tone)} />
                    <span className="min-w-0 flex-1 truncate font-medium">{cl.title}</span>
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:w-24"><span className={cn("block h-full rounded-full", cl.tone)} style={{ width: \`\${(cl.count / 214) * 100}%\` }} /></span>
                    <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">{cl.count}</span>
                  </AriaButton>
                </li>
              ))}
            </ul>
          </div>
          <div key={active} className="hidden animate-fade-in border-l p-4 md:block">
            <p className="text-xs text-muted-foreground">Cluster</p>
            <p className="text-sm font-semibold">{c.title}</p>
            <p className="mt-1 text-xs text-success">{c.trend} vs last month</p>
            <div className="mt-3 space-y-2">{c.quotes.map((q, i) => <div key={q} className="rounded-lg bg-muted/60 p-2.5 text-xs"><Quote className="mb-1 size-3 text-muted-foreground" />{q}<p className="mt-1.5 text-[10px] text-muted-foreground">{["Intercom", "Slack"][i]} · {["Acme", "Lumen"][i]}</p></div>)}</div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground"><AvatarGroup people={[{ name: "Ana Diaz" }, { name: "Ben Ito" }, { name: "Cleo Park" }]} size="xs" />+{c.count - 3} customers</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  const go = useScrollTo()
  return (
    <section className="relative isolate overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:radial-gradient(60%_50%_at_50%_0%,black,transparent)]" style={{ backgroundImage: "linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      <div className="mx-auto max-w-6xl text-center">
        <AriaButton onPress={() => go("features")} className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-xs font-medium shadow-xs outline-none data-[hovered]:border-foreground/20 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
          <span className="rounded-full bg-gradient-to-r from-brand-from to-brand-to px-2 py-0.5 text-white">New</span>Beacon AI now writes your release notes<ChevronRight className="size-3.5 text-muted-foreground" />
        </AriaButton>
        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl lg:leading-[1.02]">Hear every customer. <span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-transparent">Build what matters.</span></h1>
        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground sm:text-xl">Beacon collects feedback from every channel, clusters it with AI, and tells you what to build next, with the receipts to prove it.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="xl" onPress={() => go("pricing")}>Start free trial<ArrowRight /></Button>
          <Button size="xl" variant="outline" onPress={() => go("how")}>See how it works</Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">14-day trial · No credit card · Import 90 days of feedback free</p>
        <div className="mt-16 text-left"><ProductMockup /></div>
      </div>
    </section>
  )
}

function Logos() {
  return (
    <section aria-label="Customers" className="border-y bg-muted/30 py-10">
      <p className="text-center text-sm text-muted-foreground">Trusted by 2,400+ product teams</p>
      <Marquee className="mt-6" duration={35} gap="3.5rem">
        {LOGOS.map((l, i) => <span key={l} className={cn("whitespace-nowrap text-xl font-semibold tracking-tight text-muted-foreground/70", i % 3 === 1 && "font-display text-2xl font-normal italic", i % 3 === 2 && "font-mono text-lg uppercase tracking-widest")}>{l}</span>)}
      </Marquee>
    </section>
  )
}

function Features() {
  return (
    <section id="mk-features" className="scroll-mt-16 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary">Features</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">From scattered feedback to a roadmap you can defend.</h2>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-6">
          <article className="overflow-hidden rounded-3xl border bg-card p-7 md:col-span-4">
            <Bot className="size-6 text-primary" />
            <h3 className="mt-5 text-xl font-semibold tracking-tight">AI that reads everything</h3>
            <p className="mt-2 max-w-md text-muted-foreground">Beacon reads every ticket, call transcript and review, then groups them into clear themes with sentiment and revenue attached.</p>
            <div aria-hidden className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {["Bulk edit", "Slow sync", "Dark mode", "CSV export", "SSO", "Offline", "Templates", "API limits", "Mobile widgets", "Recurring tasks"].map((t, i) => (
                <span key={t} className={cn("truncate rounded-lg border px-2.5 py-2 text-center text-xs", i < 3 ? "border-primary/30 bg-primary/[0.06] font-medium text-primary" : "bg-background text-muted-foreground")}>{t}</span>
              ))}
            </div>
          </article>
          <article className="rounded-3xl border bg-foreground p-7 text-background md:col-span-2">
            <Zap className="size-6" />
            <h3 className="mt-5 text-xl font-semibold tracking-tight">Live in 5 minutes</h3>
            <p className="mt-2 text-background/70">Connect your tools with one click. History imports automatically.</p>
            <p className="mt-8 text-5xl font-semibold tabular-nums tracking-tight"><NumberTicker value={40} />+</p>
            <p className="text-sm text-background/60">native integrations</p>
          </article>
          <article className="rounded-3xl border bg-card p-7 md:col-span-2">
            <MessageSquareText className="size-6 text-primary" />
            <h3 className="mt-5 text-xl font-semibold tracking-tight">Close the loop</h3>
            <p className="mt-2 text-muted-foreground">When you ship, everyone who asked gets a personal update. Automatically.</p>
          </article>
          <article className="rounded-3xl border bg-card p-7 md:col-span-2">
            <BarChart3 className="size-6 text-primary" />
            <h3 className="mt-5 text-xl font-semibold tracking-tight">Revenue-weighted</h3>
            <p className="mt-2 text-muted-foreground">See which requests matter to your biggest accounts and your churn risks.</p>
          </article>
          <article className="rounded-3xl border bg-gradient-to-br from-brand-from/10 to-brand-to/15 p-7 md:col-span-2">
            <Layers className="size-6 text-primary" />
            <h3 className="mt-5 text-xl font-semibold tracking-tight">Public roadmap</h3>
            <p className="mt-2 text-muted-foreground">Share what's next, collect votes and keep customers in the loop.</p>
          </article>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Connect your channels", d: "Intercom, Zendesk, Slack, Gong, app stores, email. Beacon backfills 90 days." },
    { n: "02", t: "Let AI find the themes", d: "Feedback is deduplicated and clustered, with sentiment and revenue attached." },
    { n: "03", t: "Prioritise and ship", d: "Push themes to Linear or Jira, then notify every customer who asked." },
  ]
  return (
    <section id="mk-how" className="scroll-mt-16 border-y bg-muted/30 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-4xl font-semibold tracking-tight sm:text-5xl">How it works</h2>
        <ol className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.n} className="relative">
              {i < 2 ? <span aria-hidden className="absolute left-14 right-0 top-5 hidden h-px bg-gradient-to-r from-border to-transparent md:block" /> : null}
              <span className="grid size-10 place-items-center rounded-full border bg-background font-mono text-sm font-semibold shadow-xs">{s.n}</span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section id="mk-customers" className="scroll-mt-16 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:items-end">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Loved by product teams.</h2>
          <dl className="grid grid-cols-3 gap-4 text-center lg:text-left">
            {[[14, "pt NPS lift"], [6, "hours saved / PM / week"], [3, "× faster prioritisation"]].map(([v, l]) => <div key={l}><dd className="text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl"><NumberTicker value={v as number} /></dd><dt className="mt-1 text-sm text-muted-foreground">{l}</dt></div>)}
          </dl>
        </div>
        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <li key={t.name} className={cn("flex flex-col rounded-3xl border p-7", i === 1 ? "bg-foreground text-background" : "bg-card")}>
              <Quote className={cn("size-6", i === 1 ? "text-background/40" : "text-primary/40")} />
              <blockquote className="mt-4 flex-1 text-pretty leading-relaxed">"{t.quote}"</blockquote>
              <div className="mt-6 flex items-center gap-3"><Avatar name={t.name} size="md" /><div><p className="font-medium">{t.name}</p><p className={cn("text-sm", i === 1 ? "text-background/60" : "text-muted-foreground")}>{t.role}</p></div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Pricing() {
  const [cycle, setCycle] = React.useState("annual")
  return (
    <section id="mk-pricing" className="scroll-mt-16 border-y bg-muted/30 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Simple, honest pricing</h2>
          <p className="mt-4 text-lg text-muted-foreground">Start free. Upgrade when Beacon is paying for itself.</p>
          <SegmentedControl aria-label="Billing cycle" value={cycle} onChange={setCycle} className="mx-auto mt-8">
            <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
            <SegmentedControlItem value="annual">Annual <span className="ml-1 rounded-full bg-success/15 px-1.5 text-[10px] font-semibold text-success">−17%</span></SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {PLANS.map((p) => {
            const price = cycle === "annual" ? p.annual : p.monthly
            return (
              <div key={p.name} className={cn("relative flex flex-col rounded-3xl border bg-card p-7", p.featured && "border-primary/40 shadow-xl shadow-primary/10 ring-1 ring-primary/20")}>
                {p.featured ? <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-brand-from to-brand-to px-3 py-1 text-xs font-medium text-white">Most popular</span> : null}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
                <p className="mt-6 flex items-baseline gap-1">
                  {price === null ? <span className="text-4xl font-semibold tracking-tight">Custom</span> : <><span className="text-5xl font-semibold tabular-nums tracking-tight">\${price}</span><span className="text-muted-foreground">/ seat / mo</span></>}
                </p>
                <Button variant={p.featured ? "default" : "outline"} className="mt-6 w-full" onPress={() => (p.monthly === null ? toast("Thanks, a sales specialist will be in touch", { description: "Expect an email within one business day." }) : toast.success(p.monthly === 0 ? "Your free Starter workspace is ready" : \`Your 14-day \${p.name} trial has started\`, { description: p.monthly === 0 ? "Invite your team and connect your first source." : "No card needed. We'll remind you 3 days before it ends." }))}>{p.cta}</Button>
                <ul className="mt-7 space-y-3 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>)}</ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="mk-faq" className="scroll-mt-16 px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-4xl font-semibold tracking-tight">Questions, answered</h2>
          <p className="mt-4 text-muted-foreground">Can't find what you're looking for? <AriaLink href="#" onPress={() => toast("Chat opened", { description: "Someone from the Beacon team usually replies in a few minutes." })} className="font-medium text-primary underline-offset-4 data-[hovered]:underline">Chat with our team</AriaLink>.</p>
        </div>
        <Accordion variant="separated" defaultExpandedKeys={["q0"]}>
          {FAQS.map((f, i) => <AccordionItem key={f.q} id={\`q\${i}\`} title={f.q}><p className="text-muted-foreground">{f.a}</p></AccordionItem>)}
        </Accordion>
      </div>
    </section>
  )
}

function Cta() {
  const go = useScrollTo()
  return (
    <section className="px-4 pb-24 sm:px-6">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-foreground px-6 py-16 text-center text-background sm:px-16">
        <div aria-hidden className="absolute left-1/2 top-full -z-10 h-80 w-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-brand-from to-brand-to opacity-60 blur-3xl" />
        <h2 className="mx-auto max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Your customers are already telling you what to build.</h2>
        <p className="mx-auto mt-4 max-w-xl text-background/70">Start listening in five minutes. Free for 14 days.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="#" size="xl" onPress={() => go("pricing")} className="bg-background text-foreground data-[hovered]:bg-background/90">Start free trial<ArrowRight /></LinkButton>
          <LinkButton href="#" size="xl" variant="ghost" onPress={() => toast.success("Demo request received", { description: "Pick a time from the email we just sent you." })} className="text-background data-[hovered]:bg-background/10 data-[hovered]:text-background">Book a demo</LinkButton>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const go = useScrollTo()
  const cols = [["Product", ["Features", "Integrations", "Pricing", "Changelog", "Roadmap"]], ["Company", ["About", "Customers", "Careers", "Blog", "Press"]], ["Resources", ["Docs", "API", "Guides", "Status", "Security"]]] as const
  return (
    <footer className="border-t px-4 pt-16 pb-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">The customer feedback platform for product teams who want to build the right thing.</p>
          <div className="mt-5 flex gap-1">{[{ l: "X", I: XIcon }, { l: "GitHub", I: GitHubIcon }, { l: "LinkedIn", I: LinkedInIcon }].map(({ l, I }) => <AriaLink key={l} href="#" onPress={() => toast(\`Opening Beacon on \${l}\`)} aria-label={\`Beacon on \${l}\`} className="grid size-9 place-items-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><I className="size-4" /></AriaLink>)}</div>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <p className="text-sm font-medium">{h}</p>
            <ul className="mt-4 space-y-2.5 text-sm">{links.map((l) => <li key={l}><AriaLink href="#" onPress={() => { const id = ({ Features: "features", Pricing: "pricing", Customers: "customers" } as Record<string, string>)[l]; if (id) go(id); else toast(\`Opening \${l}\`) }} className="text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{l}</AriaLink></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-14 flex max-w-6xl flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <p>© 2026 Beacon Labs, Inc. All rights reserved.</p>
        <p className="flex gap-4"><span>Privacy</span><span>Terms</span><span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-success" />All systems normal</span></p>
      </div>
    </footer>
  )
}

export default function TemplateMarketingSite() {
  return (
    <div id="mk-top" className="bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />
        <Logos />
        <Features />
        <HowItWorks />
        <Testimonials />
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <Footer />
      <Toaster />
    </div>
  )
}
`;export{e as default};