var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Form, TextField as AriaTextField, TextArea as AriaTextArea, type Key } from "react-aria-components"
import { ArrowUp, Globe, LayoutDashboard, Paperclip, ShoppingBag, Sparkles, Wand2, FileText, Image, Upload, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"

export const meta = {
  title: "Hero: AI prompt box",
  description: "AI product hero built around a large prompt composer with attachments, a model picker and one-tap suggestion chips.",
  category: "Marketing",
  tags: ["hero", "ai", "prompt", "chat", "llm", "composer", "app builder"],
  agent: "Hero for AI products. Replace MODELS and SUGGESTIONS; handle onSubmit with your generation endpoint. Chips fill the prompt.",
  height: 720,
} satisfies Meta

const MODELS = [
  { id: "muse-2", name: "Muse 2 · Balanced" },
  { id: "muse-2-pro", name: "Muse 2 Pro · Best quality" },
  { id: "muse-flash", name: "Muse Flash · Fastest" },
]
const SUGGESTIONS = [
  { icon: LayoutDashboard, label: "Habit tracker with streaks", prompt: "A habit tracker with daily streaks, a heatmap calendar and gentle reminders" },
  { icon: ShoppingBag, label: "Storefront for a coffee roaster", prompt: "A storefront for a small-batch coffee roaster with subscriptions and a bean finder quiz" },
  { icon: Globe, label: "Portfolio with case studies", prompt: "A minimal portfolio for a product designer with three long-form case studies" },
  { icon: Wand2, label: "Internal tool for refunds", prompt: "An internal tool for support agents to search orders and issue partial refunds" },
]

export default function HeroAiPrompt() {
  const [files, setFiles] = React.useState<string[]>([])
  const fileInput = React.useRef<HTMLInputElement>(null)
  const [prompt, setPrompt] = React.useState("")
  const [model, setModel] = React.useState<Key>("muse-2")
  const [sent, setSent] = React.useState<string | null>(null)
  return (
    <section className="relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[42rem] max-w-[150vw] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[conic-gradient(from_180deg,var(--color-brand-from),var(--color-chart-5),var(--color-chart-2),var(--color-brand-to),var(--color-brand-from))] opacity-25 blur-[100px] animate-spin-slow [animation-duration:24s]" />
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs backdrop-blur"><Sparkles className="size-3.5 text-primary" />Muse turns sentences into shipped apps</div>
        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">What should we build today?</h1>
        <p className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground sm:text-lg">Describe it. Muse designs the screens, writes the code, sets up the database and deploys it. You keep the repo.</p>

        <Form
          className="mt-10 rounded-3xl border bg-card/90 p-2 text-left shadow-xl backdrop-blur-xl"
          onSubmit={(e) => { e.preventDefault(); if (prompt.trim()) { setSent(prompt.trim()); setPrompt("") } }}
        >
          <AriaTextField value={prompt} onChange={setPrompt} aria-label="Describe your app">
            <AriaTextArea
              rows={3}
              placeholder="An app that helps my climbing gym track route setting and member feedback…"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }}
              className="block w-full resize-none bg-transparent px-4 pt-3 text-base outline-none placeholder:text-muted-foreground"
            />
          </AriaTextField>
          {files.length ? (
            <div className="flex flex-wrap gap-1.5 px-3 pt-2">
              {files.map((name, i) => (
                <span key={name + i} className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/60 py-1 pl-2 pr-1 text-xs animate-fade-in">
                  <FileText className="size-3.5 text-muted-foreground" />{name}
                  <AriaButton aria-label={\`Remove \${name}\`} onPress={() => setFiles((f) => f.filter((_, j) => j !== i))} className="grid size-5 place-items-center rounded text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><X className="size-3" /></AriaButton>
                </span>
              ))}
            </div>
          ) : null}
          <input ref={fileInput} type="file" multiple hidden onChange={(e) => { const names = [...(e.target.files ?? [])].map((f) => f.name); if (names.length) setFiles((f) => [...f, ...names]); e.target.value = "" }} />
          <div className="flex items-center gap-2 px-2 pb-1 pt-2">
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="Attach file"><Paperclip /></Button>
              <MenuPopover>
                <Menu aria-label="Attach" onAction={(k) => (k === "upload" ? fileInput.current?.click() : setFiles((f) => [...f, "route-map-sketch.png"]))}>
                  <MenuItem id="upload" icon={<Upload />}>Upload from computer</MenuItem>
                  <MenuItem id="sample" icon={<Image />}>Add a sample sketch</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <Select aria-label="Model" selectedKey={model} onSelectionChange={(k) => k != null && setModel(k)} items={MODELS} className="w-auto [&_button]:h-8 [&_button]:min-w-0 [&_button]:rounded-full [&_button]:border-transparent [&_button]:bg-muted [&_button]:text-xs">
              {(m) => <SelectItem id={m.id}>{m.name}</SelectItem>}
            </Select>
            <span className="ml-auto hidden text-xs text-muted-foreground sm:block">Shift + Enter for a new line</span>
            <Button type="submit" size="icon-sm" aria-label="Generate" isDisabled={!prompt.trim()} className="rounded-full sm:ml-0"><ArrowUp /></Button>
          </div>
        </Form>

        {sent ? (
          <p role="status" className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground animate-fade-in"><span className="size-1.5 rounded-full bg-primary animate-pulse-soft" />Drafting “{sent.length > 48 ? sent.slice(0, 48) + "…" : sent}” with {MODELS.find((m) => m.id === model)?.name.split(" · ")[0]}</p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((s) => (
            <AriaButton key={s.label} onPress={() => setPrompt(s.prompt)} className={cn("inline-flex items-center gap-2 rounded-full border bg-background/80 px-3.5 py-1.5 text-sm text-muted-foreground outline-none backdrop-blur transition-colors", "data-[hovered]:border-foreground/25 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring")}>
              <s.icon className="size-3.5" />{s.label}
            </AriaButton>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};