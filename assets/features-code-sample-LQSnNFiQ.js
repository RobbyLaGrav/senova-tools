var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Tab, TabList, TabPanel, Tabs } from "react-aria-components"
import { ArrowRight, Check, Copy, Gauge, KeyRound, RefreshCcw } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Features: copy with tabbed code window",
  description: "Developer section pairing three API benefits with a dark code window that switches between Node, Python, Go and cURL, with copy-to-clipboard.",
  category: "Marketing",
  tags: ["features", "code", "api", "developer", "sdk", "tabs", "syntax"],
  agent: "API/SDK marketing section. Replace SNIPPETS (token arrays with simple syntax kinds) and POINTS. Uses React Aria Tabs; copy button writes the snippet text.",
  height: 680,
} satisfies Meta

type Tok = [string, ("k" | "s" | "f" | "c" | "n" | "p")?]
const SNIPPETS: { id: string; label: string; lines: Tok[][] }[] = [
  { id: "node", label: "Node.js", lines: [
    [["import", "k"], [" { Postmark } "], ["from", "k"], [" "], ["\\"@quill/sdk\\"", "s"]],
    [],
    [["const", "k"], [" quill = "], ["new", "k"], [" "], ["Postmark", "f"], ["(process.env.QUILL_KEY)"]],
    [],
    [["await", "k"], [" quill.emails."], ["send", "f"], ["({"]],
    [["  to: "], ["\\"maya@northwind.com\\"", "s"], [","]],
    [["  template: "], ["\\"invoice-paid\\"", "s"], [","]],
    [["  data: { amount: "], ["4200", "n"], [", currency: "], ["\\"EUR\\"", "s"], [" },"]],
    [["})"]],
    [["// → delivered in 380ms, opened in 2m", "c"]],
  ] },
  { id: "python", label: "Python", lines: [
    [["from", "k"], [" quill "], ["import", "k"], [" Postmark"]],
    [],
    [["quill = "], ["Postmark", "f"], ["(os.environ["], ["\\"QUILL_KEY\\"", "s"], ["])"]],
    [],
    [["quill.emails."], ["send", "f"], ["("]],
    [["    to="], ["\\"maya@northwind.com\\"", "s"], [","]],
    [["    template="], ["\\"invoice-paid\\"", "s"], [","]],
    [["    data={"], ["\\"amount\\"", "s"], [": "], ["4200", "n"], [", "], ["\\"currency\\"", "s"], [": "], ["\\"EUR\\"", "s"], ["},"]],
    [[")"]],
    [["# → delivered in 380ms, opened in 2m", "c"]],
  ] },
  { id: "go", label: "Go", lines: [
    [["client", "p"], [" := quill."], ["New", "f"], ["(os."], ["Getenv", "f"], ["("], ["\\"QUILL_KEY\\"", "s"], ["))"]],
    [],
    [["_, err := client.Emails."], ["Send", "f"], ["(ctx, &quill.Email{"]],
    [["    To:       "], ["\\"maya@northwind.com\\"", "s"], [","]],
    [["    Template: "], ["\\"invoice-paid\\"", "s"], [","]],
    [["    Data:     quill.M{"], ["\\"amount\\"", "s"], [": "], ["4200", "n"], ["},"]],
    [["})"]],
    [["// → delivered in 380ms, opened in 2m", "c"]],
  ] },
  { id: "curl", label: "cURL", lines: [
    [["curl", "f"], [" https://api.quill.dev/v1/emails \\\\"]],
    [["  -H "], ["\\"Authorization: Bearer $QUILL_KEY\\"", "s"], [" \\\\"]],
    [["  -d "], ["'{\\"to\\":\\"maya@northwind.com\\",", "s"]],
    [["       "], ["\\"template\\":\\"invoice-paid\\",", "s"]],
    [["       "], ["\\"data\\":{\\"amount\\":4200}}'", "s"]],
  ] },
]
const tone = { k: "text-chart-5", s: "text-chart-3", f: "text-chart-2", c: "text-muted-foreground italic", n: "text-chart-4", p: "text-chart-1" }

const POINTS = [
  { icon: Gauge, title: "Inbox in under a second", body: "Median delivery of 380ms across Gmail, Outlook and iCloud." },
  { icon: RefreshCcw, title: "Idempotent by default", body: "Retries never double-send. Every request takes an idempotency key." },
  { icon: KeyRound, title: "Scoped API keys", body: "Per-environment keys with send-only, read-only and domain limits." },
]

function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = React.useState(false)
  return (
    <AriaButton aria-label="Copy code" onPress={() => { navigator.clipboard?.writeText(text).catch(() => {}); setOk(true); setTimeout(() => setOk(false), 1500) }} className="grid size-8 place-items-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-white/10 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
      {ok ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
    </AriaButton>
  )
}

export default function FeaturesCodeSample() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div>
          <p className="font-mono text-xs text-primary">quill.emails.send()</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Transactional email in five lines</h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground sm:text-lg">Quill handles deliverability, templates and analytics so you can stop debugging SPF records at midnight.</p>
          <ul className="mt-8 grid gap-5">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-4"><span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-muted/50"><p.icon className="size-4" /></span><div><p className="font-medium">{p.title}</p><p className="text-sm text-muted-foreground">{p.body}</p></div></li>
            ))}
          </ul>
          <LinkButton href="#" onPress={() => toast("Would open /docs/api", { description: "Every endpoint, with request and response examples." })} variant="outline" size="lg" className="mt-8">Read the API reference<ArrowRight /></LinkButton>
        </div>

        <div className="dark min-w-0">
          <Tabs className="overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-xl">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-2">
              <TabList aria-label="Language" className="flex overflow-x-auto">
                {SNIPPETS.map((s) => (
                  <Tab key={s.id} id={s.id} className={cn("relative cursor-default whitespace-nowrap px-3 py-3 text-xs text-muted-foreground outline-none transition-colors", "data-[hovered]:text-foreground data-[selected]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 data-[selected]:after:opacity-100")}>{s.label}</Tab>
                ))}
              </TabList>
            </div>
            {SNIPPETS.map((s) => (
              <TabPanel key={s.id} id={s.id} className="relative outline-none">
                <div className="absolute right-2 top-2"><CopyButton text={s.lines.map((l) => l.map((t) => t[0]).join("")).join("\\n")} /></div>
                <pre className="min-h-[300px] overflow-x-auto p-5 pr-12 font-mono text-[12.5px] leading-6"><code>
                  {s.lines.map((l, i) => (
                    <span key={i} className="block"><span className="mr-5 inline-block w-4 select-none text-right text-muted-foreground/50">{i + 1}</span>{l.map((t, j) => <span key={j} className={t[1] ? tone[t[1]] : undefined}>{t[0]}</span>)}</span>
                  ))}
                </code></pre>
              </TabPanel>
            ))}
          </Tabs>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};