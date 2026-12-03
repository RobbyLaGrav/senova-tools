var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, TextArea, TextField } from "react-aria-components"
import { ArrowUp, BookOpen, Bot, Check, ChevronDown, Copy, FileText, FolderKanban, Globe, Lightbulb, MessageSquare, MoreHorizontal, Paperclip, Pencil as PenLine, Plus, RotateCcw, Search, Settings, Sparkles, Square, ThumbsDown, ThumbsUp, Trash2 } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuAction,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { CodeBlock } from "@/components/ui/code-block"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { Switch } from "@/components/ui/switch"
import { Select, SelectItem } from "@/components/ui/select"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TextField as UiTextField } from "@/components/ui/text-field"
import { cn, scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: AI assistant app",
  description: "Halo, a complete AI assistant: grouped conversation history, a chat with rich answers, code and citations, a composer with model picker and a streaming reply, project workspaces with files and instructions, and settings.",
  category: "Templates",
  tags: ["template", "ai", "chat", "assistant", "llm", "streaming", "projects", "chatgpt", "app"],
  agent: "Starting point for an AI chat product. Replace CONVERSATIONS, PROJECTS and the \`respond()\` stub with your model API (stream tokens into the last assistant message). Screens switch via state; clicking a conversation opens it; Stop cancels streaming.",
  height: 860,
} satisfies Meta

type Screen = "chat" | "projects" | "settings"
interface Msg { id: string; role: "user" | "assistant"; text: string; code?: { file: string; src: string }; sources?: string[] }
interface Convo { id: string; title: string; group: "Today" | "Yesterday" | "Previous 7 days"; messages: Msg[] }

