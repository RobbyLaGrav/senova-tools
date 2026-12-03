var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DropZone, FileTrigger, ProgressBar, Text, isFileDropItem, type DropZoneProps } from "react-aria-components"
import { AlertCircle, CheckCircle2, File as FileIcon, FileArchive, FileImage, FileSpreadsheet, FileText, FileVideo, CloudUpload as UploadCloud, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

type DropEvent = Parameters<NonNullable<DropZoneProps["onDrop"]>>[0]

export interface UploadItem {
  id: string
  file: File
  /** 0–100 */
  progress: number
  status: "uploading" | "done" | "error"
  error?: string
}

export interface FileUploadProps {
  /** Accepted MIME types or extensions, e.g. ["image/*", ".pdf"]. */
  accept?: string[]
  /** Max size per file in bytes. */
  maxSize?: number
  maxFiles?: number
  allowsMultiple?: boolean
  /**
   * Upload a file, reporting progress 0–100. Resolve when done, throw to mark it failed.
   * Defaults to a simulated upload so the component works out of the box.
   */
  onUpload?: (file: File, onProgress: (pct: number) => void) => Promise<void>
  /** Files already in the list on first render (e.g. previously uploaded). */
  defaultItems?: UploadItem[]
  /** Called whenever the list changes. */
  onFilesChange?: (items: UploadItem[]) => void
  /** Heading inside the drop area. */
  title?: React.ReactNode
  /** Hint under the heading, e.g. "PNG, JPG or PDF up to 10 MB". */
  hint?: React.ReactNode
  isDisabled?: boolean
  className?: string
}

/** Human readable file size: 2.4 MB. */
export function formatBytes(n: number) {
  if (n < 1024) return \`\${n} B\`
  const units = ["KB", "MB", "GB"]
  let v = n / 1024
  let u = 0
  while (v >= 1024 && u < units.length - 1) { v /= 1024; u++ }
  return \`\${v.toFixed(v < 10 ? 1 : 0)} \${units[u]}\`
}

function iconFor(file: File) {
  const t = file.type
  if (t.startsWith("image/")) return FileImage
  if (t.startsWith("video/")) return FileVideo
  if (/zip|compressed|tar/.test(t)) return FileArchive
  if (/sheet|csv|excel/.test(t) || /\\.(csv|xlsx?)$/i.test(file.name)) return FileSpreadsheet
  if (/pdf|text|word|document/.test(t)) return FileText
  return FileIcon
}

function matchesAccept(file: File, accept?: string[]) {
  if (!accept?.length) return true
  return accept.some((a) => {
    if (a.startsWith(".")) return file.name.toLowerCase().endsWith(a.toLowerCase())
    if (a.endsWith("/*")) return file.type.startsWith(a.slice(0, -1))
    return file.type === a
  })
}

const simulate = (_file: File, onProgress: (p: number) => void) =>
  new Promise<void>((resolve) => {
    let p = 0
    const id = setInterval(() => {
      p = Math.min(100, p + 8 + Math.random() * 18)
      onProgress(p)
      if (p >= 100) { clearInterval(id); resolve() }
    }, 220)
  })

/**
 * Drag-and-drop file upload with a browse button, validation (type, size, count) and a file list with progress and remove.
 * Pass \`onUpload(file, onProgress)\` to wire your storage; it defaults to a simulated upload.
 */
export function FileUpload({ accept, maxSize, maxFiles, allowsMultiple = true, onUpload = simulate, onFilesChange, defaultItems = [], title = "Drop files here or browse", hint, isDisabled, className }: FileUploadProps) {
  const [items, setItems] = React.useState<UploadItem[]>(defaultItems)
  const [rejection, setRejection] = React.useState<string | null>(null)
  const itemsRef = React.useRef(items)
  itemsRef.current = items

  const update = (fn: (prev: UploadItem[]) => UploadItem[]) => {
    setItems((prev) => {
      const next = fn(prev)
      onFilesChange?.(next)
      return next
    })
  }

  // While the system file dialog is open, say so: the page itself gives no other sign that Browse did anything.
  const [picking, setPicking] = React.useState(false)
  const startPicking = () => {
    setPicking(true)
    window.addEventListener("focus", () => window.setTimeout(() => setPicking(false), 300), { once: true })
  }

  const addFiles = (files: File[]) => {
    setPicking(false)
    setRejection(null)
    const room = maxFiles != null ? Math.max(0, maxFiles - itemsRef.current.length) : Infinity
    const errors: string[] = []
    const accepted: File[] = []
    for (const f of files) {
      if (!matchesAccept(f, accept)) errors.push(\`\${f.name} isn’t a supported type\`)
      else if (maxSize != null && f.size > maxSize) errors.push(\`\${f.name} is larger than \${formatBytes(maxSize)}\`)
      else if (accepted.length >= room) errors.push(\`Only \${maxFiles} files allowed\`)
      else accepted.push(f)
    }
    if (errors.length) setRejection(errors[0] + (errors.length > 1 ? \` (+\${errors.length - 1} more)\` : ""))
    const fresh = accepted.map((file) => ({ id: \`\${file.name}-\${file.size}-\${Math.random().toString(36).slice(2, 7)}\`, file, progress: 0, status: "uploading" as const }))
    if (!fresh.length) return
    update((prev) => [...prev, ...fresh])
    for (const it of fresh) {
      onUpload(it.file, (pct) => update((prev) => prev.map((x) => (x.id === it.id ? { ...x, progress: pct } : x))))
        .then(() => update((prev) => prev.map((x) => (x.id === it.id ? { ...x, progress: 100, status: "done" } : x))))
        .catch((e: unknown) => update((prev) => prev.map((x) => (x.id === it.id ? { ...x, status: "error", error: e instanceof Error ? e.message : "Upload failed" } : x))))
    }
  }

  const onDrop = async (e: DropEvent) => {
    const files = await Promise.all(e.items.filter(isFileDropItem).map((i) => i.getFile()))
    addFiles(allowsMultiple ? files : files.slice(0, 1))
  }

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      <DropZone
        isDisabled={isDisabled}
        onDrop={onDrop}
        getDropOperation={() => "copy"}
        aria-label="File upload drop zone"
        data-picking={picking || undefined}
        className={cn(
          "group/drop relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-input bg-muted/30 px-6 py-9 text-center outline-none",
          "transition-[border-color,background-color,box-shadow] duration-200",
          "data-[hovered]:border-foreground/25 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
          "data-[drop-target]:border-primary data-[drop-target]:bg-primary/5 data-[picking]:border-primary/50 data-[picking]:bg-primary/[0.03]",
          "data-[disabled]:opacity-50",
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-xs transition-[transform,color] duration-300 ease-spring group-data-[drop-target]/drop:-translate-y-1 group-data-[drop-target]/drop:scale-110 group-data-[drop-target]/drop:text-primary">
          <UploadCloud className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-1">
          <Text slot="label" className="text-sm font-medium">
            <span className="group-data-[drop-target]/drop:hidden">{title}</span>
            <span className="hidden text-primary group-data-[drop-target]/drop:inline">Release to upload</span>
          </Text>
          {picking ? <span className="text-xs text-primary" aria-live="polite">Choose files in the dialog…</span> : hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
        </div>
        <FileTrigger acceptedFileTypes={accept} allowsMultiple={allowsMultiple} onSelect={(list) => list && addFiles(Array.from(list))}>
          <AriaButton isDisabled={isDisabled} onPress={startPicking} className={buttonVariants({ variant: "outline", size: "sm" })}>Browse files</AriaButton>
        </FileTrigger>
      </DropZone>

      {rejection ? (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-destructive animate-slide-in-top">
          <AlertCircle className="size-3.5" aria-hidden /> {rejection}
        </p>
      ) : null}

      {items.length ? (
        <ul className="flex flex-col gap-2" aria-label="Uploaded files">
          {items.map((it) => {
            const Icon = iconFor(it.file)
            return (
              <li key={it.id} className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-xs animate-slide-in-top">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-md", it.status === "error" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{it.file.name}</span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {it.status === "uploading" ? \`\${Math.round(it.progress)}%\` : it.status === "error" ? <span className="text-destructive">{it.error}</span> : formatBytes(it.file.size)}
                    </span>
                  </div>
                  {it.status === "uploading" ? (
                    <ProgressBar value={it.progress} aria-label={\`Uploading \${it.file.name}\`} className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out" style={{ width: \`\${it.progress}%\` }} />
                    </ProgressBar>
                  ) : it.status === "done" ? (
                    <span className="flex items-center gap-1 text-xs text-success"><CheckCircle2 className="size-3.5" aria-hidden /> Uploaded</span>
                  ) : null}
                </div>
                <AriaButton
                  aria-label={\`Remove \${it.file.name}\`}
                  onPress={() => update((prev) => prev.filter((x) => x.id !== it.id))}
                  className="flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-[background-color,color,transform] data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <X className="size-4" aria-hidden />
                </AriaButton>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
`;export{e as default};