var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Archive, Fingerprint, Trash2, UserX } from "@/components/ui/icons"
import { HoldButton } from "@/components/ui/hold-button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Hold Button",
  description: "Press and hold to confirm a destructive action, with a sweeping fill, colour-flip label and early-release rewind.",
  category: "Actions",
  tags: ["hold to confirm", "long press", "destructive", "delete", "confirm"],
  agent: "Use to guard destructive actions without a dialog (delete project, remove member). Props: onConfirm, duration (ms, default 1500), confirmedLabel, resetAfter, variant destructive/default/outline. Works with keyboard: hold Space or Enter. For irreversible high-stakes actions prefer a confirm Dialog with typed confirmation.",
} satisfies Meta

export default function Example() {
  const [log, setLog] = useState<string[]>([])
  const add = (s: string) => setLog((l) => [s, ...l].slice(0, 3))
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-full max-w-sm rounded-xl border bg-card p-5 shadow-xs">
        <p className="font-semibold tracking-tight">Delete “Orbit marketing site”</p>
        <p className="mt-1 text-sm text-muted-foreground">Removes 14 deployments, 3 domains and all preview URLs.</p>
        <HoldButton className="mt-4 w-full" onConfirm={() => add("Project deleted")} confirmedLabel="Project deleted">
          <Trash2 /> Hold to delete project
        </HoldButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <HoldButton size="sm" variant="outline" duration={1000} onConfirm={() => add("Archived 28 threads")} confirmedLabel="Archived">
          <Archive /> Hold to archive
        </HoldButton>
        <HoldButton size="sm" duration={2000} onConfirm={() => add("Removed Dana Whitfield")} confirmedLabel="Removed">
          <UserX /> Remove member
        </HoldButton>
        <HoldButton size="lg" variant="default" onConfirm={() => add("Payment approved")} confirmedLabel="Approved">
          <Fingerprint /> Hold to approve $2,480
        </HoldButton>
      </div>
      <p className="h-4 text-xs text-muted-foreground">{log[0] ? \`Last: \${log[0]}\` : "Tip: release early to cancel."}</p>
    </div>
  )
}
`;export{e as default};