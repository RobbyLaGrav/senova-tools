var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Spot, spots, type SpotName, type SpotTone } from "@/components/ui/spot"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Spot",
  description: "Senova Spots: 40 original animated spot illustrations for empty states, onboarding, success and error pages, drawn in the Senova Icons style and themed by token.",
  category: "Media",
  tags: ["illustration", "empty state", "spot", "onboarding", "404", "success", "artwork", "animated"],
  agent: "Use inside EmptyState (icon slot), Result pages, onboarding steps and confirmation dialogs; one spot per view, 96-160px. \`name\` picks the art (SpotName), \`tone\` sets the accent by context: primary by default, muted for quiet empty lists, success for confirmations, destructive for errors and access denied, warning for maintenance, info for tips. \`animate\` loops gentle motion (off under reduced motion). Decorative by default; pass \`label\` only if it adds meaning. Import a named export (SpotEmptyInbox) to tree-shake.",
} satisfies Meta

const FEATURED: SpotName[] = [
  "empty-inbox", "no-results", "no-data", "empty-folder", "no-notifications", "no-tasks", "no-files-upload", "no-connection",
  "error-404", "access-denied", "success", "email-sent", "onboarding-team", "ai-thinking", "rocket-launch", "clean-home",
]

const TONES: SpotTone[] = ["primary", "muted", "success", "warning", "destructive", "info"]

export default function Example() {
  const [tone, setTone] = useState<SpotTone>("primary")
  const [all, setAll] = useState(false)
  const names = all ? (Object.keys(spots) as SpotName[]) : FEATURED
  return (
    <div className="flex w-[880px] max-w-full flex-col gap-6">
      <div className="grid items-center gap-6 rounded-2xl border bg-card p-6 @xl:grid-cols-[auto_1fr]">
        <Spot name="no-tasks" size={150} tone={tone} className="mx-auto" />
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">You're all caught up</h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Nothing is assigned to you this week. New tasks from Halcyon projects will land here as soon as they're created.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onPress={() => toast.success("Task created", { description: "“Untitled task” is assigned to you." })}>Create a task</Button>
            <Button size="sm" variant="outline" onPress={() => toast.info("Showing completed tasks", { description: "You finished 14 tasks this week." })}>View completed</Button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="-mx-1 max-w-full overflow-x-auto px-1 py-1 [scrollbar-width:none] @max-xl:[mask-image:linear-gradient(to_right,black_80%,transparent)]">
        <SegmentedControl aria-label="Tone" size="sm" value={tone} onChange={(v) => setTone(v as SpotTone)}>
          {TONES.map((t) => (
            <SegmentedControlItem key={t} value={t}>
              <span className="capitalize">{t}</span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        </div>
        <Button size="sm" variant="ghost" onPress={() => setAll((a) => !a)}>
          {all ? "Show featured" : \`Show all \${Object.keys(spots).length}\`}
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-2.5 @xl:grid-cols-8">
        {names.map((n, i) => (
          <figure key={n} className={(!all && i >= 8 ? "hidden @xl:flex" : "flex") + " flex-col items-center gap-1.5 rounded-xl border bg-card px-0.5 pb-2.5 pt-3"}>
            <Spot name={n} size={88} tone={tone} />
            <figcaption className="max-w-full truncate font-mono text-[9.5px] tracking-tight text-muted-foreground">{n}</figcaption>
          </figure>
        ))}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};