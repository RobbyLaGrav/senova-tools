var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { AutosaveIndicator, useAutosave, formatSavedAgo } from "@/components/ui/autosave-indicator"
import { Input, TextArea } from "@/components/ui/text-field"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StickyNote, Zap } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Autosave Indicator",
  description: "A quiet live save status (Saving…, Saved 2 min ago, Offline with changes waiting, Couldn't save with Retry) plus a useAutosave hook that debounces, retries and waits for the connection.",
  category: "Forms",
  tags: ["autosave", "save status", "saving", "offline", "retry", "debounce", "draft", "editor", "sync"],
  agent:
    "Use in editors and settings forms that save without a Save button. Call \`const a = useAutosave(value, save, { delay, retries, offline })\` and render \`<AutosaveIndicator status={a.status} lastSavedAt={a.lastSavedAt} onRetry={a.retry} isDirty={a.isDirty} />\` near the title. \`save\` returns a promise; failures retry with backoff before showing Couldn't save. \`appearance=\\"pill\\"\` for toolbars. For forms with an explicit Save button use a toast instead.",
} satisfies Meta

interface Note {
  title: string
  body: string
}

interface Version {
  at: number
  words: number
}

const STATES = [
  { status: "saving" },
  { status: "saved" },
  { status: "offline" },
  { status: "error" },
] as const

const words = (s: string) => s.trim().split(/\\s+/).filter(Boolean).length

export default function Example() {
  const [note, setNote] = React.useState<Note>({
    title: "Q3 kickoff with Halcyon",
    body: "Agenda: recap of the pilot (41% faster ticket triage), rollout plan for the support team in October, and the open question on SSO.\\n\\nOwners: Ines for the rollout doc, Marcus for pricing.",
  })
  const [offline, setOffline] = React.useState(false)
  const failures = React.useRef(0)
  const [versions, setVersions] = React.useState<Version[]>([{ at: Date.now() - 4 * 60000, words: 30 }])

  // A fake server: 700 ms round trip, and fails while \`failures\` is above zero.
  const save = React.useCallback(async (n: Note) => {
    await new Promise((r) => setTimeout(r, 700))
    if (failures.current > 0) {
      failures.current -= 1
      throw new Error("503 Service Unavailable")
    }
    setVersions((v) => [{ at: Date.now(), words: words(n.title) + words(n.body) }, ...v].slice(0, 4))
  }, [])

  const autosave = useAutosave(note, save, { delay: 900, retries: 1, retryDelay: 800, offline, isEqual: (a, b) => a.title === b.title && a.body === b.body })
  const lastSavedAt = autosave.lastSavedAt ?? versions[versions.length - 1].at

  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 items-start gap-5 @3xl:grid-cols-[minmax(0,1fr)_15rem]">
      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-xs">
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <StickyNote className="size-4 shrink-0" />
            <span className="truncate">Notes / Halcyon</span>
          </div>
          <AutosaveIndicator
            status={autosave.status === "idle" ? "saved" : autosave.status}
            lastSavedAt={lastSavedAt}
            isDirty={autosave.isDirty}
            onRetry={autosave.retry}
          />
        </header>
        <div className="flex flex-col gap-2 px-4 py-4">
          <Input
            aria-label="Note title"
            value={note.title}
            onChange={(e) => setNote((n) => ({ ...n, title: e.target.value }))}
            className="h-auto border-0 bg-transparent px-0 text-lg font-semibold tracking-tight shadow-none data-[focused]:ring-0"
          />
          <TextArea
            aria-label="Note"
            value={note.body}
            onChange={(e) => setNote((n) => ({ ...n, body: e.target.value }))}
            rows={6}
            className="min-h-36 resize-none border-0 bg-transparent px-0 leading-relaxed shadow-none data-[focused]:ring-0"
          />
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-4 py-2.5">
          <Switch size="sm" isSelected={offline} onChange={setOffline}>Simulate offline</Switch>
          <Button
            size="xs"
            variant="outline"
            onPress={() => {
              failures.current = 2
              autosave.saveNow()
            }}
          >
            <Zap /> Simulate a failed save
          </Button>
        </footer>
      </section>

      <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-muted/30 p-4">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Server versions</p>
          <ol className="flex flex-col gap-1.5">
            {versions.map((v, i) => (
              <li key={v.at} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-muted-foreground">{i === 0 ? "Latest" : \`Version \${versions.length - i}\`} · {v.words} words</span>
                <SavedAgo at={v.at} />
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-2 border-t pt-3">
          <p className="text-sm font-medium">Every state</p>
          <div className="flex flex-col items-start gap-1.5">
            {STATES.map((s) =>
              s.status === "error" ? (
                <DemoErrorPill key={s.status} />
              ) : (
                <AutosaveIndicator key={s.status} appearance="pill" status={s.status} lastSavedAt={Date.now() - 2 * 60000} />
              ),
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}

// The error sample retries for real: Saving…, then Saved, then back to the error state for the next visitor.
function DemoErrorPill() {
  const [status, setStatus] = React.useState<"error" | "saving" | "saved">("error")
  const [at, setAt] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (status === "error") return
    const t = setTimeout(() => {
      if (status === "saving") {
        setAt(Date.now())
        setStatus("saved")
      } else setStatus("error")
    }, status === "saving" ? 900 : 2500)
    return () => clearTimeout(t)
  }, [status])
  return <AutosaveIndicator appearance="pill" status={status} lastSavedAt={at} onRetry={() => setStatus("saving")} />
}

function SavedAgo({ at }: { at: number }) {
  const [, tick] = React.useReducer((x: number) => x + 1, 0)
  React.useEffect(() => {
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [])
  return <Badge size="sm" variant="outline" className="tabular-nums">{formatSavedAgo(at)}</Badge>
}
`;export{e as default};