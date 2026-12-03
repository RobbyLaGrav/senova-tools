var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink } from "react-aria-components"
import { ArrowLeft, ArrowRight, ChevronDown, Menu as MenuIcon, Pencil, Search, ThumbsDown, ThumbsUp } from "@/components/ui/icons"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Callout } from "@/components/ui/callout"
import { CodeBlock, CodeTabs } from "@/components/ui/code-block"
import { TableOfContents } from "@/components/ui/table-of-contents"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Docs: article with sidebar",
  description: "Documentation article page: grouped sidebar navigation, breadcrumbs, numbered steps, package-manager code tabs, callouts, an options table, feedback widget, prev/next links and a scrollspy table of contents.",
  category: "Content",
  tags: ["docs", "documentation", "article", "sidebar", "breadcrumbs", "code tabs", "callout", "toc", "developer"],
  agent: "Use as the docs page template. Replace NAV, the article JSX, TOC (ids match headings) and PREV/NEXT. The sidebar collapses behind a Menu button below lg; feedback buttons are local state.",
  height: 1500,
} satisfies Meta

const NAV = [
  { group: "Getting started", items: ["Introduction", "Installation", "Quickstart", "Project structure"] },
  { group: "Core concepts", items: ["Queues", "Workers", "Retries & backoff", "Scheduling"] },
  { group: "Guides", items: ["Deploy to Vercel", "Deploy to Fly.io", "Observability", "Testing"] },
  { group: "Reference", items: ["CLI", "Client API", "Configuration"] },
]
const ACTIVE = "Retries & backoff"

const TOC = [
  { id: "d-overview", label: "Overview" },
  { id: "d-install", label: "Install the SDK" },
  { id: "d-configure", label: "Configure retries" },
  { id: "d-options", label: "Options", level: 3 },
  { id: "d-dlq", label: "Dead-letter queues" },
]

const INSTALL = [
  { filename: "npm", code: "npm install @relay/queue", language: "bash" as const },
  { filename: "pnpm", code: "pnpm add @relay/queue", language: "bash" as const },
  { filename: "yarn", code: "yarn add @relay/queue", language: "bash" as const },
  { filename: "bun", code: "bun add @relay/queue", language: "bash" as const },
]

