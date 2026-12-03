var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Separator } from "@/components/ui/separator"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Separator",
  description: "Horizontal or vertical divider, optionally with a centred label.",
  category: "Layout",
  tags: ["divider", "hr", "rule"],
  agent: "Use between groups of content. label='or' for auth forms. Prefer spacing over separators when possible.",
} satisfies Meta

export default function Example() {
  return (
    <div className="w-80">
      <div className="text-sm font-medium">Senova UI</div>
      <p className="text-sm text-muted-foreground">Accessible components for people and agents.</p>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4 text-sm"><span>Docs</span><Separator orientation="vertical" /><span>Blocks</span><Separator orientation="vertical" /><span>Themes</span></div>
      <Separator label="or" className="my-6" />
    </div>
  )
}
`;export{e as default};