var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, Zap } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Badge",
  description: "Compact label for status, counts and categories, with semantic colours and an optional dot.",
  category: "Data Display",
  tags: ["tag", "label", "status", "pill", "chip"],
  agent: "Use semantic variants for status (success/warning/destructive/info) and 'dot' for live states. Not interactive: for removable tags use TagGroup.",
} satisfies Meta

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 @md:grid-cols-[5.5rem_1fr] @md:items-center">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

export default function Example() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
      <Row label="Variants">
        <Badge variant="default">New</Badge>
        <Badge>Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="soft">Soft</Badge>
        <Badge variant="gradient"><Zap /> Pro</Badge>
      </Row>
      <Row label="Status">
        <Badge variant="success" dot>Active</Badge>
        <Badge variant="warning" dot>Pending</Badge>
        <Badge variant="destructive" dot>Overdue</Badge>
        <Badge variant="info"><Check /> Verified</Badge>
      </Row>
      <Row label="Sizes">
        <Badge size="sm" variant="outline">v2.4</Badge>
        <Badge variant="soft">Beta</Badge>
        <Badge size="lg" variant="soft">Early access</Badge>
      </Row>
    </div>
  )
}
`;export{e as default};