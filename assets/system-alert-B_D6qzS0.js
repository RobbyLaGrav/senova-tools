var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Check, ChevronLeft, FileText, Folder, Image, Pencil, Trash2 } from "@/components/ui/icons"
import { SystemAlert } from "@/components/ui/system-alert"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "System Alert",
  description: "A centred phone alert for important decisions: title, message and 1-3 role-tagged actions that stack or sit side by side, an optional text field and \\"Don't ask again\\". Enter runs the preferred action, Esc runs cancel, focus is trapped, and destructive alerts focus Cancel first.",
  category: "Mobile",
  tags: ["mobile", "alert", "alert dialog", "confirm", "destructive", "prompt", "rename", "modal", "phone", "unsaved changes", "don't ask again"],
  agent: "Use for a decision that must be made before continuing: deleting, discarding unsaved work, naming something. Props: \`actions\` (1-3 of { label, role: 'default' | 'cancel' | 'destructive', isPreferred, isDisabled, onAction(state) }; return false or a rejected promise to keep it open), \`input\` ({ label, defaultValue, validate }) for a rename/name prompt, \`dontAskAgain\`, \`layout\` ('auto' stacks 3 actions or long labels), \`isOpen\`/\`onOpenChange\`, \`contained\` inside a DeviceFrame. For a reversible action prefer doing it with an Undo toast; for a list of choices use an action sheet; for desktop use Dialog.",
} satisfies Meta

const PHOTOS = [
  { id: "p1", name: "Emerald Bay at dawn", tone: "from-chart-2/70 to-info/50" },
  { id: "p2", name: "Trailhead sign", tone: "from-chart-4/70 to-warning/50" },
  { id: "p3", name: "Kayaks on the shore", tone: "from-info/70 to-chart-1/40" },
  { id: "p4", name: "Pine ridge", tone: "from-success/70 to-chart-2/40" },
  { id: "p5", name: "Campfire", tone: "from-warning/80 to-destructive/40" },
  { id: "p6", name: "Fog over the lake", tone: "from-muted-foreground/40 to-info/30" },
  { id: "p7", name: "Sunset from Cave Rock", tone: "from-chart-5/70 to-warning/50" },
  { id: "p8", name: "Granite boulders", tone: "from-chart-3/60 to-muted-foreground/30" },
  { id: "p9", name: "Starry sky", tone: "from-primary/70 to-chart-1/50" },
  { id: "p10", name: "Sand Harbor", tone: "from-info/60 to-success/40" },
  { id: "p11", name: "Picnic table", tone: "from-warning/60 to-chart-3/40" },
  { id: "p12", name: "Morning coffee", tone: "from-chart-4/60 to-chart-5/40" },
]

const NOTE = "Pack list for Saturday:\\n- Headlamps (check batteries)\\n- Bear canister\\n- Two litres of water each"

type AlertKind = null | "delete" | "rename" | "leave"
type Tab = "photos" | "notes"

