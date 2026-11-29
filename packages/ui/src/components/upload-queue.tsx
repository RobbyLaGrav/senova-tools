// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ProgressBar } from "react-aria-components"
import { cva } from "class-variance-authority"
import { Button } from "@/components/ui/button"
import { FileIcon, formatBytes } from "@/components/ui/file-item"
import { AlertCircle, CheckCircle2, CloudUpload, Pause, Play, RotateCw, Trash2, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type UploadState = "queued" | "uploading" | "paused" | "done" | "failed" | "cancelled"

export interface UploadQueueItem {
  id: string
  name: string
  /** Total size in bytes. */
  size: number
  /** Bytes sent so far. */
  loaded: number
  state: UploadState
  /** Current speed in bytes per second (shown while uploading, used for the ETA). */
  speed?: number
  /** Why it failed, shown in the failed state. */
  error?: string
  /** Image URL for a thumbnail instead of the file-type icon. */
  thumbnail?: string
}

export interface UploadQueueProps extends Omit<React.ComponentProps<"section">, "children" | "title" | "onPause"> {
  items: UploadQueueItem[]
  onPause?: (id: string) => void
  onResume?: (id: string) => void
  onCancel?: (id: string) => void
  onRetry?: (id: string) => void
  onRemove?: (id: string) => void
  onPauseAll?: () => void
  onResumeAll?: () => void
  /** Removes done and cancelled rows. */
  onClearFinished?: () => void
  /** Heading above the summary. Default "Uploads". */
  title?: React.ReactNode
  /** Extra header controls, e.g. a Select files button. */
  actions?: React.ReactNode
  /** Shown when there are no items. */
  emptyState?: React.ReactNode
}

/** "4.2 MB/s", or "820 KB/s". */
export function formatSpeed(bytesPerSecond: number) {
  return `${formatBytes(bytesPerSecond)}/s`
}

/** "8 s left", "3 min left", "about 1 h left". */
export function formatEta(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return ""
  if (seconds < 60) return `${Math.max(1, Math.ceil(seconds))} s left`
  if (seconds < 3600) return `${Math.ceil(seconds / 60)} min left`
  return `about ${Math.round(seconds / 3600)} h left`
}

/** Splits a file name so the end (and extension) stays visible when the middle is cut: "Q3-board-de…v7.pptx". */
export function MiddleTruncate({ text, tail = 8, className }: { text: string; tail?: number; className?: string }) {
  const dot = text.lastIndexOf(".")
  const keep = Math.max(tail, dot > 0 ? text.length - dot + 3 : tail)
  if (text.length <= keep + 4) return <span className={cn("truncate", className)} title={text}>{text}</span>
  const head = text.slice(0, text.length - keep)
  const end = text.slice(text.length - keep)
  return (
    <span className={cn("flex min-w-0", className)} title={text}>
      <span className="truncate">{head}</span>
      <span className="shrink-0 whitespace-pre">{end}</span>
    </span>
  )
}

export const uploadStateVariants = cva("inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs [&_svg]:size-3.5 [&_svg]:shrink-0", {
  variants: {
    state: {
      queued: "text-muted-foreground",
      uploading: "text-muted-foreground",
      paused: "text-warning-foreground dark:text-warning",
      done: "text-success",
      failed: "text-destructive",
      cancelled: "text-muted-foreground",
    },
  },
})

const barTone: Record<UploadState, string> = {
  queued: "bg-muted-foreground/30",
  uploading: "bg-primary",
  paused: "bg-warning",
  done: "bg-success",
  failed: "bg-destructive/45",
  cancelled: "bg-muted-foreground/40",
}

const finished = (s: UploadState) => s === "done" || s === "cancelled"

function statusText(item: UploadQueueItem) {
  const pct = item.size ? Math.round((item.loaded / item.size) * 100) : 0
  switch (item.state) {
    case "queued":
      return "Waiting…"
    case "uploading": {
      const parts = [`${pct}%`]
      if (item.speed) parts.push(formatSpeed(item.speed), formatEta((item.size - item.loaded) / item.speed))
      return parts.join(" · ")
    }
    case "paused":
      return `Paused at ${pct}%`
    case "done":
      return "Uploaded"
    case "failed":
      return item.error ?? "Upload failed"
    case "cancelled":
      return "Cancelled"
  }
}

function UploadRow({ item, ...h }: { item: UploadQueueItem } & Pick<UploadQueueProps, "onPause" | "onResume" | "onCancel" | "onRetry" | "onRemove">) {
  const { state } = item
  const pct = item.size ? Math.min(100, (item.loaded / item.size) * 100) : 0
  const showBar = state === "uploading" || state === "paused" || state === "failed" || (state === "queued" && item.loaded > 0)
  const action = (label: string, icon: React.ReactNode, fn?: (id: string) => void) =>
    fn ? (
      <Button key={label} variant="ghost" size="icon-xs" aria-label={`${label} ${item.name}`} onPress={() => fn(item.id)} className="text-muted-foreground data-[hovered]:text-foreground">
        {icon}
      </Button>
    ) : null

  return (
    <li
      data-state={state}
      className={cn(
        "flex animate-fade-in items-center gap-3 px-4 py-3 transition-colors",
        state === "failed" && "bg-destructive/[0.035]",
        state === "cancelled" && "opacity-70",
      )}
    >
      {item.thumbnail ? (
        <img src={item.thumbnail} alt="" className="size-10 shrink-0 rounded-lg border object-cover" />
      ) : (
        <FileIcon name={item.name} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <MiddleTruncate text={item.name} className={cn("text-sm font-medium", state === "cancelled" && "line-through decoration-muted-foreground/60")} />
        {showBar ? (
          <ProgressBar aria-label={`Uploading ${item.name}`} value={pct} className="block">
            <div className="h-1 overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full transition-[width,background-color] duration-300 ease-out", barTone[state])} style={{ width: `${pct}%` }} />
            </div>
          </ProgressBar>
        ) : null}
        <div className="flex min-w-0 items-center justify-between gap-3">
          <span className={cn(uploadStateVariants({ state }), "min-w-0")}>
            {state === "done" ? <CheckCircle2 aria-hidden /> : state === "failed" ? <AlertCircle aria-hidden /> : state === "paused" ? <Pause aria-hidden /> : null}
            <span className="truncate tabular-nums">{statusText(item)}</span>
          </span>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {(state === "uploading" || state === "paused" || state === "failed") && item.loaded > 0 ? `${formatBytes(item.loaded)} of ${formatBytes(item.size)}` : formatBytes(item.size)}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {state === "uploading" ? action("Pause", <Pause />, h.onPause) : null}
        {state === "paused" ? action("Resume", <Play />, h.onResume) : null}
        {state === "failed" || state === "cancelled" ? action("Retry", <RotateCw />, h.onRetry) : null}
        {state === "queued" || state === "uploading" || state === "paused" ? action("Cancel", <X />, h.onCancel) : null}
        {state === "done" || state === "failed" || state === "cancelled" ? action("Remove", <Trash2 />, h.onRemove) : null}
      </div>
    </li>
  )
}

/**
 * A multi-file upload list: per-row progress, speed and ETA, states (queued, uploading, paused, done, failed, cancelled)
 * with pause/resume, cancel, retry and remove, plus an overall summary with Pause all and Clear finished.
 * Fully controlled: pass `items` and the callbacks, or spread `useFakeUploads().queueProps` in demos.
 */
export function UploadQueue({
  items,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onRemove,
  onPauseAll,
  onResumeAll,
  onClearFinished,
  title = "Uploads",
  actions,
  emptyState,
  className,
  ...props
}: UploadQueueProps) {
  const active = items.filter((i) => i.state !== "cancelled")
  const total = active.reduce((s, i) => s + i.size, 0)
  const loaded = active.reduce((s, i) => s + Math.min(i.loaded, i.size), 0)
  const done = items.filter((i) => i.state === "done").length
  const failed = items.filter((i) => i.state === "failed").length
  const uploading = items.filter((i) => i.state === "uploading")
  const running = items.filter((i) => i.state === "uploading" || i.state === "queued").length
  const paused = items.filter((i) => i.state === "paused").length
  const speed = uploading.reduce((s, i) => s + (i.speed ?? 0), 0)
  const remaining = active.filter((i) => i.state === "uploading" || i.state === "queued").reduce((s, i) => s + (i.size - i.loaded), 0)
  const pct = total ? (loaded / total) * 100 : 0
  const canClear = items.some((i) => finished(i.state))

  let summary: string
  if (!items.length) summary = "No files yet"
  else if (running) summary = [`${done} of ${active.length} uploaded`, speed ? formatSpeed(speed) : null, speed ? formatEta(remaining / speed) : null].filter(Boolean).join(" · ")
  else if (paused) summary = `Paused · ${done} of ${active.length} uploaded`
  else if (failed) summary = `${done} uploaded · ${failed} failed`
  else summary = `${done === 1 ? "1 file" : `${done} files`} uploaded`

  const allPausedOrIdle = !running && paused > 0

  return (
    <section data-slot="upload-queue" className={cn("flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <header className="flex flex-col gap-3 border-b px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
            <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">{summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {items.length ? (
              allPausedOrIdle ? (
                onResumeAll ? (
                  <Button size="xs" variant="ghost" onPress={onResumeAll}>
                    <Play /> Resume all
                  </Button>
                ) : null
              ) : onPauseAll ? (
                <Button size="xs" variant="ghost" onPress={onPauseAll} isDisabled={!uploading.length && !items.some((i) => i.state === "queued")}>
                  <Pause /> Pause all
                </Button>
              ) : null
            ) : null}
            {onClearFinished && items.length ? (
              <Button size="xs" variant="ghost" onPress={onClearFinished} isDisabled={!canClear}>
                Clear finished
              </Button>
            ) : null}
            {actions}
          </div>
        </div>
        {items.length ? (
          <ProgressBar aria-label="Overall upload progress" value={pct} className="flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out-expo", pct >= 100 ? "bg-success" : "bg-primary")} style={{ width: `${pct}%` }} />
            </div>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {formatBytes(loaded)} of {formatBytes(total)}
            </span>
          </ProgressBar>
        ) : null}
      </header>
      {items.length ? (
        <ul className="flex flex-col divide-y divide-border/70">
          {items.map((item) => (
            <UploadRow key={item.id} item={item} onPause={onPause} onResume={onResume} onCancel={onCancel} onRetry={onRetry} onRemove={onRemove} />
          ))}
        </ul>
      ) : (
        emptyState ?? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-5">
              <CloudUpload />
            </span>
            <p className="text-sm font-medium">Nothing uploading</p>
            <p className="text-xs text-muted-foreground">Files you add show up here with their progress.</p>
          </div>
        )
      )}
    </section>
  )
}

