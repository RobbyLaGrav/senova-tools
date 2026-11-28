// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Plus, Sparkles, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Button",
  description: "Accessible action button with nine variants, six sizes and a built-in pending state.",
  category: "Actions",
  tags: ["action", "cta", "submit", "press"],
  agent: "Use for actions (onPress). For navigation use LinkButton. One 'default' or 'gradient' button per view for the primary action; 'outline'/'ghost' for secondary. isPending for async work.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="soft">Soft</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="gradient"><Sparkles /> Generate</Button>
        <Button variant="destructive"><Trash2 /> Delete</Button>
        <Button isPending>Saving</Button>
        <Button variant="outline" size="icon" aria-label="Add"><Plus /></Button>
        <Button size="lg">Continue <ArrowRight /></Button>
      </div>
    </div>
  )
}
