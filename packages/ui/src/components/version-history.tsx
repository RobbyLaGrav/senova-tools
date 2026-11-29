// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { GridList, GridListHeader, GridListItem, GridListSection, Text, type Key } from "react-aria-components"
import { History, RotateCcw } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { InlineEdit } from "@/components/ui/inline-edit"
import { toast } from "@/components/ui/toast"

export interface DocumentVersion {
  id: string
  /** Optional name ("Sent to client"). Unnamed versions show their date and time. */
  name?: string
  /** The person who saved it. Leave out and set `automated` for autosaves and assistant edits. */
  author?: { name: string; src?: string }
  /** Saved by the assistant or an autosave: shows the assistant mark instead of an avatar. */
  automated?: boolean
  /** Saved at, in epoch milliseconds. */
  savedAt: number
  /** One line on what changed. */
  summary: string
  /** Full plain-text content; paragraphs separated by blank lines. Used for the preview and the diff. */
  content: string
}

/* ---------------------------------------------------------------- word diff */

export type DiffToken = { type: "same" | "added" | "removed"; text: string }

/**
 * A small word-level diff (longest common subsequence over words, whitespace kept with each word).
 * Returns runs of same / added (only in `after`) / removed (only in `before`) text, adjacent runs merged.
 */
export function diffWords(before: string, after: string): DiffToken[] {
  const a = before.match(/\S+\s*/g) ?? []
  const b = after.match(/\S+\s*/g) ?? []
  const key = (t: string) => t.trim()
  const n = a.length
  const m = b.length
  // lcs[i][j] = LCS length of a[i:] and b[j:]
  const lcs: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] = key(a[i]!) === key(b[j]!) ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!)
    }
  }
  const out: DiffToken[] = []
  const push = (type: DiffToken["type"], text: string) => {
    const last = out[out.length - 1]
    if (last && last.type === type) last.text += text
    else out.push({ type, text })
  }
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (key(a[i]!) === key(b[j]!)) {
      push("same", b[j]!)
      i++
      j++
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) push("removed", a[i++]!)
    else push("added", b[j++]!)
  }
  while (i < n) push("removed", a[i++]!)
  while (j < m) push("added", b[j++]!)
  return out
}

const countWords = (s: string) => s.match(/\S+/g)?.length ?? 0

/* ---------------------------------------------------------------- parts */

/** The assistant's mark: an info-coloured disc, so automated saves never read as a person. */
function AssistantMark({ size = 24 }: { size?: number }) {
  return (
    <span aria-label="Assistant" role="img" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-info text-info-foreground">
      <svg viewBox="0 0 16 16" width={size * 0.55} height={size * 0.55} aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg>
    </span>
  )
}

function Author({ v, size = "xs" }: { v: DocumentVersion; size?: "xs" | "sm" }) {
  if (v.automated || !v.author) return <AssistantMark size={size === "xs" ? 24 : 32} />
  return <Avatar name={v.author.name} src={v.author.src} size={size} />
}

const authorName = (v: DocumentVersion) => (v.automated || !v.author ? "Assistant" : v.author.name)

const dayStart = (t: number) => {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })
const dayFmt = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" })
const stampFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

function dayLabel(t: number, now: number) {
  const diff = Math.round((dayStart(now) - dayStart(t)) / 86_400_000)
  if (diff <= 0) return "Today"
  if (diff === 1) return "Yesterday"
  return dayFmt.format(t)
}

const versionTitle = (v: DocumentVersion) => v.name || stampFmt.format(v.savedAt)

export const diffMarkVariants = cva("rounded-[3px] px-0.5 box-decoration-clone", {
  variants: {
    type: {
      same: "px-0",
      added: "bg-success/15 text-foreground no-underline shadow-[inset_0_-2px_0] shadow-success/50",
      removed: "bg-destructive/10 text-muted-foreground line-through decoration-destructive/60",
    },
  },
})

/* ---------------------------------------------------------------- component */