export default function Example() {
  const [tab, setTab] = React.useState<Tab>("photos")
  const [alert, setAlert] = React.useState<AlertKind>(null)
  const [photos, setPhotos] = React.useState(PHOTOS)
  const [selected, setSelected] = React.useState<Set<string>>(new Set(["p2", "p6", "p8"]))
  const [trash, setTrash] = React.useState<typeof PHOTOS>([])
  const [askBeforeDelete, setAskBeforeDelete] = React.useState(true)
  const [album, setAlbum] = React.useState("Lake Tahoe trip")
  const [note, setNote] = React.useState({ saved: NOTE, draft: NOTE, editing: true, savedAt: null as string | null })
  const [log, setLog] = React.useState<string[]>([])

  const say = (s: string) => setLog((l) => [s, ...l].slice(0, 4))
  const dirty = note.draft !== note.saved
  const count = selected.size

  const doDelete = () => {
    const gone = photos.filter((p) => selected.has(p.id))
    setTrash(gone)
    setPhotos((ps) => ps.filter((p) => !selected.has(p.id)))
    setSelected(new Set())
    say(\`Deleted \${gone.length} \${gone.length === 1 ? "photo" : "photos"}\`)
  }
  const askDelete = () => {
    if (!count) return
    if (askBeforeDelete) setAlert("delete")
    else doDelete()
  }
  const leaveEditor = () => {
    if (dirty) setAlert("leave")
    else setNote((n) => ({ ...n, editing: false }))
  }

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const noteTitle = (note.saved.split("\\n")[0] || "Untitled").replace(/:$/, "")

  return (
    <div className="flex w-full flex-col items-center gap-8 @3xl:flex-row @3xl:items-center @3xl:justify-center @3xl:gap-12">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative flex size-full flex-col bg-background pt-[13%]">
            {tab === "photos" ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex items-end justify-between gap-2 px-4 pb-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Album · {photos.length} photos</p>
                    <h2 className="truncate text-[20px] font-semibold tracking-tight">{album}</h2>
                  </div>
                  <AriaButton
                    onPress={() => setAlert("rename")}
                    aria-label="Rename album"
                    className="mb-0.5 flex size-8 shrink-0 cursor-default items-center justify-center rounded-full bg-muted text-foreground outline-none data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
                  >
                    <Pencil aria-hidden />
                  </AriaButton>
                </div>
                <ul aria-label="Photos" className="grid grid-cols-3 gap-0.5 overflow-y-auto px-0.5">
                  {photos.map((p) => {
                    const on = selected.has(p.id)
                    return (
                      <li key={p.id}>
                        <AriaButton
                          onPress={() => toggle(p.id)}
                          aria-pressed={on}
                          aria-label={p.name}
                          className={cn(
                            "relative block aspect-square w-full cursor-default overflow-hidden bg-gradient-to-br outline-none transition-transform duration-200 ease-out-expo data-[focus-visible]:z-10 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                            p.tone,
                            on && "scale-[0.9] rounded-lg",
                          )}
                        >
                          <Image aria-hidden className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-white/70" />
                          <span
                            aria-hidden
                            className={cn(
                              "absolute bottom-1.5 right-1.5 flex size-5 items-center justify-center rounded-full border-2 border-white/90 shadow-sm [&_svg]:size-3",
                              on ? "bg-primary text-primary-foreground" : "bg-black/15",
                            )}
                          >
                            {on ? <Check strokeWidth={3} /> : null}
                          </span>
                        </AriaButton>
                      </li>
                    )
                  })}
                </ul>
                {!photos.length ? <p className="px-6 py-10 text-center text-[13px] text-muted-foreground">No photos left in this album.</p> : null}
                <div className="mt-auto flex items-center justify-between gap-2 border-t px-3 py-2">
                  {trash.length ? (
                    <AriaButton
                      onPress={() => {
                        setPhotos((ps) => PHOTOS.filter((p) => ps.includes(p) || trash.includes(p)))
                        say(\`Restored \${trash.length} from Recently Deleted\`)
                        setTrash([])
                      }}
                      className="cursor-default rounded-md text-[13px] font-medium text-primary outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      Undo delete
                    </AriaButton>
                  ) : (
                    <span className="text-[13px] text-muted-foreground">{count ? \`\${count} selected\` : "Tap photos to select"}</span>
                  )}
                  <AriaButton
                    onPress={askDelete}
                    isDisabled={!count}
                    aria-label={count ? \`Delete \${count} \${count === 1 ? "photo" : "photos"}\` : "Delete"}
                    className="flex h-8 cursor-default items-center gap-1.5 rounded-full bg-destructive/10 px-3 text-[13px] font-semibold text-destructive outline-none data-[disabled]:opacity-40 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
                  >
                    <Trash2 aria-hidden /> Delete
                  </AriaButton>
                </div>
              </div>
            ) : note.editing ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex items-center justify-between px-2 pb-1">
                  <AriaButton
                    onPress={leaveEditor}
                    className="flex h-8 cursor-default items-center gap-0.5 rounded-md pr-2 text-[15px] text-primary outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-5"
                  >
                    <ChevronLeft aria-hidden /> Notes
                  </AriaButton>
                  <span className={cn("pr-2 text-[12px]", dirty ? "font-medium text-warning" : "text-muted-foreground")}>{dirty ? "Edited" : "Saved"}</span>
                </div>
                <label className="sr-only" htmlFor="sa-note">Note</label>
                <textarea
                  id="sa-note"
                  value={note.draft}
                  onChange={(e) => setNote((n) => ({ ...n, draft: e.target.value }))}
                  className="min-h-0 flex-1 resize-none bg-transparent px-4 py-2 text-[14px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col px-4">
                <h2 className="pb-2 text-[20px] font-semibold tracking-tight">Notes</h2>
                <AriaButton
                  onPress={() => setNote((n) => ({ ...n, editing: true }))}
                  className="flex cursor-default items-start gap-3 rounded-xl bg-muted/60 p-3 text-left outline-none data-[pressed]:scale-[0.98] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                >
                  <FileText aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold">{noteTitle}</span>
                    <span className="block truncate text-[12px] text-muted-foreground">{note.savedAt ? \`Saved \${note.savedAt}\` : "Yesterday"} · {note.saved.split("\\n").length - 1} items</span>
                  </span>
                </AriaButton>
              </div>
            )}

            <nav aria-label="Apps" className="grid grid-cols-2 border-t bg-background/95 pb-5 pt-1.5">
              {(
                [
                  ["photos", "Photos", Folder],
                  ["notes", "Notes", FileText],
                ] as const
              ).map(([id, label, Icon]) => (
                <AriaButton
                  key={id}
                  onPress={() => {
                    // Tapping the tab you're on goes back to its top level.
                    if (tab !== id) setTab(id)
                    else if (id === "photos") setSelected(new Set())
                    else if (note.editing) leaveEditor()
                  }}
                  aria-current={tab === id ? "page" : undefined}
                  className={cn(
                    "flex cursor-default flex-col items-center gap-0.5 rounded-md text-[10px] font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-5",
                    tab === id ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon aria-hidden />
                  {label}
                </AriaButton>
              ))}
            </nav>

            <SystemAlert
              contained
              isOpen={alert === "delete"}
              onOpenChange={(o) => !o && setAlert(null)}
              icon={<Trash2 />}
              title={\`Delete \${count} \${count === 1 ? "photo" : "photos"}?\`}
              message="They move to Recently Deleted and are removed for good after 30 days."
              dontAskAgain
              actions={[
                { label: "Cancel", role: "cancel" },
                {
                  label: "Delete",
                  role: "destructive",
                  onAction: ({ dontAskAgain }) => {
                    doDelete()
                    if (dontAskAgain) setAskBeforeDelete(false)
                  },
                },
              ]}
            />

            <SystemAlert
              contained
              isOpen={alert === "rename"}
              onOpenChange={(o) => !o && setAlert(null)}
              icon={<Folder />}
              title="Rename album"
              message="Shared albums show the new name to everyone."
              input={{
                label: "Album name",
                defaultValue: album,
                maxLength: 40,
                validate: (v) => (v.trim().length > 32 ? "Keep it under 32 characters" : v.trim().toLowerCase() === "recently deleted" ? "That name is reserved" : null),
              }}
              actions={[
                { label: "Cancel", role: "cancel" },
                {
                  label: "Rename",
                  isPreferred: true,
                  isDisabled: ({ value }) => value.trim() === album,
                  onAction: ({ value }) => {
                    setAlbum(value.trim())
                    say(\`Renamed album to "\${value.trim()}"\`)
                  },
                },
              ]}
            />

            <SystemAlert
              contained
              isOpen={alert === "leave"}
              onOpenChange={(o) => !o && setAlert(null)}
              title="Save changes before leaving?"
              message="Your edits to this note haven't been saved yet."
              actions={[
                {
                  label: "Save",
                  isPreferred: true,
                  onAction: () =>
                    new Promise<void>((resolve) =>
                      setTimeout(() => {
                        setNote((n) => ({ saved: n.draft, draft: n.draft, editing: false, savedAt: "just now" }))
                        say("Saved the note and went back")
                        resolve()
                      }, 650),
                    ),
                },
                {
                  label: "Don't save",
                  role: "destructive",
                  onAction: () => {
                    setNote((n) => ({ ...n, draft: n.saved, editing: false }))
                    say("Discarded the edits")
                  },
                },
                { label: "Keep editing", role: "cancel" },
              ]}
            />
          </div>
        </DeviceFrame>
      </div>

      <aside aria-label="Try the alerts" className="flex w-full max-w-[300px] flex-col gap-4 @3xl:w-64">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Open an alert</span>
          <Button
            size="sm"
            variant="outline"
            className="justify-start"
            onPress={() => {
              setTab("photos")
              if (!count) setSelected(new Set(photos.slice(0, 3).map((p) => p.id)))
              setAlert("delete")
            }}
            isDisabled={!photos.length}
          >
            <Trash2 /> Delete selected photos
          </Button>
          <Button size="sm" variant="outline" className="justify-start" onPress={() => { setTab("photos"); setAlert("rename") }}>
            <Pencil /> Rename with a text field
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="justify-start"
            onPress={() => {
              setTab("notes")
              setNote((n) => ({ ...n, editing: true, draft: n.draft === n.saved ? \`\${n.saved}\\n- Sunscreen\` : n.draft }))
              setAlert("leave")
            }}
          >
            <FileText /> Leave with unsaved edits
          </Button>
        </div>
        <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
          <li><Kbd size="sm">Enter</Kbd> runs the preferred action, <Kbd size="sm">Esc</Kbd> runs cancel.</li>
          <li>Delete starts on <span className="font-medium text-foreground">Cancel</span>, so a stray Enter is safe.</li>
          <li>Three actions or long labels stack; two short ones sit side by side.</li>
        </ul>
        {!askBeforeDelete ? (
          <p className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-[12px]">
            <span>Deleting without asking</span>
            <Button size="xs" variant="ghost" className="text-primary" onPress={() => setAskBeforeDelete(true)}>Ask again</Button>
          </p>
        ) : null}
        {log.length ? (
          <ol aria-label="What happened" aria-live="polite" className="flex flex-col gap-1 border-l-2 pl-3 text-[12px] text-muted-foreground">
            {log.map((l, i) => (
              <li key={\`\${l}-\${i}\`} className={cn(i === 0 && "font-medium text-foreground")}>{l}</li>
            ))}
          </ol>
        ) : null}
      </aside>
    </div>
  )
}
`;export{e as default};