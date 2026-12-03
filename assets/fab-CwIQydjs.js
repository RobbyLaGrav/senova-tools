var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Camera, FileText, FolderPlus, MessageSquarePlus, Pencil, Upload } from "@/components/ui/icons"
import { Fab } from "@/components/ui/fab"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "FAB",
  description: "Floating action button that expands into an accessible speed dial of labelled actions with staggered motion.",
  category: "Actions",
  tags: ["floating action button", "speed dial", "fab", "mobile", "create"],
  agent: "Use for the single most common create action on mobile-style or canvas screens. Pass actions[] + onAction for a speed dial, or just onPress. label is required (accessible name). Position with className, e.g. 'fixed bottom-6 right-6'. size='extended' shows the label.",
} satisfies Meta

const FILES = ["Q3 board deck.pdf", "Launch checklist", "Brand guidelines", "Customer interviews"]

export default function Example() {
  const [last, setLast] = useState<string | null>(null)
  return (
    <div className="flex flex-wrap items-end justify-center gap-10">
      <div className="relative h-[340px] w-[260px] overflow-hidden rounded-[28px] border bg-card shadow-md">
        <div className="border-b px-5 pb-3 pt-5">
          <p className="text-xs text-muted-foreground">Fieldnote</p>
          <p className="text-lg font-semibold tracking-tight">Recent files</p>
        </div>
        <ul className="divide-y">
          {FILES.map((f) => (
            <li key={f} className="flex items-center gap-3 px-5 py-3 text-sm">
              <FileText className="size-4 text-muted-foreground" /> {f}
            </li>
          ))}
        </ul>
        {last ? <p className="px-5 pt-3 text-xs text-muted-foreground" aria-live="polite">Chose “{last}”</p> : null}
        <Fab
          label="Create"
          className="absolute bottom-5 right-5"
          onAction={(id) => setLast(String(id))}
          actions={[
            { id: "Upload file", label: "Upload file", icon: <Upload /> },
            { id: "New folder", label: "New folder", icon: <FolderPlus /> },
            { id: "Scan document", label: "Scan document", icon: <Camera /> },
          ]}
        />
      </div>
      <div className="flex flex-col items-center gap-5">
        <Fab label="Compose" size="extended" variant="gradient" icon={<Pencil />} onPress={() => setLast("Compose")} />
        <div className="flex items-center gap-4">
          <Fab label="New message" size="sm" variant="secondary" icon={<MessageSquarePlus />} onPress={() => setLast("New message")} />
          <Fab label="Add" size="md" onPress={() => setLast("Add")} />
          <Fab label="Add" size="lg" variant="gradient" onPress={() => setLast("Add (large)")} />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};