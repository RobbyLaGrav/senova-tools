var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { ArrowUp, Check, ChevronDown, Copy, FileText, Globe, MoreHorizontal, Paperclip, Edit3 as PenSquare, RefreshCw, Search, Share, Sparkles, Square, ThumbsDown, ThumbsUp, X, Zap, Brain, Code2, Lightbulb, LineChart as ChartLine } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger, MenuSection } from "@/components/ui/menu"
import { Markdown } from "@/components/ui/markdown"
import { CodeBlock, type CodeLanguage } from "@/components/ui/code-block"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import { Avatar } from "@/components/ui/avatar"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "AI chat: full assistant app",
  description: "A complete ChatGPT-style assistant: history sidebar, model picker, markdown replies with highlighted code blocks, streaming responses with a stop button, attachments and starter suggestions.",
  category: "AI",
  tags: ["ai", "chat", "assistant", "llm", "chatgpt", "streaming", "markdown"],
  agent: "Use as the main screen of an AI assistant. Replace reply() with a streaming call to your model API (append chunks to the last message); HISTORY and MODELS are data constants.",
  height: 820,
} satisfies Meta

interface Message { id: number; role: "user" | "assistant"; text: string; files?: string[] }

const MODELS = [
  { id: "halo-pro", name: "Halo 4 Pro", desc: "Our smartest model for complex work", icon: Brain },
  { id: "halo", name: "Halo 4", desc: "Fast and great for everyday tasks", icon: Sparkles },
  { id: "halo-mini", name: "Halo 4 Mini", desc: "Fastest responses, lowest cost", icon: Zap },
]
const HISTORY = [
  { group: "Today", items: ["Debounce hook in React", "Q3 board update outline", "SQL window functions"] },
  { group: "Yesterday", items: ["Trip plan: Lisbon in 4 days", "Rewrite onboarding email"] },
  { group: "Previous 7 days", items: ["Kubernetes liveness probes", "Compare Postgres vs DynamoDB", "Name ideas for a coffee brand", "Explain RLHF simply"] },
]
const SUGGESTIONS = [
  { icon: Code2, title: "Write a script", text: "that renames photos by the date they were taken" },
  { icon: Lightbulb, title: "Brainstorm", text: "names for a climate-tech newsletter" },
  { icon: ChartLine, title: "Analyze", text: "why our churn rose 2% last quarter" },
  { icon: FileText, title: "Summarize", text: "the key points of a long PDF report" },
]