export interface VersionHistoryProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Controlled versions, newest first. The first one is the current version. */
  versions?: DocumentVersion[]
  defaultVersions?: DocumentVersion[]
  onVersionsChange?: (versions: DocumentVersion[]) => void
  /** Who restores (the new "Restored from …" version is saved under this person). */
  currentUser: { name: string; src?: string }
  /** "Now", for grouping by day (defaults to the real time). Pass it for stable demos and tests. */
  now?: number
  /** Called after a restore with the new version. */
  onRestore?: (restored: DocumentVersion, from: DocumentVersion) => void
}

/**
 * A document's version history: versions grouped by day with author, time, name (renamed inline) and change summary;
 * selecting one previews it with a word diff against the current version, and "Restore this version" confirms,
 * restores as a new version and offers Undo in a toast. Needs a <Toaster/> on the page.
 */
export function VersionHistory({ versions, defaultVersions = [], onVersionsChange, currentUser, now: nowProp, onRestore, className, ...props }: VersionHistoryProps) {
  const [internal, setInternal] = React.useState(defaultVersions)
  const list = versions ?? internal
  const [selected, setSelected] = React.useState<string | undefined>(list[1]?.id ?? list[0]?.id)
  const [announcement, setAnnouncement] = React.useState("")
  const titleId = React.useId()
  const mountedAt = React.useRef<number | null>(null)
  React.useEffect(() => {
    mountedAt.current = Date.now()
  }, [])
  const now = nowProp ?? Date.now()

  const commit = (next: DocumentVersion[]) => {
    if (versions === undefined) setInternal(next)
    onVersionsChange?.(next)
  }

  const current = list[0]
  const version = list.find((v) => v.id === selected) ?? current
  const isCurrent = !!version && version.id === current?.id

  const groups = React.useMemo(() => {
    const out: { label: string; items: DocumentVersion[] }[] = []
    for (const v of list) {
      const label = dayLabel(v.savedAt, now)
      const last = out[out.length - 1]
      if (last && last.label === label) last.items.push(v)
      else out.push({ label, items: [v] })
    }
    return out
  }, [list, now])

  const diff = React.useMemo(() => (version && current && !isCurrent ? diffWords(version.content, current.content) : null), [version, current, isCurrent])
  const added = diff?.filter((t) => t.type === "added").reduce((s, t) => s + countWords(t.text), 0) ?? 0
  const removed = diff?.filter((t) => t.type === "removed").reduce((s, t) => s + countWords(t.text), 0) ?? 0

  const rename = (id: string, name: string) => {
    commit(list.map((v) => (v.id === id ? { ...v, name: name || undefined } : v)))
    setAnnouncement(name ? `Version renamed to ${name}.` : "Version name cleared.")
  }

  const restore = () => {
    if (!version || !current || isCurrent) return
    const before = list
    const prevSelected = version.id
    const elapsed = mountedAt.current ? Date.now() - mountedAt.current : 0
    const restored: DocumentVersion = {
      id: `restored-${version.id}-${before.length}`,
      name: `Restored from “${versionTitle(version)}”`,
      author: currentUser,
      savedAt: Math.max(now + elapsed, current.savedAt + 60_000),
      summary: `Brought back the ${timeFmt.format(version.savedAt)} version by ${authorName(version)}.`,
      content: version.content,
    }
    commit([restored, ...before])
    setSelected(restored.id)
    setAnnouncement(`Restored ${versionTitle(version)}. It is now the current version.`)
    onRestore?.(restored, version)
    toast.success("Version restored", {
      description: `“${versionTitle(version)}” is now the current version.`,
      action: {
        label: "Undo",
        onAction: () => {
          commit(before)
          setSelected(prevSelected)
          setAnnouncement("Restore undone.")
        },
      },
    })
  }

  return (
    <div data-slot="version-history" className={cn("grid w-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm @2xl:grid-cols-[17rem_1fr]", className)} {...props}>
      <div className="flex min-h-0 flex-col border-b @2xl:border-b-0 @2xl:border-r">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <History aria-hidden className="size-4 text-muted-foreground" />
          <h3 id={titleId} className="text-sm font-semibold tracking-tight">Version history</h3>
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">{list.length} versions</span>
        </div>
        <GridList
          aria-labelledby={titleId}
          selectionMode="single"
          selectionBehavior="replace"
          disallowEmptySelection
          selectedKeys={version ? [version.id] : []}
          onSelectionChange={(keys) => {
            const k = [...(keys as Set<Key>)][0]
            if (k != null) setSelected(String(k))
          }}
          className="max-h-64 overflow-y-auto p-2 outline-none @2xl:max-h-[30rem]"
        >
          {groups.map((g) => (
            <GridListSection key={g.label} id={g.label} className="mb-1">
              <GridListHeader className="sticky top-0 z-[2] -mx-2 bg-card/95 px-4 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground backdrop-blur">
                {g.label}
              </GridListHeader>
              {g.items.map((v) => (
                <GridListItem
                  key={v.id}
                  id={v.id}
                  textValue={`${versionTitle(v)}, ${authorName(v)}, ${timeFmt.format(v.savedAt)}`}
                  className={cn(
                    "group relative flex cursor-default select-none gap-3 rounded-lg px-2.5 py-2 text-sm outline-none transition-colors",
                    "data-[hovered]:bg-muted/60 data-[selected]:bg-primary/[0.07]",
                    "data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
                    "before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary before:opacity-0 before:transition-opacity data-[selected]:before:opacity-100",
                  )}
                >
                  <Author v={v} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className={cn("truncate font-medium", !v.name && "font-normal")}>{v.name || timeFmt.format(v.savedAt)}</span>
                      {v.id === current?.id ? <Badge variant="soft" size="sm" className="ml-auto">Current</Badge> : null}
                    </div>
                    <Text slot="description" className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {authorName(v)}{v.name ? ` · ${timeFmt.format(v.savedAt)}` : ""}
                    </Text>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground/90">{v.summary}</p>
                  </div>
                </GridListItem>
              ))}
            </GridListSection>
          ))}
        </GridList>
      </div>

      {version ? (
        <section aria-label="Version preview" className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-start gap-3 border-b px-4 py-3 @2xl:px-5">
            <Author v={version} size="sm" />
            <div className="min-w-[11rem] flex-1">
              <InlineEdit
                key={version.id}
                aria-label="Version name"
                value={version.name ?? ""}
                placeholder={stampFmt.format(version.savedAt)}
                onSave={(name) => rename(version.id, name)}
                textClassName="font-semibold tracking-tight"
                className="max-w-full"
              />
              <p className="truncate text-xs text-muted-foreground">
                {authorName(version)} · {dayLabel(version.savedAt, now)}, {timeFmt.format(version.savedAt)}
              </p>
            </div>
            {isCurrent ? (
              <Badge variant="soft" className="mt-1">Current version</Badge>
            ) : (
              <AlertDialogTrigger>
                <Button size="sm" variant="outline">
                  <RotateCcw aria-hidden />Restore this version
                </Button>
                <AlertDialog
                  variant="default"
                  icon={<RotateCcw className="size-5" />}
                  title="Restore this version?"
                  description={`The document will go back to “${versionTitle(version)}”. Nothing is lost: the current text stays in the history.`}
                  confirmLabel="Restore"
                  onConfirm={restore}
                />
              </AlertDialogTrigger>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b bg-muted/30 px-4 py-2 text-xs text-muted-foreground @2xl:px-5">
            {diff ? (
              <>
                <span className="font-medium text-foreground/80">Since this version</span>
                <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-success/40" />{added} words added</span>
                <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-destructive/40" />{removed} removed</span>
              </>
            ) : (
              <span>This is the current text. Select an earlier version to compare.</span>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto px-4 py-4 @2xl:max-h-[26.5rem] @2xl:px-5">
            <div className="whitespace-pre-wrap text-sm leading-[1.75] text-foreground/90">
              {diff
                ? diff.map((t, i) => {
                    if (t.type === "same") return <span key={i}>{t.text}</span>
                    const body = t.text.trimEnd()
                    const tail = t.text.slice(body.length)
                    const Tag = t.type === "added" ? "ins" : "del"
                    return (
                      <React.Fragment key={i}>
                        <Tag className={diffMarkVariants({ type: t.type })}>
                          <span className="sr-only">{t.type === "added" ? "Added: " : "Removed: "}</span>{body}
                        </Tag>
                        {tail}
                      </React.Fragment>
                    )
                  })
                : version.content}
            </div>
          </div>
        </section>
      ) : null}
      <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
    </div>
  )
}
