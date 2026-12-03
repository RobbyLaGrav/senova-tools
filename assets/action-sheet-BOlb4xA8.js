var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BellOff, Flag, Link2, MoreHorizontal, Share, Trash2 } from "@/components/ui/icons"
import { ActionSheet, ActionSheetTrigger } from "@/components/ui/action-sheet"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Action Sheet",
  description: "Mobile-style action sheet that rises from the bottom with grouped actions, a destructive option and a separate Cancel.",
  category: "Overlays",
  tags: ["ios", "mobile", "bottom menu", "share sheet", "actions"],
  agent: "Use on touch layouts for a short list of actions about one item. Wrap a Button and <ActionSheet title actions onAction/> in ActionSheetTrigger. actions: { id, label, icon, variant: 'destructive' }. On desktop prefer Menu.",
} satisfies Meta

export default function Example() {
  const [last, setLast] = React.useState<string | null>(null)
  return (
    <div className="flex w-80 flex-col gap-3">
      <div className="rounded-2xl border bg-card p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <Avatar name="Aiko Tanaka" size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Aiko Tanaka</p>
            <p className="text-xs text-muted-foreground">Posted in #research · 3h</p>
          </div>
          <ActionSheetTrigger>
            <Button size="icon-sm" variant="ghost" aria-label="Post actions"><MoreHorizontal /></Button>
            <ActionSheet
              title="Post by Aiko Tanaka"
              onAction={(id) => setLast(String(id))}
              actions={[
                { id: "Share", label: "Share…", icon: <Share /> },
                { id: "Copy link", label: "Copy link", icon: <Link2 /> },
                { id: "Mute", label: "Mute thread", icon: <BellOff /> },
                { id: "Report", label: "Report", icon: <Flag /> },
                { id: "Delete", label: "Delete post", icon: <Trash2 />, variant: "destructive" },
              ]}
            />
          </ActionSheetTrigger>
        </div>
        <p className="mt-3 text-sm leading-relaxed">Interview synthesis is up: 14 calls, three clear themes. Onboarding friction is the big one.</p>
      </div>
      <p className="h-5 text-center text-sm text-muted-foreground" aria-live="polite">{last ? \`Chose “\${last}”\` : "Tap ••• to open the sheet."}</p>
    </div>
  )
}
`;export{e as default};