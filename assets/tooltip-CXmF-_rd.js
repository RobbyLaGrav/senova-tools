var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bold, Code, Italic, Link2, List, Quote, Strikethrough, Underline } from "@/components/ui/icons"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tooltip",
  description: "Accessible hover and focus label with arrow, delay with warm-up between neighbours, shortcut hints and two styles.",
  category: "Overlays",
  tags: ["hint", "title", "label", "shortcut", "icon button"],
  agent: "Wrap a focusable trigger and <Tooltip> in <TooltipTrigger>. Use for icon-only buttons and shortcut hints, text only. Props: shortcut, placement, showArrow, variant ('inverted' | 'popover'); TooltipTrigger delay/closeDelay. Rich or interactive content: HoverCard or Popover.",
} satisfies Meta

const tools = [
  { id: "bold", label: "Bold", icon: <Bold />, shortcut: ["⌘", "B"] },
  { id: "italic", label: "Italic", icon: <Italic />, shortcut: ["⌘", "I"] },
  { id: "underline", label: "Underline", icon: <Underline />, shortcut: ["⌘", "U"] },
  { id: "strike", label: "Strikethrough", icon: <Strikethrough />, shortcut: ["⌘", "⇧", "X"] },
  { id: "code", label: "Inline code", icon: <Code />, shortcut: ["⌘", "E"] },
  { id: "link", label: "Link", icon: <Link2 />, shortcut: ["⌘", "K"] },
  { id: "list", label: "Bulleted list", icon: <List /> },
  { id: "quote", label: "Quote", icon: <Quote /> },
]

/** Clicking a placement button pins its tooltip open, so you can compare placements without hovering. */
function PlacementDemo({ placement }: { placement: "top" | "right" | "bottom" | "left" }) {
  const [open, setOpen] = React.useState(false)
  return (
    <TooltipTrigger isOpen={open} onOpenChange={setOpen}>
      <Button variant="outline" size="sm" className="capitalize" onPress={() => setOpen(true)}>{placement}</Button>
      <Tooltip placement={placement} variant="popover">Opens on the {placement}</Tooltip>
    </TooltipTrigger>
  )
}

export default function Example() {
  const [marks, setMarks] = React.useState<Set<string>>(() => new Set())
  const [noDelayOpen, setNoDelayOpen] = React.useState(false)
  const toggle = (id: string) => setMarks((m) => { const n = new Set(m); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const on = (id: string) => marks.has(id)
  const text = (
    <span
      className={cn(
        on("bold") && "font-semibold",
        on("italic") && "italic",
        on("underline") && "underline",
        on("strike") && "line-through",
        on("code") && "rounded bg-muted px-1 font-mono text-[13px]",
        on("link") && "text-primary underline underline-offset-4",
      )}
    >
      Ship the pricing page on Thursday
    </span>
  )
  return (
    <div className="flex flex-col items-center gap-14 pt-10">
      <div className="flex flex-col items-center gap-3">
        <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 rounded-xl border bg-card p-1 shadow-xs">
          {tools.map((t, i) => (
            <TooltipTrigger key={t.label} defaultOpen={i === 5}>
              <Button variant={on(t.id) ? "secondary" : "ghost"} size="icon-sm" aria-label={t.label} aria-pressed={on(t.id)} onPress={() => toggle(t.id)}>{t.icon}</Button>
              <Tooltip shortcut={t.shortcut}>{t.label}</Tooltip>
            </TooltipTrigger>
          ))}
        </div>
        <div className="max-w-xs text-sm text-muted-foreground">
          {on("quote") ? (
            <blockquote className="border-l-2 pl-3 italic">{on("list") ? <ul className="list-disc pl-4"><li>{text}</li></ul> : text}</blockquote>
          ) : on("list") ? (
            <ul className="list-disc pl-4"><li>{text}</li></ul>
          ) : (
            <p>{text}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(["top", "right", "bottom", "left"] as const).map((p) => (
          <PlacementDemo key={p} placement={p} />
        ))}
        <TooltipTrigger delay={0} isOpen={noDelayOpen} onOpenChange={setNoDelayOpen}>
          <Button variant="soft" size="sm" onPress={() => setNoDelayOpen(true)}>No delay</Button>
          <Tooltip showArrow={false}>Instant, without an arrow</Tooltip>
        </TooltipTrigger>
      </div>
    </div>
  )
}
`;export{e as default};