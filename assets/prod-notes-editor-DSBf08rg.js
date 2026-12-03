var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bold, SquareCheck as CheckSquare, ChevronsLeft, Clock, Code, FileText, Heading1, Heading2, Image as ImageIcon, Italic, Link2, List, MessageSquare, MoreHorizontal, Plus, Quote, Search, Share, Star, Strikethrough, Table, Type } from "@/components/ui/icons"
import { Tree, TreeItem } from "@/components/ui/tree"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "@/components/ui/toolbar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { AvatarGroup } from "@/components/ui/avatar"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Notes: Notion-style page editor",
  description: "A docs workspace: page tree sidebar, cover and emoji icon, editable title, typed blocks (headings, to-dos, callout, quote, code) with a working slash menu hint, floating format toolbar and page meta.",
  category: "Productivity",
  tags: ["notes", "editor", "notion", "docs", "wiki", "blocks", "slash command", "page tree"],
  agent: "Use as a note or wiki page. Replace TREE and BLOCKS; typing / in the new-block input opens the block menu. Persist blocks to your doc store.",
  height: 840,
} satisfies Meta

type Marks = { bold?: boolean; italic?: boolean; strike?: boolean; code?: boolean; link?: boolean }
type Block = { id: number; type: "h1" | "h2" | "p" | "todo" | "callout" | "quote" | "code" | "bullet" | "image" | "table"; text: string; done?: boolean; marks?: Marks }
const BLOCKS: Block[] = [
  { id: 1, type: "callout", text: "Goal: ship the redesigned onboarding by Jan 14 and lift activation from 44% to 55%." },
  { id: 2, type: "h2", text: "Context" },
  { id: 3, type: "p", text: "New users who create a dashboard in their first session retain at 2.3× the rate of those who don't. Today only 31% get there." },
  { id: 4, type: "h2", text: "Plan" },
  { id: 5, type: "todo", text: "Finalize checklist copy with marketing", done: true },
  { id: 6, type: "todo", text: "Build sample-data workspace template", done: true },
  { id: 7, type: "todo", text: "Instrument each onboarding step in analytics" },
  { id: 8, type: "todo", text: "Run 5 moderated usability sessions" },
  { id: 9, type: "quote", text: "“I didn't know what to do after connecting my data.” — Participant 3" },
  { id: 10, type: "code", text: "track('onboarding_step_completed', { step, ms_since_signup })" },
]
const SLASH = [
  { type: "p" as const, label: "Text", icon: Type, hint: "Plain paragraph" },
  { type: "h1" as const, label: "Heading 1", icon: Heading1, hint: "Big section heading" },
  { type: "h2" as const, label: "Heading 2", icon: Heading2, hint: "Medium heading" },
  { type: "todo" as const, label: "To-do list", icon: CheckSquare, hint: "Track tasks" },
  { type: "bullet" as const, label: "Bulleted list", icon: List, hint: "Simple list" },
  { type: "quote" as const, label: "Quote", icon: Quote, hint: "Capture a quote" },
  { type: "code" as const, label: "Code", icon: Code, hint: "Code snippet" },
]

