var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { InlineConfirm } from "@/components/ui/inline-confirm"
import { Checkbox } from "@/components/ui/checkbox"
import { FileIcon, formatBytes } from "@/components/ui/file-item"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Archive, RotateCcw, Trash2 } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Inline Confirm",
  description: "A destructive button that turns into an in-place confirm (Delete 3 files? Cancel / Delete) with a countdown ring that reverts on its own, Esc to cancel, and a press-and-hold mode.",
  category: "Feedback",
  tags: ["confirm", "delete", "destructive", "inline", "are you sure", "two-step", "hold to confirm", "undo", "archive", "danger"],
  agent:
    "Use for quick destructive actions in rows and toolbars where a dialog is too heavy: \`<InlineConfirm message=\\"Delete 3 files?\\" confirmLabel=\\"Delete\\" onConfirm={...}>Delete</InlineConfirm>\`. It reverts after \`timeout\` (5 s) with a countdown ring, focuses Cancel, and Esc cancels. \`variant\` destructive or default; \`appearance=\\"ghost\\"\` and \`triggerLabel\` for icon-only row actions; \`holdToConfirm\` for press-and-hold. Pair with an Undo toast. For irreversible actions that need an explanation use AlertDialog; for a confirm anchored to a button with more text use ConfirmPopover.",
} satisfies Meta

interface FileRow {
  id: string
  name: string
  size: number
  edited: string
}

const FILES: FileRow[] = [
  { id: "f1", name: "homepage-hero-v4.png", size: 4.2e6, edited: "Ines · 2 h ago" },
  { id: "f2", name: "launch-film-cutdown-30s.mp4", size: 86e6, edited: "Marcus · yesterday" },
  { id: "f3", name: "press-kit-2026.zip", size: 31e6, edited: "Priya · Mon" },
  { id: "f4", name: "pricing-page-copy.docx", size: 220e3, edited: "Ines · Mon" },
  { id: "f5", name: "brand-guidelines.pdf", size: 12.6e6, edited: "Dana · Oct 28" },
]

export default function Example() {
  const [files, setFiles] = React.useState(FILES)
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(["f2", "f3", "f4"]))
  const [archived, setArchived] = React.useState(false)
  const [bulkOpen, setBulkOpen] = React.useState(false)

  const remove = (ids: string[]) => {
    const before = files
    const gone = files.filter((f) => ids.includes(f.id))
    setFiles((list) => list.filter((f) => !ids.includes(f.id)))
    setSelected((s) => new Set([...s].filter((id) => !ids.includes(id))))
    toast(gone.length === 1 ? \`Deleted \${gone[0].name}\` : \`Deleted \${gone.length} files\`, {
      description: "Moved to Trash for 30 days.",
      action: { label: "Undo", onAction: () => setFiles(before) },
    })
  }

  const toggle = (id: string, on: boolean) => {
    setBulkOpen(false)
    setSelected((s) => {
      const next = new Set(s)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const count = selected.size
  const allSelected = files.length > 0 && count === files.length

  return (
    <div className="flex w-[640px] max-w-full flex-col gap-4">
      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs">
        <header className="flex min-h-14 items-center justify-between gap-3 border-b px-4 py-2.5">
          <Checkbox
            aria-label="Select all files"
            isSelected={allSelected}
            isIndeterminate={count > 0 && !allSelected}
            isDisabled={!files.length}
            onChange={(on) => {
              setBulkOpen(false)
              setSelected(on ? new Set(files.map((f) => f.id)) : new Set())
            }}
          >
            <span className="whitespace-nowrap text-sm font-medium tabular-nums">{count ? <>{count}<span className={bulkOpen ? "hidden @md:inline" : undefined}> selected</span></> : "Launch assets"}</span>
          </Checkbox>
          {count ? (
            <InlineConfirm key={count} size="sm" message={count === 1 ? "Delete 1 file?" : \`Delete \${count} files?\`} confirmLabel="Delete" onOpenChange={setBulkOpen} onConfirm={() => remove([...selected])}>
              <Trash2 /> Delete
            </InlineConfirm>
          ) : (
            <span className="text-xs tabular-nums text-muted-foreground">{files.length} files</span>
          )}
        </header>
        {files.length ? (
          <ul className="flex flex-col divide-y divide-border/70">
            {files.map((f) => (
              <li key={f.id} data-selected={selected.has(f.id) || undefined} className="flex min-h-14 animate-fade-in items-center gap-3 px-4 py-2 transition-colors data-[selected]:bg-primary/[0.035]">
                <Checkbox aria-label={\`Select \${f.name}\`} isSelected={selected.has(f.id)} onChange={(on) => toggle(f.id, on)} />
                <FileIcon name={f.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{f.name}</p>
                  <p className="truncate text-xs tabular-nums text-muted-foreground">{formatBytes(f.size)} · {f.edited}</p>
                </div>
                <InlineConfirm size="sm" appearance="ghost" triggerLabel={\`Delete \${f.name}\`} message="Delete?" onConfirm={() => remove([f.id])}>
                  <Trash2 />
                </InlineConfirm>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <p className="text-sm text-muted-foreground">No files left in Launch assets.</p>
            <Button size="sm" variant="outline" onPress={() => setFiles(FILES)}>
              <RotateCcw /> Restore sample files
            </Button>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 text-card-foreground shadow-xs @md:flex-row @md:items-center @md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">Archive project</p>
            {archived ? <Badge size="sm" variant="secondary"><Archive /> Archived</Badge> : null}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {archived ? "Orbit launch is read-only and hidden from the sidebar." : "Hides Orbit launch for everyone. Restore it any time from Settings."}
          </p>
        </div>
        {archived ? (
          <Button size="sm" variant="outline" onPress={() => { setArchived(false); toast.success("Orbit launch restored") }}>
            <RotateCcw /> Restore
          </Button>
        ) : (
          <InlineConfirm
            variant="default"
            size="sm"
            holdToConfirm
            confirmLabel="Archived"
            onConfirm={() => {
              // Let the "Archived" check show for a moment before the row swaps to its archived state.
              window.setTimeout(() => setArchived(true), 700)
              toast("Archived Orbit launch", { action: { label: "Undo", onAction: () => setArchived(false) } })
            }}
          >
            <Archive /> Hold to archive
          </InlineConfirm>
        )}
      </section>
      <Toaster />
    </div>
  )
}
`;export{e as default};