const CODE = \`export async function retry<T>(fn: () => Promise<T>, attempts = 4) {
  for (let i = 0; ; i++) {
    try {
      return await fn()
    } catch (err) {
      if (i >= attempts - 1) throw err
      const delay = 2 ** i * 250 + Math.random() * 100 // jitter
      await new Promise((r) => setTimeout(r, delay))
    }
  }
}\`

const CONVERSATIONS: Convo[] = [
  { id: "c1", title: "Retry helper with exponential backoff", group: "Today", messages: [
    { id: "m1", role: "user", text: "Write a small TypeScript helper that retries an async function with exponential backoff and jitter." },
    { id: "m2", role: "assistant", text: "Here's a compact helper. It doubles the wait after each failure (250ms, 500ms, 1s…) and adds up to 100ms of random jitter so many clients don't retry in lockstep.", code: { file: "retry.ts", src: CODE } },
    { id: "m3", role: "user", text: "Should I retry on every error?" },
    { id: "m4", role: "assistant", text: "No. Retry only errors that are likely to be transient: timeouts, connection resets, 429 and 5xx responses. A 400 or 401 will fail the same way every time, so retrying just adds latency. Pass a \`shouldRetry(err)\` predicate and check it before sleeping.", sources: ["AWS: Exponential backoff and jitter", "MDN: HTTP response status codes"] },
  ] },
  { id: "c2", title: "Q4 board update outline", group: "Today", messages: [{ id: "m1", role: "user", text: "Draft an outline for our Q4 board update." }, { id: "m2", role: "assistant", text: "1. Headline metrics: ARR, net retention, burn multiple.\\n2. What went well: enterprise launch, two lighthouse customers.\\n3. What didn't: hiring pace in engineering.\\n4. Q1 priorities and asks for the board." }] },
  { id: "c3", title: "Explain CRDTs like I'm a PM", group: "Yesterday", messages: [{ id: "m1", role: "user", text: "Explain CRDTs like I'm a product manager." }, { id: "m2", role: "assistant", text: "Imagine two people editing the same doc on a plane. A CRDT is a set of rules that guarantees their edits merge the same way, in any order, without a server deciding who wins." }] },
  { id: "c4", title: "Pricing page copy ideas", group: "Yesterday", messages: [{ id: "m1", role: "user", text: "Give me three headline ideas for our pricing page." }, { id: "m2", role: "assistant", text: "1. Pay for what you ship, not who you hire.\\n2. Simple pricing for complicated work.\\n3. Start free. Scale when it's working." }] },
  { id: "c5", title: "SQL: weekly active users", group: "Previous 7 days", messages: [{ id: "m1", role: "user", text: "SQL for weekly active users from an events table?" }, { id: "m2", role: "assistant", text: "Group distinct user ids by the week they had at least one event: \`SELECT date_trunc('week', ts) AS week, count(DISTINCT user_id) FROM events GROUP BY 1 ORDER BY 1\`." }] },
  { id: "c6", title: "Trip plan: Lisbon in March", group: "Previous 7 days", messages: [{ id: "m1", role: "user", text: "Plan 3 days in Lisbon." }, { id: "m2", role: "assistant", text: "Day 1: Alfama and the castle at sunset. Day 2: Belém in the morning, LX Factory after lunch. Day 3: day trip to Sintra, back for dinner in Príncipe Real." }] },
]

const PROJECTS = [
  { id: "p1", name: "Acme launch", desc: "Messaging, FAQs and launch emails for the March release", files: 12, chats: 18, hue: 25, instructions: "Write in a confident, plain-spoken voice. Never promise dates." },
  { id: "p2", name: "Engineering handbook", desc: "Architecture notes, RFCs and on-call runbooks", files: 46, chats: 31, hue: 250, instructions: "Prefer TypeScript examples. Cite the RFC number when relevant." },
  { id: "p3", name: "Customer research", desc: "Interview transcripts and synthesis from Q3", files: 28, chats: 9, hue: 145, instructions: "Quote customers verbatim and tag each insight with the interview id." },
  { id: "p4", name: "Personal", desc: "Recipes, travel and reading notes", files: 5, chats: 22, hue: 300, instructions: "Keep answers short." },
]

const SUGGESTIONS = [
  { icon: <PenLine />, title: "Draft a launch email", sub: "for a new dark mode feature" },
  { icon: <Lightbulb />, title: "Brainstorm names", sub: "for a calm productivity app" },
  { icon: <BookOpen />, title: "Summarise a paper", sub: "and list its key claims" },
  { icon: <Globe />, title: "Plan a trip", sub: "3 days in Kyoto in April" },
]

function respond(prompt: string): string {
  const p = prompt.toLowerCase()
  if (p.includes("email")) return "Subject: Dark mode is here 🌙\\n\\nHi there,\\n\\nYou asked, we listened. Halo now has a fully designed dark mode that follows your system setting, with carefully tuned contrast for long sessions. Turn it on in Settings → Appearance.\\n\\nThanks for all the feedback,\\nThe Halo team"
  return \`Good question. Here's how I'd approach "\${prompt.slice(0, 60)}":\\n\\nFirst, pin down the outcome you want and how you'll know it worked. Then break the work into two or three steps you can check independently, starting with the riskiest one. If you share a bit more context, I can turn this into a concrete plan with owners and dates.\`
}

function NavButton({ id, label, icon, active, onSelect }: { id: Screen; label: string; icon: React.ReactNode; active: boolean; onSelect: (s: Screen) => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} icon={icon} onPress={() => { onSelect(id); if (isMobile) setOpenMobile(false) }}>{label}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function ConvoButton({ c, active, onOpen, onDelete }: { c: Convo; active: boolean; onOpen: () => void; onDelete: () => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} tooltip={c.title} onPress={() => { onOpen(); if (isMobile) setOpenMobile(false) }}>
        <span className="flex-1 truncate">{c.title}</span>
      </SidebarMenuButton>
      <MenuTrigger>
        <SidebarMenuAction aria-label={\`Options for \${c.title}\`}><MoreHorizontal /></SidebarMenuAction>
        <MenuPopover placement="bottom start">
          <Menu aria-label="Conversation options" onAction={(k) => k === "delete" && onDelete()}>
            <MenuItem id="rename" icon={<PenLine />}>Rename</MenuItem>
            <MenuItem id="delete" icon={<Trash2 />} variant="destructive">Delete</MenuItem>
          </Menu>
        </MenuPopover>
      </MenuTrigger>
    </SidebarMenuItem>
  )
}

function Message({ m, streaming }: { m: Msg; streaming?: boolean }) {
  const [copied, setCopied] = React.useState(false)
  const [vote, setVote] = React.useState<"up" | "down" | null>(null)
  if (m.role === "user")
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-[15px] leading-relaxed">{m.text}</div>
      </div>
    )
  return (
    <div className="group flex gap-3 sm:gap-4">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-from to-brand-to text-white shadow-sm"><Sparkles className="size-4" /></span>
      <div className="min-w-0 flex-1 space-y-3">
        <p className="whitespace-pre-wrap text-[15px] leading-7 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em]">
          {m.text.split(/(\`[^\`]+\`)/).map((part, i) => (part.startsWith("\`") ? <code key={i}>{part.slice(1, -1)}</code> : part))}
          {streaming ? <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink rounded-sm bg-foreground/70" /> : null}
        </p>
        {m.code ? <CodeBlock code={m.code.src} filename={m.code.file} language="ts" /> : null}
        {m.sources ? (
          <div className="flex flex-wrap gap-1.5">
            {m.sources.map((s, i) => <span key={s} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs text-muted-foreground"><span className="grid size-4 place-items-center rounded-full bg-muted text-[10px] font-semibold">{i + 1}</span>{s}</span>)}
          </div>
        ) : null}
        {!streaming ? (
          <div className="flex gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <Button variant="ghost" size="icon-xs" aria-label="Copy" onPress={() => { navigator.clipboard?.writeText(m.text).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1200) }}>{copied ? <Check /> : <Copy />}</Button>
            <Button variant="ghost" size="icon-xs" aria-label="Good response" onPress={() => setVote("up")} className={cn(vote === "up" && "text-primary")}><ThumbsUp /></Button>
            <Button variant="ghost" size="icon-xs" aria-label="Bad response" onPress={() => setVote("down")} className={cn(vote === "down" && "text-primary")}><ThumbsDown /></Button>
            <Button variant="ghost" size="icon-xs" aria-label="Regenerate"><RotateCcw /></Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

const MODELS = [{ id: "halo-2", label: "Halo 2", sub: "Best for complex work" }, { id: "halo-2-fast", label: "Halo 2 Fast", sub: "Quick everyday answers" }, { id: "halo-reason", label: "Halo Reason", sub: "Thinks step by step" }]

function Composer({ onSend, streaming, onStop, model, setModel }: { onSend: (t: string) => void; streaming: boolean; onStop: () => void; model: string; setModel: (m: string) => void }) {
  const [text, setText] = React.useState("")
  const [web, setWeb] = React.useState(false)
  const send = () => { const t = text.trim(); if (!t || streaming) return; onSend(t); setText("") }
  return (
    <div className="rounded-3xl border bg-card p-2 shadow-lg shadow-foreground/5 focus-within:border-ring/60">
      <TextField aria-label="Message Halo" value={text} onChange={setText}>
        <TextArea
          rows={2}
          placeholder="Ask Halo anything…"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() } }}
          className="max-h-40 w-full resize-none bg-transparent px-3 py-2 text-[15px] outline-none placeholder:text-muted-foreground"
        />
      </TextField>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" aria-label="Attach file" className="rounded-full"><Paperclip /></Button>
        <AriaButton onPress={() => setWeb((w) => !w)} aria-pressed={web} className={cn("flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", web ? "border-primary/40 bg-primary/10 text-primary" : "text-muted-foreground data-[hovered]:text-foreground")}><Globe className="size-3.5" />Search</AriaButton>
        <MenuTrigger>
          <AriaButton className="flex h-8 items-center gap-1 rounded-full px-3 text-xs font-medium text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">{MODELS.find((m) => m.id === model)?.label}<ChevronDown className="size-3.5" /></AriaButton>
          <MenuPopover placement="top start" className="w-60">
            <Menu aria-label="Model">
              <MenuSection selectionMode="single" selectedKeys={new Set([model])} onSelectionChange={(k) => { if (k !== "all") { const v = [...k][0]; if (v) setModel(String(v)) } }}>
                {MODELS.map((m) => <MenuItem key={m.id} id={m.id} description={m.sub}>{m.label}</MenuItem>)}
              </MenuSection>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        <div className="flex-1" />
        {streaming ? (
          <Button size="icon-sm" aria-label="Stop generating" onPress={onStop} className="rounded-full"><Square className="fill-current" /></Button>
        ) : (
          <Button size="icon-sm" aria-label="Send" onPress={send} isDisabled={!text.trim()} className="rounded-full"><ArrowUp /></Button>
        )}
      </div>
    </div>
  )
}

function ChatScreen({ convo, onSend, streamingId, onStop, model, setModel }: { convo: Convo | null; onSend: (t: string) => void; streamingId: string | null; onStop: () => void; model: string; setModel: (m: string) => void }) {
  const endRef = React.useRef<HTMLDivElement>(null)
  const last = convo?.messages[convo.messages.length - 1]?.text
  // Follow the newest message: the inset scrolls on tablet and desktop; on phones the page itself grows, so scroll
  // this document instead.
  React.useEffect(() => {
    const end = endRef.current, box = end?.closest<HTMLElement>("[data-slot=sidebar-inset]")
    if (!end || !box) return
    if (getComputedStyle(box).overflowY !== "visible") scrollWithin(end, "end")
    else window.scrollTo({ top: document.documentElement.scrollHeight })
  }, [last, convo?.id])
  if (!convo || convo.messages.length === 0)
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-lg shadow-brand-to/20"><Sparkles className="size-7" /></span>
        <h2 className="mt-6 text-balance text-center text-3xl font-semibold tracking-tight">What are we working on, Sam?</h2>
        <div className="mt-8 w-full max-w-2xl"><Composer onSend={onSend} streaming={false} onStop={onStop} model={model} setModel={setModel} /></div>
        <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
          {SUGGESTIONS.map((s) => (
            <AriaButton key={s.title} onPress={() => onSend(\`\${s.title} \${s.sub}\`)} className="flex items-start gap-3 rounded-2xl border bg-card p-4 text-left outline-none transition-colors data-[hovered]:bg-muted/60 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-4 [&_svg]:text-muted-foreground">
              <span className="mt-0.5">{s.icon}</span>
              <span><span className="block text-sm font-medium">{s.title}</span><span className="block text-sm text-muted-foreground">{s.sub}</span></span>
            </AriaButton>
          ))}
        </div>
      </div>
    )
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 px-4 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 py-8">
          {convo.messages.map((m) => <Message key={m.id} m={m} streaming={m.id === streamingId} />)}
          <div ref={endRef} className="scroll-mb-40" />
        </div>
      </div>
      <div className="bottom-0 bg-gradient-to-t md:sticky from-background via-background to-background/0 px-4 pb-4 pt-6 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <Composer onSend={onSend} streaming={!!streamingId} onStop={onStop} model={model} setModel={setModel} />
          <p className="mt-2 text-center text-xs text-muted-foreground">Halo can make mistakes. Check important info.</p>
        </div>
      </div>
    </div>
  )
}

function ProjectsScreen() {
  const [open, setOpen] = React.useState<string | null>(null)
  const p = PROJECTS.find((x) => x.id === open)
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-8">
      {p ? (
        <div className="animate-fade-in">
          <AriaButton onPress={() => setOpen(null)} className="text-sm text-muted-foreground outline-none data-[hovered]:text-foreground">← All projects</AriaButton>
          <div className="mt-4 flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: \`linear-gradient(135deg, oklch(0.7 0.15 \${p.hue}), oklch(0.5 0.16 \${p.hue + 30}))\` }}><FolderKanban className="size-6" /></span>
            <div><h2 className="text-2xl font-semibold tracking-tight">{p.name}</h2><p className="text-sm text-muted-foreground">{p.desc}</p></div>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-sm font-medium">Recent chats</h3>
              <ul className="mt-3 divide-y">{CONVERSATIONS.slice(0, 4).map((c) => <li key={c.id} className="flex items-center gap-3 py-3 text-sm"><MessageSquare className="size-4 text-muted-foreground" /><span className="flex-1 truncate">{c.title}</span><span className="text-xs text-muted-foreground">{c.group}</span></li>)}</ul>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border bg-card p-5"><h3 className="text-sm font-medium">Instructions</h3><p className="mt-2 text-sm text-muted-foreground">{p.instructions}</p></div>
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center justify-between"><h3 className="text-sm font-medium">Files</h3><Button variant="ghost" size="xs"><Plus />Add</Button></div>
                <ul className="mt-3 space-y-2">{["brief.pdf", "positioning.md", "faq-draft.docx"].map((f) => <li key={f} className="flex items-center gap-2.5 text-sm"><FileText className="size-4 text-muted-foreground" />{f}</li>)}</ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-end justify-between gap-4">
            <div><h2 className="text-2xl font-semibold tracking-tight">Projects</h2><p className="mt-1 text-sm text-muted-foreground">Group chats with shared files and custom instructions.</p></div>
            <Button size="sm"><Plus />New project</Button>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {PROJECTS.map((pr) => (
              <li key={pr.id}>
                <AriaButton onPress={() => setOpen(pr.id)} className="group flex w-full flex-col rounded-2xl border bg-card p-5 text-left outline-none transition-all data-[hovered]:-translate-y-0.5 data-[hovered]:shadow-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: \`linear-gradient(135deg, oklch(0.7 0.15 \${pr.hue}), oklch(0.5 0.16 \${pr.hue + 30}))\` }}><FolderKanban className="size-5" /></span>
                  <span className="mt-4 font-semibold">{pr.name}</span>
                  <span className="mt-1 text-sm text-muted-foreground">{pr.desc}</span>
                  <span className="mt-4 flex gap-4 text-xs text-muted-foreground"><span>{pr.files} files</span><span>{pr.chats} chats</span></span>
                </AriaButton>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function SettingsScreen({ model, setModel }: { model: string; setModel: (m: string) => void }) {
  const [theme, setTheme] = React.useState("system")
  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 p-4 sm:p-8">
      <div><h2 className="text-2xl font-semibold tracking-tight">Settings</h2><p className="mt-1 text-sm text-muted-foreground">Personalise how Halo works for you.</p></div>
      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h3 className="font-medium">General</h3>
        <Select label="Default model" selectedKey={model} onSelectionChange={(k) => setModel(String(k))}>{MODELS.map((m) => <SelectItem key={m.id} id={m.id}>{m.label}</SelectItem>)}</Select>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-medium">Appearance</span>
          <SegmentedControl aria-label="Appearance" value={theme} onChange={setTheme} size="sm">
            <SegmentedControlItem value="light">Light</SegmentedControlItem><SegmentedControlItem value="dark">Dark</SegmentedControlItem><SegmentedControlItem value="system">System</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h3 className="font-medium">Personalisation</h3>
        <UiTextField label="What should Halo know about you?" multiline rows={3} defaultValue="I'm a product manager at a B2B SaaS company. I like concise answers with bullet points." />
        <Switch defaultSelected labelPosition="start" description="Halo remembers useful details across chats. You can review and delete memories anytime.">Memory</Switch>
      </section>
      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h3 className="font-medium">Data controls</h3>
        <Switch labelPosition="start" description="Allow your conversations to be used to improve our models.">Improve the model for everyone</Switch>
        <div className="flex gap-2"><Button variant="outline" size="sm">Export data</Button><Button variant="destructive" size="sm">Delete all chats</Button></div>
      </section>
    </div>
  )
}

export default function TemplateAiChat() {
  const [screen, setScreen] = React.useState<Screen>("chat")
  const [convos, setConvos] = React.useState(CONVERSATIONS)
  const [activeId, setActiveId] = React.useState<string | null>("c1")
  const [streamingId, setStreamingId] = React.useState<string | null>(null)
  const [model, setModel] = React.useState("halo-2")
  const [query, setQuery] = React.useState("")
  const timer = React.useRef<number | null>(null)
  React.useEffect(() => () => { if (timer.current) window.clearInterval(timer.current) }, [])

  const stop = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null; setStreamingId(null) }
  const send = (text: string) => {
    let cid = activeId
    if (!cid || !convos.find((c) => c.id === cid)) {
      cid = \`c\${Date.now()}\`
      const fresh: Convo = { id: cid, title: text.slice(0, 40), group: "Today", messages: [] }
      setConvos((cs) => [fresh, ...cs])
      setActiveId(cid)
    }
    const full = respond(text)
    const aid = \`a\${Date.now()}\`
    const target = cid
    setConvos((cs) => cs.map((c) => (c.id === target ? { ...c, messages: [...c.messages, { id: \`u\${Date.now()}\`, role: "user", text }, { id: aid, role: "assistant", text: "" }] } : c)))
    setStreamingId(aid)
    const words = full.split(/(\\s+)/)
    let i = 0
    if (timer.current) window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      i += 2
      const chunk = words.slice(0, i).join("")
      setConvos((cs) => cs.map((c) => (c.id === target ? { ...c, messages: c.messages.map((m) => (m.id === aid ? { ...m, text: chunk } : m)) } : c)))
      if (i >= words.length) stop()
    }, 45)
  }
  const newChat = () => { stop(); setActiveId(null); setScreen("chat") }
  const active = convos.find((c) => c.id === activeId) ?? null
  const filtered = convos.filter((c) => !query || c.title.toLowerCase().includes(query.toLowerCase()))
  const groups = (["Today", "Yesterday", "Previous 7 days"] as const).map((g) => ({ g, items: filtered.filter((c) => c.group === g) })).filter((x) => x.items.length)

  return (
    <SidebarProvider className="h-auto min-h-svh overflow-visible md:h-svh md:min-h-[600px] md:overflow-hidden">
      <Sidebar collapsible="offcanvas" aria-label="Halo navigation">
        <SidebarHeader>
          <div className="flex items-center justify-between px-1 pt-1">
            <span className="flex items-center gap-2 font-semibold"><span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-3.5" /></span>Halo</span>
            <SidebarTrigger />
          </div>
          <Button variant="outline" className="mt-1 w-full justify-start bg-background" onPress={newChat}><Plus />New chat<kbd className="ml-auto font-mono text-[10px] text-muted-foreground">⌘⇧O</kbd></Button>
          <label className="flex h-8 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground focus-within:bg-sidebar-accent">
            <Search className="size-4" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="w-full bg-transparent outline-none placeholder:text-muted-foreground" />
          </label>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <NavButton id="chat" label="Chats" icon={<MessageSquare />} active={screen === "chat"} onSelect={setScreen} />
              <NavButton id="projects" label="Projects" icon={<FolderKanban />} active={screen === "projects"} onSelect={setScreen} />
            </SidebarMenu>
          </SidebarGroup>
          {groups.map(({ g, items }) => (
            <SidebarGroup key={g}>
              <SidebarGroupLabel>{g}</SidebarGroupLabel>
              <SidebarMenu>
                {items.map((c) => <ConvoButton key={c.id} c={c} active={screen === "chat" && c.id === activeId} onOpen={() => { stop(); setActiveId(c.id); setScreen("chat") }} onDelete={() => { setConvos((cs) => cs.filter((x) => x.id !== c.id)); if (activeId === c.id) setActiveId(null) }} />)}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <NavButton id="settings" label="Settings" icon={<Settings />} active={screen === "settings"} onSelect={setScreen} />
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">
                <Avatar name="Sam Rivera" size="sm" />
                <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-sm font-medium">Sam Rivera</span><span className="truncate text-xs text-sidebar-foreground/60">Pro plan</span></span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="max-md:overflow-visible">
        <header className="top-0 z-20 md:sticky flex h-14 shrink-0 items-center gap-2 bg-background/85 px-3 backdrop-blur-md">
          <HeaderTrigger />
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{screen === "chat" ? active?.title ?? "New chat" : screen === "projects" ? "Projects" : "Settings"}</p>
          {screen === "chat" && active ? <Badge variant="outline" size="sm" className="hidden sm:inline-flex"><Bot />{MODELS.find((m) => m.id === model)?.label}</Badge> : null}
          <Button variant="ghost" size="icon-sm" aria-label="New chat" onPress={newChat}><PenLine /></Button>
        </header>
        <div key={screen} className="flex flex-1 animate-fade-in flex-col">
          {screen === "chat" && <ChatScreen convo={active} onSend={send} streamingId={streamingId} onStop={stop} model={model} setModel={setModel} />}
          {screen === "projects" && <ProjectsScreen />}
          {screen === "settings" && <SettingsScreen model={model} setModel={setModel} />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

/** Shows the sidebar trigger in the header only when the sidebar is hidden (collapsed on desktop or on mobile). */
function HeaderTrigger() {
  const { state, isMobile } = useSidebar()
  if (!isMobile && state === "expanded") return null
  return <SidebarTrigger className="-ml-1" />
}
`;export{e as default};