const CONFIG = \`import { queue } from "@relay/queue"

export const sendEmail = queue("send-email", {
  retries: 5,
  backoff: { type: "exponential", base: "2s", max: "10m" },
  retryOn: (err) => err.status >= 500,
  async handler(job) {
    await mailer.send(job.data)
  },
})\`

const OPTIONS = [
  { name: "retries", type: "number", def: "3", desc: "Maximum attempts after the first failure." },
  { name: "backoff.type", type: '"fixed" | "exponential"', def: '"exponential"', desc: "How the delay grows between attempts." },
  { name: "backoff.base", type: "Duration", def: '"1s"', desc: "Delay before the first retry." },
  { name: "backoff.max", type: "Duration", def: '"5m"', desc: "Upper bound for any single delay." },
  { name: "retryOn", type: "(err) => boolean", def: "() => true", desc: "Return false to fail immediately." },
]

const FLAT = NAV.flatMap((g) => g.items.map((title) => ({ title, group: g.group })))

function Sidebar({ className, active = ACTIVE, onSelect }: { className?: string; active?: string; onSelect?: (page: string) => void }) {
  return (
    <nav aria-label="Documentation" className={cn("text-sm", className)}>
      {NAV.map((g) => (
        <div key={g.group} className="mb-6">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g.group}</p>
          <ul className="space-y-0.5 border-l">
            {g.items.map((it) => (
              <li key={it}>
                <AriaLink
                  href="#"
                  onPress={() => onSelect?.(it)}
                  aria-current={it === active ? "page" : undefined}
                  className={cn("-ml-px block border-l px-3 py-1.5 outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", it === active ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground data-[hovered]:border-foreground/30 data-[hovered]:text-foreground")}
                >
                  {it}
                </AriaLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export default function ContentDocsArticle() {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [vote, setVote] = React.useState<"up" | "down" | null>(null)
  const [page, setPage] = React.useState(ACTIVE)
  const at = FLAT.findIndex((p) => p.title === page)
  const group = FLAT[at]!.group
  const prev = FLAT[at - 1]
  const next = FLAT[at + 1]
  const [visit, setVisit] = React.useState(0)
  const go = (p: string) => { setPage(p); setVisit((v) => v + 1); setVote(null); setMenuOpen(false); if (typeof window !== "undefined") window.scrollTo({ top: 0 }) }

  return (
    <div className="bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <span className="flex items-center gap-2 font-semibold"><span className="grid size-6 place-items-center rounded-md bg-foreground text-[11px] font-bold text-background">R</span>Relay<span className="rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground">v3.2</span></span>
          <div className="ml-auto flex h-8 w-full max-w-64 items-center gap-2 rounded-lg border bg-muted/40 px-2.5 text-sm text-muted-foreground"><Search className="size-4" /><span className="flex-1 truncate">Search docs</span><kbd className="hidden rounded border bg-background px-1.5 font-mono text-[10px] sm:inline">⌘K</kbd></div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_13rem]">
        <aside className="hidden lg:block">
          <Sidebar active={page} onSelect={go} className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-8" />
        </aside>

        <main className="min-w-0 py-8">
          <AriaButton onPress={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} className="mb-6 flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring lg:hidden">
            <MenuIcon className="size-4" />Menu<ChevronDown className={cn("ml-auto size-4 transition-transform", menuOpen && "rotate-180")} />
          </AriaButton>
          {menuOpen ? <Sidebar active={page} onSelect={go} className="mb-8 animate-fade-in rounded-xl border p-4 lg:hidden" /> : null}

          <Breadcrumbs onAction={(k) => go(k === "docs" ? FLAT[0]!.title : FLAT.find((p) => p.group === group)!.title)} items={[{ id: "docs", label: "Docs", href: "#" }, { id: "group", label: group, href: "#" }, { id: "page", label: page }]} />
          {page !== ACTIVE ? (
            <div key={\`\${page}-\${visit}\`} className="animate-fade-in">
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">{page}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Part of {group}. This page walks through {page.toLowerCase()} in Relay, with examples you can copy.</p>
              <div className="mt-10 max-w-3xl space-y-4 text-[15px] leading-7 text-foreground/90">
                <p>Relay keeps background work simple: define a queue, push jobs to it and let workers process them with retries, scheduling and observability built in.</p>
                <Callout type="tip">Looking for retry settings? See <AriaLink href="#" onPress={() => go(ACTIVE)} className="font-medium text-primary outline-none data-[hovered]:underline">Retries &amp; backoff</AriaLink>.</Callout>
              </div>
            </div>
          ) : <>
          <h1 key={visit} className={cn("mt-4 text-4xl font-semibold tracking-tight", visit > 0 && "animate-fade-in")}>Retries &amp; backoff</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Make jobs resilient to flaky networks and rate limits with automatic retries, exponential backoff and dead-letter queues.</p>

          <div className="mt-10 max-w-3xl space-y-6 text-[15px] leading-7 text-foreground/90">
            <h2 id="d-overview" className="scroll-mt-20 text-2xl font-semibold tracking-tight text-foreground">Overview</h2>
            <p>When a handler throws, Relay schedules another attempt. Each retry waits longer than the last, so a struggling downstream service gets room to recover instead of a thundering herd.</p>
            <Callout type="tip">Retries are idempotent by default: Relay passes the same <code>job.id</code> to every attempt, so you can deduplicate side effects.</Callout>

            <h2 id="d-install" className="scroll-mt-20 pt-4 text-2xl font-semibold tracking-tight text-foreground">Install the SDK</h2>
            <ol className="space-y-6 border-l pl-6 [counter-reset:step]">
              <li className="relative [counter-increment:step] before:absolute before:-left-[2.3rem] before:grid before:size-6 before:place-items-center before:rounded-full before:border before:bg-background before:text-xs before:font-semibold before:content-[counter(step)]">
                <p className="font-medium text-foreground">Add the package</p>
                <CodeTabs files={INSTALL} showLineNumbers={false} className="mt-3" />
              </li>
              <li className="relative [counter-increment:step] before:absolute before:-left-[2.3rem] before:grid before:size-6 before:place-items-center before:rounded-full before:border before:bg-background before:text-xs before:font-semibold before:content-[counter(step)]">
                <p className="font-medium text-foreground">Set your API key</p>
                <CodeBlock code={'RELAY_API_KEY="rk_live_••••••••"'} language="bash" filename=".env" showLineNumbers={false} className="mt-3" />
              </li>
            </ol>

            <h2 id="d-configure" className="scroll-mt-20 pt-4 text-2xl font-semibold tracking-tight text-foreground">Configure retries</h2>
            <p>Pass a <code className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">backoff</code> object when you define a queue. This example retries server errors up to five times, waiting 2s, 4s, 8s, 16s and 32s.</p>
            <CodeBlock code={CONFIG} language="ts" filename="queues/send-email.ts" highlightLines="4-6" />
            <Callout type="warning" title="Watch your timeouts">The total retry window (here about one minute) must be shorter than your job's <code>expiresIn</code>, or late attempts are dropped.</Callout>

            <h3 id="d-options" className="scroll-mt-20 pt-2 text-xl font-semibold tracking-tight text-foreground">Options</h3>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b bg-muted/50 text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-medium">Option</th><th className="px-4 py-2.5 font-medium">Type</th><th className="px-4 py-2.5 font-medium">Default</th><th className="px-4 py-2.5 font-medium">Description</th></tr></thead>
                <tbody className="divide-y">
                  {OPTIONS.map((o) => (
                    <tr key={o.name}>
                      <td className="px-4 py-3 font-mono text-[13px] text-primary">{o.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{o.type}</td>
                      <td className="px-4 py-3 font-mono text-xs">{o.def}</td>
                      <td className="px-4 py-3 text-muted-foreground">{o.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="d-dlq" className="scroll-mt-20 pt-4 text-2xl font-semibold tracking-tight text-foreground">Dead-letter queues</h2>
            <p>After the last attempt fails, the job moves to the queue's dead-letter queue with its full error history. Inspect and replay jobs from the dashboard or with <code className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">relay dlq replay send-email</code>.</p>
            <Callout type="note">Dead-lettered jobs are kept for 14 days on Pro and 90 days on Enterprise.</Callout>
          </div>

          </>}
          <div className="mt-12 flex max-w-3xl flex-col gap-4 border-t pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              {vote ? <span className="text-foreground">Thanks for the feedback!</span> : <span>Was this page helpful?</span>}
              {(["up", "down"] as const).map((v) => (
                <AriaButton key={v} aria-label={v === "up" ? "Yes" : "No"} aria-pressed={vote === v} onPress={() => setVote(v)} className={cn("grid size-8 place-items-center rounded-md border outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", vote === v && "border-primary/40 bg-primary/10 text-primary")}>
                  {v === "up" ? <ThumbsUp className="size-3.5" /> : <ThumbsDown className="size-3.5" />}
                </AriaButton>
              ))}
            </div>
            <AriaLink href="#" onPress={() => toast("Opening the editor on GitHub", { description: \`docs/\${group.toLowerCase().replace(/\\s+/g, "-")}/\${page.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.mdx\` })} className="flex items-center gap-1.5 text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><Pencil className="size-3.5" />Edit this page on GitHub</AriaLink>
          </div>

          <div className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
            {prev ? <AriaLink href="#" onPress={() => go(prev.title)} className="group rounded-xl border p-4 outline-none transition-colors data-[hovered]:border-primary/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="size-3 transition-transform group-data-[hovered]:-translate-x-0.5" />Previous</span>
              <span className="mt-1 block font-medium">{prev.title}</span>
            </AriaLink> : <span />}
            {next ? <AriaLink href="#" onPress={() => go(next.title)} className="group rounded-xl border p-4 text-right outline-none transition-colors data-[hovered]:border-primary/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next<ArrowRight className="size-3 transition-transform group-data-[hovered]:translate-x-0.5" /></span>
              <span className="mt-1 block font-medium">{next.title}</span>
            </AriaLink> : null}
          </div>
        </main>

        <aside className="hidden xl:block">
          <TableOfContents items={TOC} className="sticky top-22 py-8" offset={90} />
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};