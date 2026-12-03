var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { FileTrigger, ToggleButton } from "react-aria-components"
import { ArrowUp, AtSign, Brain, Camera, ChevronDown, Code2, FileText, Globe, HardDrive, Image as ImageIcon, Mic, Paperclip, Plus, Sparkles, Telescope, X, Zap, Wand2, BookOpen, Megaphone } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import { Badge } from "@/components/ui/badge"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Prompt composer: attachments, tools and model",
  description: "A rich prompt box: attachment chips with thumbnails, an add menu, toggleable tools (web, deep research, code, image), a model picker, token budget and prompt templates.",
  category: "AI",
  tags: ["ai", "prompt", "composer", "input", "attachments", "tools", "model picker"],
  agent: "Use as the hero input of an AI product or new-chat screen. Wire onSend to your API with { text, attachments, tools, model }. TOOLS, MODELS and TEMPLATES are data.",
  height: 720,
} satisfies Meta

interface Attachment { id: string; name: string; kind: "image" | "doc"; size: string; hue?: string }

const TOOLS = [
  { id: "web", label: "Web search", icon: Globe },
  { id: "research", label: "Deep research", icon: Telescope },
  { id: "code", label: "Code", icon: Code2 },
  { id: "image", label: "Create image", icon: ImageIcon },
]
const MODELS = [
  { id: "muse-ultra", name: "Muse Ultra", desc: "Best reasoning · 1M context", icon: Brain, badge: "New" },
  { id: "muse", name: "Muse", desc: "Balanced speed and quality", icon: Sparkles },
  { id: "muse-flash", name: "Muse Flash", desc: "Instant answers", icon: Zap },
]
const TEMPLATES = [
  { icon: Wand2, label: "Improve writing", prompt: "Rewrite this to be clearer and more concise, keeping my voice:\\n\\n" },
  { icon: BookOpen, label: "Explain like a teacher", prompt: "Explain the attached document as if teaching a smart 16-year-old." },
  { icon: Megaphone, label: "Launch tweet", prompt: "Write 3 launch tweets for the feature in the screenshot. Punchy, no hashtags." },
  { icon: Code2, label: "Review code", prompt: "Review this code for bugs, edge cases and naming. Be direct." },
]
const INITIAL: Attachment[] = [
  { id: "a1", name: "dashboard-v2.png", kind: "image", size: "1.2 MB", hue: "from-chart-1/80 to-chart-4/80" },
  { id: "a2", name: "Q4 launch brief.pdf", kind: "doc", size: "340 KB" },
]
const MAX_TOKENS = 200_000