export default function ProdNotesEditor() {
  const [blocks, setBlocks] = React.useState(BLOCKS)
  const [title, setTitle] = React.useState("Onboarding redesign")
  const [draft, setDraft] = React.useState("")
  const [sidebar, setSidebar] = React.useState(true)
  const [sel, setSel] = React.useState<number | null>(null)
  const [fav, setFav] = React.useState(false)
  const [showComments, setShowComments] = React.useState(false)
  const [comments, setComments] = React.useState([{ id: 1, who: "Jonas Weber", text: "Can we get the sample-data template reviewed by Friday?" }, { id: 2, who: "Maya Chen", text: "Yes, booked a review for Thursday." }])
  const [comment, setComment] = React.useState("")
  const [trashed, setTrashed] = React.useState(false)
  const [confirmTrash, setConfirmTrash] = React.useState(false)
  const target = blocks.find((b) => b.id === sel) ?? blocks.find((b) => b.type === "p")
  const marks = target?.marks ?? {}
  const mark = (k: keyof Marks) => {
    if (!target) return
    setSel(target.id)
    setBlocks((all) => all.map((b) => (b.id === target.id ? { ...b, marks: { ...b.marks, [k]: !b.marks?.[k] } } : b)))
  }
  const insertAfter = (type: Block["type"], text: string) => {
    const id = Date.now()
    setBlocks((all) => { const at = target ? all.findIndex((b) => b.id === target.id) + 1 : all.length; return [...all.slice(0, at), { id, type, text }, ...all.slice(at)] })
    setSel(id)
  }
  const exportMd = () => {
    const md = [\`# \${title}\`, ...blocks.map((b) => (b.type === "h1" ? \`# \${b.text}\` : b.type === "h2" ? \`## \${b.text}\` : b.type === "todo" ? \`- [\${b.done ? "x" : " "}] \${b.text}\` : b.type === "bullet" ? \`- \${b.text}\` : b.type === "quote" || b.type === "callout" ? \`> \${b.text}\` : b.type === "code" ? "\`\`\`\\n" + b.text + "\\n\`\`\`" : b.text))].join("\\n\\n")
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" })); a.download = \`\${(title || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md\`; a.click(); URL.revokeObjectURL(a.href)
    toast.success("Exported as Markdown")
  }
  const slash = draft.startsWith("/")
  const options = SLASH.filter((s) => s.label.toLowerCase().includes(draft.slice(1).toLowerCase()))

  const add = (type: Block["type"], text = "") => { setBlocks((b) => [...b, { id: Date.now(), type, text: text || (type === "todo" ? "New task" : type === "code" ? "// code" : "Untitled") }]); setDraft("") }

  const render = (b: Block) => {
    const m = b.marks ?? {}
    const t = <span className={cn(m.bold && "font-semibold text-foreground", m.italic && "italic", m.strike && "line-through", m.code && "rounded bg-muted px-1 font-mono text-[0.9em]", m.link && "text-primary underline decoration-primary/40 underline-offset-4")}>{b.text}</span>
    switch (b.type) {
      case "image": return <figure><div className="aspect-[16/7] rounded-xl bg-gradient-to-br from-sky-200 via-indigo-200 to-violet-300 dark:from-sky-900/60 dark:via-indigo-900/60 dark:to-violet-900/60" /><figcaption className="mt-1.5 text-sm text-muted-foreground">{b.text}</figcaption></figure>
      case "table": return <table className="w-full overflow-hidden rounded-lg border text-sm"><thead className="bg-muted/60 text-left"><tr>{["Step", "Owner", "Status"].map((h) => <th key={h} className="border-b px-3 py-2 font-medium">{h}</th>)}</tr></thead><tbody>{[["Checklist copy", "Marketing", "Done"], ["Sample data", "Maya", "In progress"]].map((row) => <tr key={row[0]}>{row.map((c) => <td key={c} className="border-t px-3 py-2">{c}</td>)}</tr>)}</tbody></table>
      case "h1": return <h2 className="mt-6 text-3xl font-bold tracking-tight">{t}</h2>
      case "h2": return <h3 className="mt-6 text-xl font-semibold tracking-tight">{t}</h3>
      case "callout": return <div className="flex gap-3 rounded-xl bg-muted/70 p-4"><span className="text-xl">🎯</span><p className="leading-7">{t}</p></div>
      case "quote": return <blockquote className="border-l-[3px] border-foreground pl-4 text-lg leading-8">{t}</blockquote>
      case "code": return <pre className="overflow-x-auto rounded-lg bg-muted px-4 py-3 font-mono text-sm">{b.text}</pre>
      case "bullet": return <p className="flex gap-3 leading-7"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-foreground" />{t}</p>
      case "todo": return <Checkbox isSelected={b.done} onChange={(v) => setBlocks((all) => all.map((x) => (x.id === b.id ? { ...x, done: v } : x)))} className="py-0.5"><span className={cn("text-base font-normal leading-7", b.done && "text-muted-foreground line-through")}>{b.text}</span></Checkbox>
      default: return <p className="leading-7">{t}</p>
    }
  }

  return (
    <div className="flex h-[840px] bg-background">
      {sidebar ? (
        <aside className="hidden w-64 shrink-0 flex-col border-r bg-muted/30 md:flex">
          <div className="flex items-center gap-2 px-3 py-3">
            <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background">F</span>
            <span className="flex-1 truncate text-sm font-semibold">Fieldnote Product</span>
            <Button variant="ghost" size="icon-xs" aria-label="Collapse sidebar" onPress={() => setSidebar(false)}><ChevronsLeft /></Button>
          </div>
          <div className="grid gap-0.5 px-2 text-sm">
            <Button variant="ghost" size="sm" className="justify-start font-normal text-muted-foreground"><Search /> Search <Kbd size="sm" className="ml-auto">⌘K</Kbd></Button>
            <Button variant="ghost" size="sm" className="justify-start font-normal text-muted-foreground"><Clock /> Recent</Button>
          </div>
          <p className="mt-4 flex items-center justify-between px-4 text-xs font-medium text-muted-foreground">Pages <Plus className="size-3.5" /></p>
          <Tree aria-label="Pages" selectionMode="single" defaultSelectedKeys={["onb"]} defaultExpandedKeys={["roadmap", "q1"]} className="mt-1 flex-1 px-1">
            <TreeItem id="roadmap" title="Roadmap" icon={<span>🗺️</span>}>
              <TreeItem id="q1" title="Q1 2027" icon={<span>📅</span>}>
                <TreeItem id="onb" title="Onboarding redesign" icon={<span>🚀</span>} />
                <TreeItem id="tags" title="Tagging model v2" icon={<span>🏷️</span>} />
              </TreeItem>
              <TreeItem id="q2" title="Q2 2027" icon={<span>📅</span>} />
            </TreeItem>
            <TreeItem id="research" title="Research" icon={<span>🔬</span>}>
              <TreeItem id="int" title="Interview notes" icon={<FileText className="size-4" />} />
            </TreeItem>
            <TreeItem id="eng" title="Engineering wiki" icon={<span>⚙️</span>} />
            <TreeItem id="team" title="Team rituals" icon={<span>🌱</span>} />
          </Tree>
        </aside>
      ) : null}

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 px-4 py-2.5 text-sm">
          {!sidebar ? <Button variant="ghost" size="icon-xs" aria-label="Open sidebar" className="hidden md:inline-flex" onPress={() => setSidebar(true)}><ChevronsLeft className="rotate-180" /></Button> : null}
          <span className="hidden shrink-0 text-muted-foreground xl:inline">Roadmap / Q1 2027 /</span><span className="min-w-0 break-words font-medium">{title || "Untitled"}</span>
          <div className="ml-auto flex items-center gap-1">
            <span className="hidden text-xs text-muted-foreground lg:inline">Edited 3m ago</span>
            <AvatarGroup people={[{ name: "Maya Chen" }, { name: "Jonas Weber" }]} size="xs" className="mx-2 hidden sm:flex" />
            <Button variant="ghost" size="sm" onPress={() => { void navigator.clipboard?.writeText("https://fieldnote.app/p/onboarding-redesign").catch(() => {}); toast.success("Page link copied", { description: "Members of Fieldnote Product can open it." }) }}><Share /> <span className="hidden sm:inline">Share</span></Button>
            <Button variant="ghost" size="icon-sm" aria-label="Comments" aria-pressed={showComments} className={cn("hidden sm:inline-flex", showComments && "bg-accent")} onPress={() => setShowComments((v) => !v)}><MessageSquare /></Button>
            <Button variant="ghost" size="icon-sm" aria-label={fav ? "Remove from favorites" : "Favorite"} aria-pressed={fav} onPress={() => { setFav(!fav); toast(fav ? "Removed from favorites" : "Added to favorites") }}><Star className={cn(fav && "fill-current text-warning")} /></Button>
            <MenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
              <MenuPopover placement="bottom end">
                <Menu aria-label="Page actions" onAction={(k) => { if (k === "dup") toast.success(\`Duplicated “\${title || "Untitled"}”\`); else if (k === "export") exportMd(); else if (k === "trash") setConfirmTrash(true) }}>
                  <MenuItem id="dup">Duplicate</MenuItem>
                  <MenuItem id="export">Export as Markdown</MenuItem>
                  <MenuItem id="trash" variant="destructive">Move to Trash…</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="relative h-36 bg-gradient-to-r from-amber-200 via-rose-200 to-violet-300 sm:h-44 dark:from-amber-900/50 dark:via-rose-900/50 dark:to-violet-900/50">
            <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:18px_18px] opacity-40" />
          </div>
          <div className="mx-auto max-w-3xl px-5 pb-24 sm:px-12">
            <span className="-mt-10 block text-6xl drop-shadow-sm" aria-hidden>🚀</span>
            <input aria-label="Page title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled" className="mt-3 w-full bg-transparent text-4xl font-bold tracking-tight outline-none placeholder:text-muted-foreground/40" />
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
              <span>Owner <span className="text-foreground">Maya Chen</span></span><span>Status <span className="rounded bg-warning/20 px-1.5 py-0.5 text-xs text-foreground">In progress</span></span><span>Due <span className="text-foreground">Jan 14</span></span>
            </div>
            <Toolbar aria-label="Text formatting" variant="floating" className="mt-6 w-fit">
              <ToolbarGroup aria-label="Style"><ToolbarToggle tooltip="Bold" shortcut="⌘B" isSelected={!!marks.bold} onChange={() => mark("bold")}><Bold /></ToolbarToggle><ToolbarToggle tooltip="Italic" shortcut="⌘I" isSelected={!!marks.italic} onChange={() => mark("italic")}><Italic /></ToolbarToggle><ToolbarToggle tooltip="Strikethrough" isSelected={!!marks.strike} onChange={() => mark("strike")}><Strikethrough /></ToolbarToggle><ToolbarToggle tooltip="Code" isSelected={!!marks.code} onChange={() => mark("code")}><Code /></ToolbarToggle></ToolbarGroup>
              <ToolbarSeparator />
              <ToolbarGroup aria-label="Insert"><ToolbarButton tooltip="Link" aria-pressed={!!marks.link} onPress={() => mark("link")}><Link2 /></ToolbarButton><ToolbarButton tooltip="Image" onPress={() => insertAfter("image", "Onboarding flow, step 2")}><ImageIcon /></ToolbarButton><ToolbarButton tooltip="Table" onPress={() => insertAfter("table", "")}><Table /></ToolbarButton></ToolbarGroup>
            </Toolbar>
            <div className="mt-6 grid gap-2 text-[16px] text-foreground/90">
              {trashed ? <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"><span>This page is in Trash.</span><Button size="sm" variant="outline" onPress={() => { setTrashed(false); toast.success("Page restored") }}>Restore</Button></div> : null}
              {blocks.map((b) => <div key={b.id} onClick={() => setSel(b.id)} className={cn("group relative -ml-8 pl-8", sel === b.id && "before:absolute before:inset-y-0 before:left-5 before:w-0.5 before:rounded-full before:bg-primary/50", trashed && "opacity-50")}><span className="absolute left-1 top-1.5 hidden text-muted-foreground/50 group-hover:block" aria-hidden>⋮⋮</span>{render(b)}</div>)}
            </div>
            <div className="relative mt-2">
              <input
                aria-label="New block. Type / for commands"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (slash && options[0]) add(options[0].type); else if (draft.trim()) add("p", draft.trim()) } if (e.key === "Escape") setDraft("") }}
                placeholder="Type '/' for commands"
                className="w-full bg-transparent py-1.5 text-[16px] outline-none placeholder:text-muted-foreground/50"
              />
              {slash ? (
                <div role="listbox" aria-label="Block types" className="absolute left-0 top-full z-10 mt-1 w-72 animate-zoom-in rounded-xl border bg-popover p-1 shadow-lg">
                  <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Basic blocks</p>
                  {options.map((o, i) => (
                    <button key={o.type} type="button" role="option" aria-selected={i === 0} onClick={() => add(o.type)} className={cn("flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none hover:bg-accent", i === 0 && "bg-accent")}>
                      <span className="flex size-9 items-center justify-center rounded-md border bg-background"><o.icon className="size-4" /></span>
                      <span><span className="block text-sm font-medium">{o.label}</span><span className="block text-xs text-muted-foreground">{o.hint}</span></span>
                    </button>
                  ))}
                  {options.length === 0 ? <p className="px-2 py-3 text-sm text-muted-foreground">No results</p> : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </main>
      {showComments ? (
        <aside aria-label="Comments" className="hidden w-72 shrink-0 flex-col border-l md:flex">
          <p className="border-b px-4 py-3 text-sm font-semibold">Comments</p>
          <ul className="grid flex-1 content-start gap-4 overflow-y-auto p-4 text-sm">
            {comments.map((c) => <li key={c.id} className="animate-fade-in"><p className="font-medium">{c.who}</p><p className="text-muted-foreground">{c.text}</p></li>)}
          </ul>
          <form className="flex gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; setComments((cs) => [...cs, { id: Date.now(), who: "You", text: comment.trim() }]); setComment("") }}>
            <input aria-label="Add a comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment…" className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
            <Button type="submit" size="sm" isDisabled={!comment.trim()}>Comment</Button>
          </form>
        </aside>
      ) : null}
      <AlertDialog isOpen={confirmTrash} onOpenChange={setConfirmTrash} title={\`Move “\${title || "Untitled"}” to Trash?\`} description="Teammates lose access. You can restore it from Trash for 30 days." confirmLabel="Move to Trash" onConfirm={() => { setTrashed(true); toast("Page moved to Trash") }} />
      <Toaster />
    </div>
  )
}
`;export{e as default};