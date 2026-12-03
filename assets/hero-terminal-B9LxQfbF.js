var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowRight, Check, Copy, Star } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hero: animated terminal",
  description: "Developer-tool hero with a copyable install command and a terminal that types the command and streams build output.",
  category: "Marketing",
  tags: ["hero", "terminal", "cli", "developer", "install", "typing", "animation"],
  agent: "Hero for CLIs, SDKs and build tools. Replace COMMAND and OUTPUT lines. The animation loops; reduced motion is handled globally.",
  height: 700,
} satisfies Meta

const COMMAND = "npx kiln build --prod"
const OUTPUT: { text: string; tone?: "muted" | "ok" | "accent" }[] = [
  { text: "kiln v4.2.0 · 12 workers", tone: "muted" },
  { text: "✓ Resolved 1,284 modules in 41ms", tone: "ok" },
  { text: "✓ Type-checked 312 files (cached 298)", tone: "ok" },
  { text: "✓ Bundled 6 entry points → dist/", tone: "ok" },
  { text: "  app.js     48.2 kB   gzip 15.1 kB", tone: "muted" },
  { text: "  vendor.js  91.7 kB   gzip 30.4 kB", tone: "muted" },
  { text: "⚡ Done in 0.84s. 11× faster than last week.", tone: "accent" },
]

function useTerminal() {
  const [typed, setTyped] = React.useState(0)
  const [lines, setLines] = React.useState(0)
  React.useEffect(() => {
    let cancelled = false
    const timers: ReturnType<typeof setTimeout>[] = []
    const run = () => {
      setTyped(0); setLines(0)
      let t = 400
      for (let i = 1; i <= COMMAND.length; i++) { timers.push(setTimeout(() => !cancelled && setTyped(i), t)); t += 45 + (i % 4) * 12 }
      t += 350
      for (let j = 1; j <= OUTPUT.length; j++) { timers.push(setTimeout(() => !cancelled && setLines(j), t)); t += j === 1 ? 300 : 220 }
      timers.push(setTimeout(() => !cancelled && run(), t + 3200))
    }
    run()
    return () => { cancelled = true; timers.forEach(clearTimeout) }
  }, [])
  return { typed, lines }
}

function CopyCommand() {
  const [copied, setCopied] = React.useState(false)
  return (
    <AriaButton
      onPress={() => { navigator.clipboard?.writeText("npm i -D kiln").catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600) }}
      className="group flex h-11 w-full items-center gap-3 rounded-lg border bg-muted/60 px-4 font-mono text-sm outline-none transition-colors data-[hovered]:bg-muted data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring sm:w-auto"
    >
      <span className="text-muted-foreground">$</span>npm i -D kiln
      <span className="ml-auto pl-4 text-muted-foreground group-data-[hovered]:text-foreground">{copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}</span>
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </AriaButton>
  )
}

export default function HeroTerminal() {
  const { typed, lines } = useTerminal()
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div aria-hidden className="absolute inset-0 -z-10 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div>
          <a href="#" className="inline-flex items-center gap-2 rounded-md border bg-background px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground">
            <GitHubIcon className="size-3.5" />kiln-dev/kiln<span className="h-3 w-px bg-border" /><Star className="size-3 fill-warning text-warning" />38.4k
          </a>
          <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">The build tool that <span className="font-mono text-[0.85em] font-medium text-primary">finishes</span> first.</h1>
          <p className="mt-5 max-w-lg text-pretty text-lg text-muted-foreground">Kiln compiles, type-checks and bundles in one Rust-powered pass. Drop it into any Vite, Next or Remix project and get your afternoons back.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <CopyCommand />
            <LinkButton href="#" size="lg" variant="ghost">Read the docs<ArrowRight /></LinkButton>
          </div>
        </div>

        <div className="dark relative isolate">
          <div aria-hidden className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-brand-from/30 to-chart-2/30 blur-2xl" />
          <div className="overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-xl ring-1 ring-white/5">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
              <span className="mx-auto font-mono text-xs text-muted-foreground">~/acme-web — zsh</span>
            </div>
            <div className="min-h-[300px] p-5 font-mono text-[12.5px] leading-6 sm:text-[13px]" aria-label="Terminal demo" role="img">
              <p className="break-all"><span className="text-success">➜</span> <span className="text-info">acme-web</span> <span className="text-muted-foreground">git:(</span><span className="text-destructive">main</span><span className="text-muted-foreground">)</span> {COMMAND.slice(0, typed)}{lines === 0 ? <span className="ml-px inline-block h-4 w-2 translate-y-0.5 bg-foreground animate-blink" /> : null}</p>
              {OUTPUT.slice(0, lines).map((l, i) => (
                <p key={i} className={cn("whitespace-pre-wrap animate-fade-in", l.tone === "muted" && "text-muted-foreground", l.tone === "ok" && "text-success", l.tone === "accent" && "font-semibold text-warning")}>{l.text}</p>
              ))}
              {lines === OUTPUT.length ? <p><span className="text-success">➜</span> <span className="text-info">acme-web</span> <span className="inline-block h-4 w-2 translate-y-0.5 bg-foreground animate-blink" /></p> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};