export default function AiPromptComposer() {
  const [text, setText] = React.useState("Draft a launch announcement for the new analytics dashboard in the screenshot. Use the brief for positioning and keep it under 150 words.")
  const [files, setFiles] = React.useState<Attachment[]>(INITIAL)
  const [tools, setTools] = React.useState<Set<string>>(new Set(["web"]))
  const [model, setModel] = React.useState("muse-ultra")
  const [sent, setSent] = React.useState<string | null>(null)
  const [listening, setListening] = React.useState(false)
  const dictation = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const current = MODELS.find((m) => m.id === model)!
  const tokens = Math.round(text.length / 3.8) + files.length * 2400
  const toggle = (id: string) => setTools((t) => { const n = new Set(t); if (n.has(id)) n.delete(id); else n.add(id); return n })

  const send = () => {
    if (!text.trim()) return
    setSent(text.trim())
    setText("")
    setFiles([])
  }

  return (
    <div className="relative flex min-h-[720px] flex-col items-center overflow-hidden bg-background px-4 py-14 sm:py-20">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-from/20 to-brand-to/20 blur-3xl" />
      <div className="relative w-full max-w-3xl">
        <div className="mb-8 text-center">
          <Badge variant="outline" className="mb-4 bg-background"><Sparkles className="text-primary" /> Muse Ultra is here</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">What are we making today?</h1>
        </div>

        {sent ? (
          <div className="mb-4 flex animate-rise items-start gap-3 rounded-2xl border bg-muted/40 p-4 text-sm">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="min-w-0 flex-1"><span className="font-medium">Sent to {current.name}</span><span className="block truncate text-muted-foreground">{sent}</span></p>
            <Button variant="ghost" size="icon-xs" aria-label="Dismiss" onPress={() => setSent(null)}><X /></Button>
          </div>
        ) : null}

        <form
          onSubmit={(e) => { e.preventDefault(); send() }}
          className="rounded-[1.4rem] border bg-card shadow-xl shadow-foreground/[0.05] transition-[border-color,box-shadow] focus-within:border-ring/60 focus-within:ring-4 focus-within:ring-ring/15"
        >
          {files.length ? (
            <div className="flex gap-2 overflow-x-auto px-3 pt-3 [scrollbar-width:none]">
              {files.map((f) => (
                <div key={f.id} className="group relative flex shrink-0 items-center gap-2.5 rounded-xl border bg-background p-1.5 pr-3">
                  {f.kind === "image" ? (
                    <span className={cn("relative size-10 overflow-hidden rounded-lg bg-gradient-to-br", f.hue)}>
                      <span className="absolute inset-x-1.5 top-2 h-1 rounded bg-white/70" /><span className="absolute inset-x-1.5 top-4 h-3 rounded-sm bg-white/40" /><span className="absolute bottom-1.5 left-1.5 h-2 w-3 rounded-sm bg-white/60" />
                    </span>
                  ) : (
                    <span className="flex size-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive"><FileText className="size-5" /></span>
                  )}
                  <span className="min-w-0"><span className="block max-w-36 truncate text-xs font-medium">{f.name}</span><span className="block text-[11px] text-muted-foreground">{f.kind === "image" ? "Image" : "PDF"} · {f.size}</span></span>
                  <Button variant="secondary" size="icon-xs" aria-label={\`Remove \${f.name}\`} onPress={() => setFiles(files.filter((x) => x.id !== f.id))} className="absolute -right-1.5 -top-1.5 size-5 rounded-full border bg-background shadow-xs [&_svg]:size-3"><X /></Button>
                </div>
              ))}
            </div>
          ) : null}

          <TextareaAutosize
            aria-label="Prompt"
            placeholder="Ask Muse anything, or type @ to reference a file…"
            value={text}
            onChange={setText}
            minRows={3}
            maxRows={10}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } }}
            textAreaClassName="border-0 bg-transparent px-4 pt-3 text-base shadow-none data-[focused]:ring-0 sm:text-[15px]"
          />

          <div className="flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5 pt-1">
            <MenuTrigger>
              <Button variant="outline" size="icon-sm" aria-label="Add" className="rounded-full"><Plus /></Button>
              <MenuPopover placement="top start">
                <Menu aria-label="Add context" onAction={(k) => { if (k === "shot") setFiles((f) => [...f, { id: String(Date.now()), name: "screenshot.png", kind: "image", size: "820 KB", hue: "from-chart-2/80 to-chart-3/80" }]) }}>
                  <MenuItem id="drive" icon={<HardDrive className="size-4" />}>Add from Drive</MenuItem>
                  <MenuItem id="shot" icon={<Camera className="size-4" />}>Take a screenshot</MenuItem>
                  <MenuItem id="mention" icon={<AtSign className="size-4" />} shortcut="@">Mention a doc</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <FileTrigger allowsMultiple onSelect={(l) => { if (l) setFiles((f) => [...f, ...Array.from(l).map((x, i) => ({ id: \`\${Date.now()}\${i}\`, name: x.name, kind: x.type.startsWith("image") ? "image" as const : "doc" as const, size: \`\${Math.max(1, Math.round(x.size / 1024))} KB\`, hue: "from-chart-5/80 to-chart-1/80" }))]) }}>
              <Button variant="ghost" size="icon-sm" aria-label="Upload files" className="rounded-full"><Paperclip /></Button>
            </FileTrigger>
            <span className="mx-0.5 hidden h-5 w-px bg-border sm:block" />
            {TOOLS.map((t) => (
              <ToggleButton
                key={t.id}
                isSelected={tools.has(t.id)}
                onChange={() => toggle(t.id)}
                aria-label={t.label}
                className="flex h-8 items-center gap-1.5 rounded-full border border-transparent px-2.5 text-sm text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[selected]:border-primary/25 data-[selected]:bg-primary/10 data-[selected]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-4"
              >
                <t.icon /><span className="hidden md:inline">{t.label}</span>
              </ToggleButton>
            ))}
            <div className="ml-auto flex items-center gap-1">
              <MenuTrigger>
                <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground"><current.icon /> <span className="hidden sm:inline">{current.name}</span> <ChevronDown className="!size-3.5" /></Button>
                <MenuPopover placement="top end" className="w-72">
                  <Menu aria-label="Model" selectionMode="single" selectedKeys={[model]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setModel(String(v)) }}>
                    <MenuSection title="Model">
                      {MODELS.map((m) => <MenuItem key={m.id} id={m.id} textValue={m.name} icon={<m.icon className="size-4" />} description={m.desc}><span className="flex items-center gap-2">{m.name}{m.badge ? <Badge size="sm" variant="soft">{m.badge}</Badge> : null}</span></MenuItem>)}
                    </MenuSection>
                    <MenuSeparator />
                    <MenuItem id="all" textValue="More models">More models…</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label={listening ? "Stop dictation" : "Dictate"} aria-pressed={listening} className={cn("rounded-full", listening && "animate-pulse bg-destructive/10 text-destructive data-[hovered]:bg-destructive/15")} onPress={() => {
                clearTimeout(dictation.current)
                if (listening) { setListening(false); return }
                setListening(true)
                dictation.current = setTimeout(() => { setListening(false); setText((t) => \`\${t}\${t.endsWith(" ") || !t ? "" : " "}Mention the new cohort filters and the export to Slack.\`) }, 1800)
              }}><Mic /></Button>
              <Button type="submit" size="icon-sm" aria-label="Send" className="rounded-full" isDisabled={!text.trim()}><ArrowUp /></Button>
            </div>
          </div>
        </form>

        <div className="mt-3 flex items-center justify-between px-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="h-1 w-16 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-all" style={{ width: \`\${Math.min(100, (tokens / MAX_TOKENS) * 100 * 20)}%\` }} /></span>
            <span className="tabular-nums">{tokens.toLocaleString()} / {MAX_TOKENS.toLocaleString()} tokens</span>
          </span>
          <span className="hidden items-center gap-1 sm:flex"><Kbd size="sm">⌘</Kbd><Kbd size="sm">↵</Kbd> to send</span>
        </div>

        <div className="mt-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Start from a template</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {TEMPLATES.map((t) => (
              <Button key={t.label} variant="ghost" onPress={() => setText(t.prompt)} className="h-auto justify-start gap-3 rounded-xl border px-3 py-3 text-left font-normal">
                <span className="flex size-8 items-center justify-center rounded-lg bg-muted"><t.icon className="text-muted-foreground" /></span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};