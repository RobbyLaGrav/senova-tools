var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { OfflineBanner, useOnlineStatus } from "@/components/ui/offline-banner"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/text-field"
import { Button } from "@/components/ui/button"
import { AvatarGroup } from "@/components/ui/avatar"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Clock, ListChecks, LoaderCircle, Plus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Offline Banner",
  description: "A calm connection banner that says you're offline with how many changes are queued, then shows the sync with progress when you're back and hides itself, plus a useOnlineStatus hook.",
  category: "Feedback",
  tags: ["offline", "online", "connection", "network", "sync", "queue", "local-first", "banner", "status", "reconnect"],
  agent:
    "Use in apps that keep working without a connection and queue changes locally. \`const { isOnline } = useOnlineStatus({ override })\` follows the browser's online/offline events (override for demos or your own heartbeat). Render \`<OfflineBanner isOnline={isOnline} pendingCount={queue.length} />\`: offline it shows the queued count; when back online it shows 'Back online · syncing N changes…' with progress worked out from pendingCount falling, then 'All changes synced' and hides after \`dismissAfter\`. \`placement=\\"top\\"\` for the top of a page or app frame, \`inline\` inside content. For a save status next to a title use AutosaveIndicator instead.",
} satisfies Meta

interface Todo {
  id: number
  text: string
  done: boolean
}

interface Change {
  id: number
  todoId: number
}

const TEAM = [{ name: "Ines Moreau" }, { name: "Marcus Hale" }, { name: "Priya Shah" }]

const START: Todo[] = [
  { id: 1, text: "Final QA pass on the iOS build", done: true },
  { id: 2, text: "Send release notes to the support team", done: false },
  { id: 3, text: "Update pricing page for the Team plan", done: true },
  { id: 4, text: "Schedule the launch email for Tuesday 9:00", done: false },
]

export default function Example() {
  const [simulateOffline, setSimulateOffline] = React.useState(true)
  const { isOnline } = useOnlineStatus({ override: simulateOffline ? false : undefined })
  const [placement, setPlacement] = React.useState<"top" | "inline">("top")
  const [todos, setTodos] = React.useState(START)
  // Two edits were made before the connection dropped and are still waiting.
  const [queue, setQueue] = React.useState<Change[]>([
    { id: 1, todoId: 1 },
    { id: 2, todoId: 3 },
  ])
  const [draft, setDraft] = React.useState("")
  const nextId = React.useRef(10)

  // A fake sync: one queued change reaches the server every 650 ms while online.
  React.useEffect(() => {
    if (!isOnline || queue.length === 0) return
    const id = setTimeout(() => setQueue((q) => q.slice(1)), 650)
    return () => clearTimeout(id)
  }, [isOnline, queue])

  const record = (todoId: number) => {
    if (isOnline) return
    setQueue((q) => [...q, { id: nextId.current++, todoId }])
  }

  const toggle = (id: number, done: boolean) => {
    setTodos((t) => t.map((x) => (x.id === id ? { ...x, done } : x)))
    record(id)
  }

  const add = () => {
    const text = draft.trim()
    if (!text) return
    const id = nextId.current++
    setTodos((t) => [...t, { id, text, done: false }])
    setDraft("")
    record(id)
  }

  const syncingId = isOnline ? queue[0]?.todoId : undefined
  const banner = <OfflineBanner isOnline={isOnline} pendingCount={queue.length} placement={placement} />
  const doneCount = todos.filter((t) => t.done).length

  return (
    <div className="flex w-[640px] max-w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Switch size="sm" isSelected={simulateOffline} onChange={setSimulateOffline}>Simulate offline</Switch>
        <SegmentedControl aria-label="Banner placement" size="sm" value={placement} onChange={(v) => setPlacement(v as "top" | "inline")}>
          <SegmentedControlItem value="top">Top of page</SegmentedControlItem>
          <SegmentedControlItem value="inline">Inline</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs">
        {placement === "top" ? banner : null}
        <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
              <ListChecks />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-semibold tracking-tight">Orbit 2.4 launch</h3>
              <p className="text-xs tabular-nums text-muted-foreground">{doneCount} of {todos.length} done</p>
            </div>
          </div>
          <AvatarGroup people={TEAM} size="sm" />
        </header>

        <div className="flex flex-col gap-3 px-4 pb-4 sm:px-5">
          {placement === "inline" ? <div className="pt-1">{banner}</div> : null}
          <ul className="flex flex-col">
            {todos.map((t) => {
              const queued = queue.some((c) => c.todoId === t.id)
              const syncing = syncingId === t.id
              return (
                <li key={t.id} className="flex min-h-11 items-center gap-3 border-b border-border/60 py-1.5 last:border-b-0">
                  <Checkbox isSelected={t.done} onChange={(v) => toggle(t.id, v)} className="min-w-0 flex-1">
                    <span className={cn("transition-colors", t.done && "text-muted-foreground line-through decoration-muted-foreground/60")}>{t.text}</span>
                  </Checkbox>
                  {queued ? (
                    <span
                      className={cn(
                        "inline-flex shrink-0 animate-fade-in items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium [&_svg]:size-3",
                        syncing ? "bg-info/10 text-info" : "bg-warning/15 text-warning-foreground dark:text-warning",
                      )}
                    >
                      {syncing ? <LoaderCircle className="animate-spin" /> : <Clock />}
                      {syncing ? "Syncing" : "Queued"}
                    </span>
                  ) : null}
                </li>
              )
            })}
          </ul>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              add()
            }}
          >
            <Input aria-label="New task" placeholder="Add a task…" value={draft} onChange={(e) => setDraft(e.target.value)} className="min-w-0 flex-1" />
            <Button type="submit" variant="outline" isDisabled={!draft.trim()}>
              <Plus /> Add
            </Button>
          </form>
        </div>
      </section>
      <p className="px-1 text-xs text-muted-foreground">
        {isOnline ? "Online: changes go straight to the server." : "Offline: tick a task or add one and it's queued on this device. Switch back on to sync."}
      </p>
    </div>
  )
}
`;export{e as default};