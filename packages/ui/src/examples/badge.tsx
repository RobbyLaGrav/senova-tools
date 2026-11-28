// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Check, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Badge",
  description: "Compact label for status, counts and categories, with semantic colours and an optional dot.",
  category: "Data Display",
  tags: ["tag", "label", "status", "pill", "chip"],
  agent: "Use semantic variants for status (success/warning/destructive/info) and 'dot' for live states. Not interactive: for removable tags use TagGroup.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex max-w-md flex-wrap items-center justify-center gap-2">
      <Badge variant="default">New</Badge><Badge>Secondary</Badge><Badge variant="outline">Outline</Badge><Badge variant="soft">Soft</Badge>
      <Badge variant="success" dot>Active</Badge><Badge variant="warning" dot>Pending</Badge><Badge variant="destructive" dot>Overdue</Badge><Badge variant="info"><Check /> Verified</Badge>
      <Badge variant="gradient"><Zap /> Pro</Badge><Badge size="sm" variant="outline">v2.4</Badge><Badge size="lg" variant="soft">Large</Badge>
    </div>
  )
}