const SEED: Message[] = [
  { id: 1, role: "user", text: "How do I debounce a search input in React without a library?" },
  {
    id: 2,
    role: "assistant",
    text: \`You can write a tiny **\\\`useDebounce\\\`** hook. It delays updating a value until the user stops typing for a set time, so you don't fire a request on every keystroke.

\\\`\\\`\\\`ts
import { useEffect, useState } from "react"

export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
\\\`\\\`\\\`

Then use it in your component:

1. Keep the raw input in state: \\\`const [q, setQ] = useState("")\\\`
2. Derive \\\`const query = useDebounce(q, 300)\\\`
3. Fetch in an effect that depends on \\\`query\\\`, not \\\`q\\\`

> **Tip:** pair it with an \\\`AbortController\\\` so a slow, stale request can't overwrite newer results.\`,
  },
]

const REPLIES = [
  \`Great question. Here's a clear way to think about it:

- **Start with the goal.** Write one sentence describing the outcome you want.
- **Work backwards.** List the 3 to 5 steps that would get you there.
- **Remove what doesn't matter.** Most plans fail from scope, not effort.

Want me to turn this into a checklist you can paste into your tracker?\`,
  \`Here's a compact version you can drop in:

\\\`\\\`\\\`python
from pathlib import Path
from datetime import datetime

for p in sorted(Path("photos").glob("*.jpg")):
    ts = datetime.fromtimestamp(p.stat().st_mtime)
    p.rename(p.with_name(ts.strftime("%Y-%m-%d_%H%M%S") + p.suffix))
\\\`\\\`\\\`

It uses the file's modified time. For true *capture* time, read the EXIF \\\`DateTimeOriginal\\\` tag with Pillow.\`,
]

function parts(text: string) {
  const out: { kind: "md" | "code"; body: string; lang?: string }[] = []
  const re = /\`\`\`(\\w+)?\\n([\\s\\S]*?)(\`\`\`|$)/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: "md", body: text.slice(last, m.index) })
    out.push({ kind: "code", body: m[2] ?? "", lang: m[1] })
    last = m.index + m[0].length
    if (!m[0]) break
  }
  if (last < text.length) out.push({ kind: "md", body: text.slice(last) })
  return out
}

const LANGS: CodeLanguage[] = ["tsx", "ts", "jsx", "js", "json", "bash", "css", "html", "python", "text"]

function AssistantMessage({ text, streaming, onRegenerate }: { text: string; streaming: boolean; onRegenerate: () => void }) {
  const { copy, copied } = useCopyToClipboard()
  const [vote, setVote] = React.useState<"up" | "down" | null>(null)
  return (
    <div className="group/msg flex gap-3 sm:gap-4">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-from to-brand-to text-white shadow-sm"><Sparkles className="size-3.5" /></span>
      <div className="min-w-0 flex-1">
        {text ? (
          <div className="grid gap-3">
            {parts(text).map((p, i) =>
              p.kind === "code" ? (
                <CodeBlock key={i} code={p.body || " "} language={LANGS.includes(p.lang as CodeLanguage) ? (p.lang as CodeLanguage) : "text"} filename={p.lang} showLineNumbers={false} />
              ) : (
                <Markdown key={i} className="max-w-none text-[15px] [&_p]:my-2">{p.body}</Markdown>
              ),
            )}
            {streaming ? <span className="-mt-2 inline-block h-4 w-1.5 animate-blink rounded-sm bg-foreground/70" /> : null}
          </div>
        ) : (
          <ShimmerText className="text-[15px]">Thinking…</ShimmerText>
        )}
        {!streaming && text ? (
          <div className="mt-2 flex items-center gap-0.5 text-muted-foreground opacity-100 transition-opacity sm:opacity-0 sm:group-hover/msg:opacity-100 sm:group-focus-within/msg:opacity-100">
            <Button variant="ghost" size="icon-xs" aria-label="Copy" onPress={() => copy(text)}>{copied ? <Check /> : <Copy />}</Button>
            <Button variant="ghost" size="icon-xs" aria-label="Good response" onPress={() => setVote("up")} className={cn(vote === "up" && "text-foreground")}><ThumbsUp className={cn(vote === "up" && "fill-current")} /></Button>
            <Button variant="ghost" size="icon-xs" aria-label="Bad response" onPress={() => setVote("down")} className={cn(vote === "down" && "text-foreground")}><ThumbsDown className={cn(vote === "down" && "fill-current")} /></Button>
            <Button variant="ghost" size="icon-xs" aria-label="Regenerate" onPress={onRegenerate}><RefreshCw /></Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default function AiChatInterface() {
  const [messages, setMessages] = React.useState<Message[]>(SEED)
  const [input, setInput] = React.useState("")
  const [files, setFiles] = React.useState<string[]>([])
  const [model, setModel] = React.useState(MODELS[0]!.id)
  const [web, setWeb] = React.useState(false)
  const [streaming, setStreaming] = React.useState(false)
  const [active, setActive] = React.useState("Debounce hook in React")
  const [history, setHistory] = React.useState(HISTORY)
  const [searching, setSearching] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const fileInput = React.useRef<HTMLInputElement>(null)
  const share = () => {
    void navigator.clipboard?.writeText(\`https://halo.chat/share/\${(active || "new-chat").toLowerCase().replace(/[^a-z0-9]+/g, "-")}\`).catch(() => {})
    toast.success("Share link copied", { description: "Anyone with the link can view this chat." })
  }
  const deleteChat = () => {
    setHistory((h) => h.map((g) => ({ ...g, items: g.items.filter((t) => t !== active) })))
    toast(\`Deleted “\${active || "New chat"}”\`)
    newChat()
  }
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const replyIndex = React.useRef(0)
  const current = MODELS.find((m) => m.id === model)!

  React.useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])
  React.useEffect(() => { const el = scroller.current; if (el && messages.length > 2) el.scrollTop = el.scrollHeight }, [messages])

  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setStreaming(false) }

  const reply = (full: string) => {
    const id = Date.now() + 1
    setMessages((m) => [...m, { id, role: "assistant", text: "" }])
    setStreaming(true)
    let i = 0
    setTimeout(() => {
      timer.current = setInterval(() => {
        i = Math.min(full.length, i + 2 + Math.floor(Math.random() * 6))
        setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: full.slice(0, i) } : x)))
        if (i >= full.length) stop()
      }, 28)
    }, 700)
  }

  const send = (text = input) => {
    if (!text.trim() || streaming) return
    setMessages((m) => [...m, { id: Date.now(), role: "user", text: text.trim(), files }])
    setInput("")
    setFiles([])
    reply(REPLIES[replyIndex.current++ % REPLIES.length]!)
  }

  const newChat = () => { stop(); setMessages([]); setActive("") }
  const empty = messages.length === 0

  return (
    <SidebarProvider className="h-auto min-h-[820px] overflow-visible bg-background [&>.peer]:h-auto xl:h-[820px] xl:overflow-hidden" keyboardShortcut={false}>
      <Sidebar aria-label="Chat history" collapsible="offcanvas">
        <SidebarHeader>
          <div className="flex items-center justify-between px-2 pt-1">
            <span className="flex items-center gap-2 text-sm font-semibold tracking-tight"><span className="size-5 rounded-full bg-gradient-to-br from-brand-from to-brand-to" />Halo</span>
            <Button variant="ghost" size="icon-sm" aria-label="New chat" onPress={newChat}><PenSquare /></Button>
          </div>
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton icon={<PenSquare />} onPress={newChat}>New chat</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton icon={<Search />} isActive={searching} onPress={() => { setSearching((s) => !s); setQuery("") }}>Search chats</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
          {searching ? <input autoFocus aria-label="Search chats" placeholder="Search chats…" value={query} onChange={(e) => setQuery(e.target.value)} className="mx-2 h-8 rounded-md border bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40" /> : null}
        </SidebarHeader>
        <SidebarContent>
          {history.map((g) => ({ ...g, items: g.items.filter((t) => t.toLowerCase().includes(query.toLowerCase())) })).filter((g) => g.items.length).map((g) => (
            <SidebarGroup key={g.group}>
              <SidebarGroupLabel>{g.group}</SidebarGroupLabel>
              <SidebarMenu>
                {g.items.map((t) => (
                  <SidebarMenuItem key={t}>
                    <SidebarMenuButton isActive={active === t} onPress={() => { setActive(t); stop(); setMessages(SEED) }}>{t}</SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <div className="rounded-xl border bg-sidebar-accent/50 p-3 text-xs">
            <p className="font-medium text-sidebar-foreground">Upgrade to Halo Max</p>
            <p className="mt-0.5 text-sidebar-foreground/60">5× more usage and early access to new models.</p>
          </div>
          <div className="flex items-center gap-2 px-1 py-1"><Avatar name="Jamie Rivera" size="sm" /><span className="min-w-0 flex-1 truncate text-sm">Jamie Rivera</span><MoreHorizontal className="size-4 text-sidebar-foreground/50" /></div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="xl:overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-1 px-3">
          <SidebarTrigger />
          <MenuTrigger>
            <Button variant="ghost" className="gap-1.5 px-2.5 text-base font-semibold tracking-tight">{current.name}<ChevronDown className="text-muted-foreground" /></Button>
            <MenuPopover placement="bottom start" className="w-72">
              <Menu aria-label="Model" selectionMode="single" selectedKeys={[model]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setModel(String(v)) }}>
                <MenuSection title="Model">
                  {MODELS.map((m) => <MenuItem key={m.id} id={m.id} textValue={m.name} icon={<m.icon className="size-4" />} description={m.desc}>{m.name}</MenuItem>)}
                </MenuSection>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onPress={share}><Share /> Share</Button>
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
              <MenuPopover placement="bottom end">
                <Menu aria-label="Chat actions" onAction={(k) => { if (k === "share") share(); else if (k === "regen") { const last = [...messages].reverse().find((m) => m.role === "assistant"); if (last && !streaming) { setMessages((all) => all.filter((x) => x.id !== last.id)); reply(REPLIES[replyIndex.current++ % REPLIES.length]!) } } else if (k === "delete") setConfirmDelete(true) }}>
                  <MenuItem id="share">Copy share link</MenuItem>
                  <MenuItem id="regen">Regenerate last reply</MenuItem>
                  <MenuItem id="delete" variant="destructive">Delete chat…</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
            <AlertDialog isOpen={confirmDelete} onOpenChange={setConfirmDelete} title="Delete this chat?" description={\`“\${active || "New chat"}” and all its messages will be deleted. This can't be undone.\`} confirmLabel="Delete chat" onConfirm={deleteChat} />
          </div>
        </header>

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
          {empty ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center px-4 pb-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-lg shadow-brand-to/25"><Sparkles className="size-6" /></span>
              <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">What can I help with, Jamie?</h1>
              <div className="mt-8 grid w-full gap-2.5 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <Button key={s.title} variant="outline" onPress={() => send(\`\${s.title} \${s.text}\`)} className="h-auto w-full flex-col items-start justify-start gap-1 whitespace-normal rounded-xl px-4 py-3 text-left font-normal">
                    <span className="flex items-center gap-2 text-sm font-medium"><s.icon className="text-muted-foreground" />{s.title}</span>
                    <span className="text-sm text-muted-foreground">{s.text}</span>
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto grid max-w-3xl gap-8 px-4 py-6 sm:px-6">
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex flex-col items-end gap-2">
                    {m.files?.length ? <div className="flex flex-wrap justify-end gap-1.5">{m.files.map((f) => <span key={f} className="flex items-center gap-1.5 rounded-lg border bg-card px-2.5 py-1.5 text-xs"><FileText className="size-3.5 text-primary" />{f}</span>)}</div> : null}
                    <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg bg-muted px-4 py-2.5 text-[15px]">{m.text}</div>
                  </div>
                ) : (
                  <AssistantMessage key={m.id} text={m.text} streaming={streaming && i === messages.length - 1} onRegenerate={() => { setMessages((all) => all.filter((x) => x.id !== m.id)); reply(REPLIES[replyIndex.current++ % REPLIES.length]!) }} />
                ),
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 px-3 pb-3 sm:px-6 sm:pb-4">
          <form
            className="mx-auto max-w-3xl rounded-3xl border bg-card p-2 shadow-lg shadow-foreground/[0.04] transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30"
            onSubmit={(e) => { e.preventDefault(); send() }}
          >
            {files.length ? (
              <div className="flex flex-wrap gap-1.5 px-2 pb-1 pt-1">
                {files.map((f) => (
                  <span key={f} className="flex items-center gap-2 rounded-xl border bg-background py-1.5 pl-2 pr-1 text-xs">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileText className="size-3.5" /></span>
                    <span className="max-w-36 truncate font-medium">{f}</span>
                    <Button variant="ghost" size="icon-xs" aria-label={\`Remove \${f}\`} onPress={() => setFiles(files.filter((x) => x !== f))}><X /></Button>
                  </span>
                ))}
              </div>
            ) : null}
            <TextareaAutosize
              aria-label="Message Halo"
              placeholder={\`Message \${current.name}…\`}
              value={input}
              onChange={setInput}
              minRows={1}
              maxRows={8}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() } }}
              textAreaClassName="border-0 bg-transparent px-2.5 text-[15px] shadow-none data-[focused]:ring-0"
            />
            <div className="flex items-center gap-1 pt-1">
              <MenuTrigger>
                <Button variant="ghost" size="icon-sm" aria-label="Attach files" className="rounded-full"><Paperclip /></Button>
                <MenuPopover placement="top start">
                  <Menu aria-label="Attach" onAction={(k) => { if (k === "upload") fileInput.current?.click(); else setFiles((f) => (f.includes(String(k)) ? f : [...f, String(k)])) }}>
                    <MenuItem id="upload" icon={<Paperclip className="size-4" />}>Upload from computer</MenuItem>
                    <MenuSection title="Recent files">
                      {["q3-roadmap.pdf", "use-debounce.ts", "search-latency.csv"].map((f) => <MenuItem key={f} id={f} icon={<FileText className="size-4" />}>{f}</MenuItem>)}
                    </MenuSection>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => { const list = e.target.files; if (list?.length) setFiles((f) => [...f, ...Array.from(list).map((x) => x.name)]); e.target.value = "" }} />
              <Button variant="ghost" size="sm" className={cn("rounded-full", web && "bg-primary/10 text-primary data-[hovered]:bg-primary/15")} onPress={() => setWeb(!web)} aria-pressed={web}><Globe /> Search</Button>
              <span className="ml-auto hidden text-xs text-muted-foreground sm:block">Shift + Enter for new line</span>
              {streaming ? (
                <Button size="icon-sm" aria-label="Stop generating" className="ml-2 rounded-full" onPress={stop}><Square className="fill-current !size-3" /></Button>
              ) : (
                <Button type="submit" size="icon-sm" aria-label="Send" className="ml-2 rounded-full" isDisabled={!input.trim()}><ArrowUp /></Button>
              )}
            </div>
          </form>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">Halo can make mistakes. Check important info.</p>
        </div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
`;export{e as default};