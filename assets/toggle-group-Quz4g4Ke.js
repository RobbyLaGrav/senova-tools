var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import type { Key } from "react-aria-components"
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Grid2x2, Italic, List, Rows3, Strikethrough, Underline } from "@/components/ui/icons"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Toggle Group",
  description: "Grouped toggle buttons with single or multiple selection, arrow-key navigation and three surface styles.",
  category: "Actions",
  tags: ["toggle", "group", "toolbar", "alignment", "formatting", "view switcher"],
  agent: "Use for formatting toolbars (selectionMode='multiple') or picking one option (selectionMode='single' + disallowEmptySelection). variant: outline, ghost, soft. Items are ToggleGroupItem with an id. For a prominent animated choice use SegmentedControl.",
} satisfies Meta

export default function Example() {
  const [align, setAlign] = useState<Set<Key>>(new Set(["justify"]))
  const [marks, setMarks] = useState<Set<Key>>(new Set(["bold"]))
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ToggleGroup aria-label="Text formatting" selectionMode="multiple" selectedKeys={marks} onSelectionChange={setMarks}>
          <ToggleGroupItem id="bold" size="icon-sm" aria-label="Bold"><Bold /></ToggleGroupItem>
          <ToggleGroupItem id="italic" size="icon-sm" aria-label="Italic"><Italic /></ToggleGroupItem>
          <ToggleGroupItem id="underline" size="icon-sm" aria-label="Underline"><Underline /></ToggleGroupItem>
          <ToggleGroupItem id="strike" size="icon-sm" aria-label="Strikethrough"><Strikethrough /></ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup aria-label="Text alignment" selectionMode="single" disallowEmptySelection selectedKeys={align} onSelectionChange={setAlign}>
          <ToggleGroupItem id="left" size="icon-sm" aria-label="Align left"><AlignLeft /></ToggleGroupItem>
          <ToggleGroupItem id="center" size="icon-sm" aria-label="Align center"><AlignCenter /></ToggleGroupItem>
          <ToggleGroupItem id="right" size="icon-sm" aria-label="Align right"><AlignRight /></ToggleGroupItem>
          <ToggleGroupItem id="justify" size="icon-sm" aria-label="Justify"><AlignJustify /></ToggleGroupItem>
        </ToggleGroup>
      </div>
      <p
        className="max-w-sm text-sm leading-relaxed text-muted-foreground transition-all"
        style={{
          textAlign: ([...align][0] as "left" | "center" | "right" | "justify") ?? "left",
          fontWeight: marks.has("bold") ? 600 : 400,
          fontStyle: marks.has("italic") ? "italic" : "normal",
          textDecoration: [marks.has("underline") && "underline", marks.has("strike") && "line-through"].filter(Boolean).join(" ") || "none",
        }}
      >
        Northwind ships every order within two business days, with free returns for thirty days after delivery.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ToggleGroup variant="soft" aria-label="View" selectionMode="single" disallowEmptySelection defaultSelectedKeys={["board"]}>
          <ToggleGroupItem id="list"><List /> List</ToggleGroupItem>
          <ToggleGroupItem id="board"><Grid2x2 /> Board</ToggleGroupItem>
          <ToggleGroupItem id="timeline"><Rows3 /> Timeline</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup variant="ghost" aria-label="Filter by status" selectionMode="multiple" defaultSelectedKeys={["open", "review"]}>
          <ToggleGroupItem id="open">Open</ToggleGroupItem>
          <ToggleGroupItem id="review">In review</ToggleGroupItem>
          <ToggleGroupItem id="done">Done</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
`;export{e as default};