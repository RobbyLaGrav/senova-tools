var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { AlignCenter, AlignLeft, AlignRight, Bold, Code, Heading1, Heading2, Image as ImageIcon, Italic, Link2, List, ListOrdered, Quote, Redo2, Strikethrough, Underline, Undo2 } from "@/components/ui/icons"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle, ToolbarToggleGroup } from "@/components/ui/toolbar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Toolbar",
  description: "Grouped icon buttons and toggles with one Tab stop and arrow-key navigation, tooltips with shortcuts, e.g. a text formatting bar.",
  category: "Layout",
  tags: ["toolbar", "formatting", "editor", "icon buttons", "toggle group", "rich text"],
  agent: "Use for clusters of related tools (editor formatting, canvas tools, table actions). <Toolbar aria-label variant> > <ToolbarGroup aria-label> with <ToolbarButton tooltip shortcut> (actions) and <ToolbarToggle> / <ToolbarToggleGroup selectionMode> (states), <ToolbarSeparator> between groups. tooltip doubles as the accessible label for icon-only tools.",
} satisfies Meta

interface Doc {
  marks: Set<Key>
  align: Set<Key>
  block: Set<Key>
  list: "bullet" | "number" | null
  link: boolean
  image: boolean
}

export default function Example() {
  const [doc, setDoc] = React.useState<Doc>({ marks: new Set(["bold"]), align: new Set(["center"]), block: new Set(), list: null, link: false, image: false })
  const [past, setPast] = React.useState<Doc[]>([])
  const [future, setFuture] = React.useState<Doc[]>([])
  // Every change goes through here so Undo and Redo can step back and forth.
  const change = (patch: Partial<Doc>) => {
    setPast((p) => [...p, doc].slice(-50))
    setFuture([])
    setDoc({ ...doc, ...patch })
  }
  const undo = () => {
    const prev = past[past.length - 1]
    if (!prev) return
    setPast(past.slice(0, -1))
    setFuture((f) => [doc, ...f])
    setDoc(prev)
  }
  const redo = () => {
    const next = future[0]
    if (!next) return
    setFuture(future.slice(1))
    setPast((p) => [...p, doc])
    setDoc(next)
  }
  const toggleMark = (k: string) => { const m = new Set(doc.marks); if (m.has(k)) m.delete(k); else m.add(k); change({ marks: m }) }
  const has = (k: string) => doc.marks.has(k)
  const block = [...doc.block][0]
  const title = (
    <span className={[has("bold") && "font-semibold", has("italic") && "italic", has("underline") && "underline", has("strike") && "line-through", has("code") && "rounded bg-muted px-1 font-mono text-[13px]", doc.link && "text-primary underline underline-offset-4"].filter(Boolean).join(" ")}>
      Launch notes for v2.4
    </span>
  )
  const body = <span className="text-muted-foreground">— The new sidebar ships with icon collapse, nested projects and a mobile sheet. Toggle the marks above to restyle the title.</span>
  const items = [title, <span key="b" className="text-muted-foreground">Icon collapse, nested projects and a mobile sheet</span>]
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      <div className="w-full overflow-hidden rounded-xl border bg-card shadow-xs">
        <Toolbar aria-label="Text formatting" variant="ghost" className="w-full border-b bg-muted/30 p-1.5">
          <ToolbarGroup aria-label="History">
            <ToolbarButton tooltip="Undo" shortcut="⌘Z" isDisabled={!past.length} onPress={undo}><Undo2 /></ToolbarButton>
            <ToolbarButton tooltip="Redo" shortcut="⇧⌘Z" isDisabled={!future.length} onPress={redo}><Redo2 /></ToolbarButton>
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarToggleGroup aria-label="Block type" selectionMode="single" selectedKeys={doc.block} onSelectionChange={(k) => change({ block: k })}>
            <ToolbarToggle id="h1" tooltip="Heading 1"><Heading1 /></ToolbarToggle>
            <ToolbarToggle id="h2" tooltip="Heading 2"><Heading2 /></ToolbarToggle>
            <ToolbarToggle id="quote" tooltip="Quote"><Quote /></ToolbarToggle>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarToggleGroup aria-label="Marks" selectionMode="multiple" selectedKeys={doc.marks} onSelectionChange={(k) => change({ marks: k })}>
            <ToolbarToggle id="bold" tooltip="Bold" shortcut="⌘B"><Bold /></ToolbarToggle>
            <ToolbarToggle id="italic" tooltip="Italic" shortcut="⌘I"><Italic /></ToolbarToggle>
            <ToolbarToggle id="underline" tooltip="Underline" shortcut="⌘U"><Underline /></ToolbarToggle>
            <ToolbarToggle id="strike" tooltip="Strikethrough"><Strikethrough /></ToolbarToggle>
            <ToolbarToggle id="code" tooltip="Inline code" shortcut="⌘E"><Code /></ToolbarToggle>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarToggleGroup aria-label="Alignment" selectionMode="single" disallowEmptySelection selectedKeys={doc.align} onSelectionChange={(k) => change({ align: k })}>
            <ToolbarToggle id="left" tooltip="Align left"><AlignLeft /></ToolbarToggle>
            <ToolbarToggle id="center" tooltip="Align center"><AlignCenter /></ToolbarToggle>
            <ToolbarToggle id="right" tooltip="Align right"><AlignRight /></ToolbarToggle>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarGroup aria-label="Insert">
            <ToolbarButton tooltip="Bulleted list" aria-pressed={doc.list === "bullet"} onPress={() => change({ list: doc.list === "bullet" ? null : "bullet" })}><List /></ToolbarButton>
            <ToolbarButton tooltip="Numbered list" aria-pressed={doc.list === "number"} onPress={() => change({ list: doc.list === "number" ? null : "number" })}><ListOrdered /></ToolbarButton>
            <ToolbarButton tooltip="Link" shortcut="⌘K" aria-pressed={doc.link} onPress={() => change({ link: !doc.link })}><Link2 /></ToolbarButton>
            <ToolbarButton tooltip="Image" aria-pressed={doc.image} onPress={() => change({ image: !doc.image })}><ImageIcon /></ToolbarButton>
          </ToolbarGroup>
        </Toolbar>
        <div
          className={["min-h-28 p-5 text-sm leading-relaxed", block === "h1" && "text-xl", block === "h2" && "text-base", block === "quote" && "border-l-2 border-primary/40 italic"].filter(Boolean).join(" ")}
          style={{ textAlign: doc.align.has("center") ? "center" : doc.align.has("right") ? "right" : "left" }}
        >
          {doc.list ? (
            doc.list === "bullet" ? (
              <ul className="inline-block list-disc pl-5 text-left">{items.map((it, i) => <li key={i}>{it}</li>)}</ul>
            ) : (
              <ol className="inline-block list-decimal pl-5 text-left">{items.map((it, i) => <li key={i}>{it}</li>)}</ol>
            )
          ) : (
            <>{title} {body}</>
          )}
          {doc.image ? (
            <div aria-label="Inserted image" role="img" className="mx-auto mt-4 h-24 max-w-sm rounded-lg bg-gradient-to-br from-brand-from/70 to-brand-to/70" />
          ) : null}
        </div>
      </div>
      <Toolbar aria-label="Canvas tools" variant="floating">
        <ToolbarButton tooltip="Bold" aria-pressed={has("bold")} onPress={() => toggleMark("bold")}><Bold /></ToolbarButton>
        <ToolbarButton tooltip="Italic" aria-pressed={has("italic")} onPress={() => toggleMark("italic")}><Italic /></ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton tooltip="Add link" aria-pressed={doc.link} onPress={() => change({ link: !doc.link })}><Link2 /> Link</ToolbarButton>
      </Toolbar>
    </div>
  )
}
`;export{e as default};