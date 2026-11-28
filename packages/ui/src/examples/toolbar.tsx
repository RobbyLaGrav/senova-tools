// SPDX-License-Identifier: MIT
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

export default function Example() {
  const [marks, setMarks] = React.useState<Set<Key>>(new Set(["bold"]))
  const [align, setAlign] = React.useState<Set<Key>>(new Set(["left"]))
  const [block, setBlock] = React.useState<Set<Key>>(new Set())
  const has = (k: string) => marks.has(k)
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      <div className="w-full overflow-hidden rounded-xl border bg-card shadow-xs">
        <Toolbar aria-label="Text formatting" variant="ghost" className="w-full border-b bg-muted/30 p-1.5">
          <ToolbarGroup aria-label="History">
            <ToolbarButton tooltip="Undo" shortcut="⌘Z"><Undo2 /></ToolbarButton>
            <ToolbarButton tooltip="Redo" shortcut="⇧⌘Z" isDisabled><Redo2 /></ToolbarButton>
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarToggleGroup aria-label="Block type" selectionMode="single" selectedKeys={block} onSelectionChange={setBlock}>
            <ToolbarToggle id="h1" tooltip="Heading 1"><Heading1 /></ToolbarToggle>
            <ToolbarToggle id="h2" tooltip="Heading 2"><Heading2 /></ToolbarToggle>
            <ToolbarToggle id="quote" tooltip="Quote"><Quote /></ToolbarToggle>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarToggleGroup aria-label="Marks" selectionMode="multiple" selectedKeys={marks} onSelectionChange={setMarks}>
            <ToolbarToggle id="bold" tooltip="Bold" shortcut="⌘B"><Bold /></ToolbarToggle>
            <ToolbarToggle id="italic" tooltip="Italic" shortcut="⌘I"><Italic /></ToolbarToggle>
            <ToolbarToggle id="underline" tooltip="Underline" shortcut="⌘U"><Underline /></ToolbarToggle>
            <ToolbarToggle id="strike" tooltip="Strikethrough"><Strikethrough /></ToolbarToggle>
            <ToolbarToggle id="code" tooltip="Inline code" shortcut="⌘E"><Code /></ToolbarToggle>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarToggleGroup aria-label="Alignment" selectionMode="single" disallowEmptySelection selectedKeys={align} onSelectionChange={setAlign}>
            <ToolbarToggle id="left" tooltip="Align left"><AlignLeft /></ToolbarToggle>
            <ToolbarToggle id="center" tooltip="Align center"><AlignCenter /></ToolbarToggle>
            <ToolbarToggle id="right" tooltip="Align right"><AlignRight /></ToolbarToggle>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarGroup aria-label="Insert">
            <ToolbarButton tooltip="Bulleted list"><List /></ToolbarButton>
            <ToolbarButton tooltip="Numbered list"><ListOrdered /></ToolbarButton>
            <ToolbarButton tooltip="Link" shortcut="⌘K"><Link2 /></ToolbarButton>
            <ToolbarButton tooltip="Image"><ImageIcon /></ToolbarButton>
          </ToolbarGroup>
        </Toolbar>
        <div className="min-h-28 p-5 text-sm leading-relaxed" style={{ textAlign: align.has("center") ? "center" : align.has("right") ? "right" : "left" }}>
          <span className={[has("bold") && "font-semibold", has("italic") && "italic", has("underline") && "underline", has("strike") && "line-through", has("code") && "rounded bg-muted px-1 font-mono text-[13px]"].filter(Boolean).join(" ")}>
            Launch notes for v2.4
          </span>{" "}
          <span className="text-muted-foreground">— The new sidebar ships with icon collapse, nested projects and a mobile sheet. Toggle the marks above to restyle the title.</span>
        </div>
      </div>
      <Toolbar aria-label="Canvas tools" variant="floating">
        <ToolbarButton tooltip="Bold"><Bold /></ToolbarButton>
        <ToolbarButton tooltip="Italic"><Italic /></ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton tooltip="Add link"><Link2 /> Link</ToolbarButton>
      </Toolbar>
    </div>
  )
}
