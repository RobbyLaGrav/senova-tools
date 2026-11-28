// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bold, Code, Italic, Link2, List, Quote, Strikethrough, Underline } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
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
  { label: "Bold", icon: <Bold />, shortcut: ["⌘", "B"] },
  { label: "Italic", icon: <Italic />, shortcut: ["⌘", "I"] },
  { label: "Underline", icon: <Underline />, shortcut: ["⌘", "U"] },
  { label: "Strikethrough", icon: <Strikethrough />, shortcut: ["⌘", "⇧", "X"] },
  { label: "Inline code", icon: <Code />, shortcut: ["⌘", "E"] },
  { label: "Link", icon: <Link2 />, shortcut: ["⌘", "K"] },
  { label: "Bulleted list", icon: <List /> },
  { label: "Quote", icon: <Quote /> },
]

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-14 pt-10">
      <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 rounded-xl border bg-card p-1 shadow-xs">
        {tools.map((t, i) => (
          <TooltipTrigger key={t.label} defaultOpen={i === 5}>
            <Button variant="ghost" size="icon-sm" aria-label={t.label}>{t.icon}</Button>
            <Tooltip shortcut={t.shortcut}>{t.label}</Tooltip>
          </TooltipTrigger>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(["top", "right", "bottom", "left"] as const).map((p) => (
          <TooltipTrigger key={p}>
            <Button variant="outline" size="sm" className="capitalize">{p}</Button>
            <Tooltip placement={p} variant="popover">Opens on the {p}</Tooltip>
          </TooltipTrigger>
        ))}
        <TooltipTrigger delay={0}>
          <Button variant="soft" size="sm">No delay</Button>
          <Tooltip showArrow={false}>Instant, without an arrow</Tooltip>
        </TooltipTrigger>
      </div>
    </div>
  )
}