export interface FakeUploadFile {
  name: string
  size: number
  thumbnail?: string
}

export interface UseFakeUploadsOptions {
  /** Files already in the queue on mount. */
  initial?: FakeUploadFile[]
  /** How many files upload at once. Default 2. */
  concurrency?: number
  /** Return true to make this attempt fail part-way (attempt starts at 1). Default: never. */
  shouldFail?: (file: FakeUploadFile, attempt: number) => boolean
  /** Simulated speed range in bytes per second. Default 1.5 to 6 MB/s. */
  speed?: [number, number]
}

interface FakeEntry extends UploadQueueItem {
  attempt: number
  failAt?: number
  base: number
}

/**
 * Demo helper that simulates uploads (speed jitter, concurrency, optional failures) and returns the items, actions and
 * a `queueProps` object to spread onto <UploadQueue />. Not for production: wire UploadQueue to your real uploader there.
 */
export function useFakeUploads({ initial = [], concurrency = 2, shouldFail, speed = [1.5e6, 6e6] }: UseFakeUploadsOptions = {}) {
  const seq = React.useRef(0)
  const make = React.useCallback(
    (f: FakeUploadFile): FakeEntry => ({
      id: `u${++seq.current}`,
      name: f.name,
      size: f.size,
      thumbnail: f.thumbnail,
      loaded: 0,
      state: "queued",
      attempt: 0,
      base: speed[0] + Math.random() * (speed[1] - speed[0]),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [entries, setEntries] = React.useState<FakeEntry[]>(() => initial.map(make))
  const failRef = React.useRef(shouldFail)
  failRef.current = shouldFail

  const busy = entries.some((e) => e.state === "uploading" || e.state === "queued")
  React.useEffect(() => {
    if (!busy) return
    const TICK = 250
    const id = setInterval(() => {
      setEntries((list) => {
        let slots = concurrency - list.filter((e) => e.state === "uploading").length
        return list.map((e) => {
          if (e.state === "queued" && slots > 0) {
            slots--
            const attempt = e.attempt + 1
            const fails = failRef.current?.({ name: e.name, size: e.size }, attempt)
            return { ...e, state: "uploading", attempt, error: undefined, failAt: fails ? e.size * (0.4 + Math.random() * 0.25) : undefined, speed: e.base }
          }
          if (e.state !== "uploading") return e
          const s = Math.max(2e5, e.base * (0.75 + Math.random() * 0.5))
          const loaded = Math.min(e.size, e.loaded + (s * TICK) / 1000)
          if (e.failAt != null && loaded >= e.failAt) return { ...e, loaded: e.failAt, state: "failed", speed: undefined, error: "Connection lost. Try again." }
          if (loaded >= e.size) return { ...e, loaded, state: "done", speed: undefined }
          return { ...e, loaded, speed: s }
        })
      })
    }, TICK)
    return () => clearInterval(id)
  }, [busy, concurrency])

  const update = React.useCallback((id: string, fn: (e: FakeEntry) => FakeEntry) => setEntries((l) => l.map((e) => (e.id === id ? fn(e) : e))), [])
  const actions = React.useMemo(
    () => ({
      add: (files: FakeUploadFile[]) => setEntries((l) => [...l, ...files.map(make)]),
      pause: (id: string) => update(id, (e) => (e.state === "uploading" || e.state === "queued" ? { ...e, state: "paused", speed: undefined } : e)),
      resume: (id: string) => update(id, (e) => (e.state === "paused" ? { ...e, state: "queued" } : e)),
      cancel: (id: string) => update(id, (e) => ({ ...e, state: "cancelled", speed: undefined })),
      retry: (id: string) => update(id, (e) => ({ ...e, state: "queued", loaded: e.state === "cancelled" ? 0 : e.loaded, error: undefined })),
      remove: (id: string) => setEntries((l) => l.filter((e) => e.id !== id)),
      pauseAll: () => setEntries((l) => l.map((e) => (e.state === "uploading" || e.state === "queued" ? { ...e, state: "paused", speed: undefined } : e))),
      resumeAll: () => setEntries((l) => l.map((e) => (e.state === "paused" ? { ...e, state: "queued" } : e))),
      clearFinished: () => setEntries((l) => l.filter((e) => !finished(e.state))),
    }),
    [make, update],
  )

  const items: UploadQueueItem[] = entries
  return {
    items,
    ...actions,
    queueProps: {
      items,
      onPause: actions.pause,
      onResume: actions.resume,
      onCancel: actions.cancel,
      onRetry: actions.retry,
      onRemove: actions.remove,
      onPauseAll: actions.pauseAll,
      onResumeAll: actions.resumeAll,
      onClearFinished: actions.clearFinished,
    } satisfies Partial<UploadQueueProps>,
  }
}
