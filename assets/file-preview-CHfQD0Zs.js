var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FileIcon, formatBytes } from "@/components/ui/file-item"
import { Download, Expand } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type FilePreviewKind = "image" | "pdf" | "spreadsheet" | "code" | "text" | "audio" | "unknown"

export interface FilePreviewFile {
  /** File name with extension, e.g. "Q4 schedule.xlsx". */
  name: string
  /** Size in bytes. */
  size: number
  /** Last modified: a Date, or a preformatted string such as "2 hours ago". */
  modified: Date | string
  /** Preview kind. Inferred from the extension when omitted. */
  kind?: FilePreviewKind
  /** Image URL (image), or the file URL used by Download when no \`onDownload\` is given. */
  src?: string
  /** Alt text for image previews. Defaults to the file name. */
  alt?: string
  /** PDF: number of pages. */
  pages?: number
  /** PDF: title shown on the first page. */
  pageTitle?: string
  /** Spreadsheet: the first rows; the first row is the header. */
  rows?: string[][]
  /** Code or text: the first lines. */
  lines?: string[]
  /** Audio: peaks between 0 and 1. Generated from the name when omitted. */
  peaks?: number[]
  /** Audio: duration, e.g. "24:13". */
  duration?: string
}

const EXT: [RegExp, FilePreviewKind][] = [
  [/\\.(png|jpe?g|gif|webp|avif|svg|heic)$/i, "image"],
  [/\\.pdf$/i, "pdf"],
  [/\\.(xlsx?|csv|tsv|numbers|ods)$/i, "spreadsheet"],
  [/\\.(m?[jt]sx?|json|py|go|rs|rb|java|kt|swift|c|cpp|h|css|html|sql|sh|ya?ml|toml)$/i, "code"],
  [/\\.(txt|md|log|rtf)$/i, "text"],
  [/\\.(mp3|m4a|wav|flac|ogg|aac)$/i, "audio"],
]

/** The preview kind for a file name, from its extension. */
export function filePreviewKind(name: string): FilePreviewKind {
  return EXT.find(([re]) => re.test(name))?.[1] ?? "unknown"
}

const kindLabel: Record<FilePreviewKind, string> = { image: "Image", pdf: "PDF", spreadsheet: "Spreadsheet", code: "Code", text: "Text", audio: "Audio", unknown: "File" }

function formatModified(m: Date | string) {
  if (typeof m === "string") return m
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(m)
}

/** Deterministic pseudo-random peaks from a string, so the same file always draws the same waveform. */
function fakePeaks(seed: string, count: number) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  return Array.from({ length: count }, (_, i) => {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
    const env = 0.55 + 0.45 * Math.sin((i / count) * Math.PI * 3.2 + 0.6)
    return Math.max(0.12, Math.min(1, ((h % 1000) / 1000) * 0.6 * env + 0.25 * env))
  })
}

export interface MiddleTruncateProps extends React.ComponentProps<"span"> {
  /** The full text, usually a file name. */
  text: string
  /** Characters always kept at the end (before the extension). Default 6. */
  tail?: number
}

/** One-line text that truncates in the middle and always keeps the file extension visible: "Quarterly-rev…al-v3.pdf". */
export function MiddleTruncate({ text, tail = 6, className, ...props }: MiddleTruncateProps) {
  const dot = text.lastIndexOf(".")
  const extStart = dot > 0 ? dot : text.length
  const cut = Math.max(0, extStart - tail)
  const head = text.slice(0, cut)
  const end = text.slice(cut)
  return (
    <span title={text} className={cn("flex min-w-0 whitespace-pre", className)} {...props}>
      <span className="overflow-hidden text-ellipsis whitespace-pre">{head}</span>
      <span className="shrink-0 whitespace-pre">{end}</span>
    </span>
  )
}

/* ---------- Previews ---------- */

function PdfPreview({ file, large }: { file: FilePreviewFile; large?: boolean }) {
  const pages = file.pages ?? 1
  return (
    <div className={cn("relative flex h-full items-end justify-center", large ? "px-10 pt-8" : "px-6 pt-5")}>
      {pages > 1 ? <span aria-hidden className={cn("absolute bottom-0 h-[86%] rounded-t-[3px] border bg-card/70", large ? "w-[52%] translate-x-3" : "w-[58%] translate-x-2")} /> : null}
      <div className={cn("relative flex h-[92%] flex-col gap-[6%] rounded-t-[3px] border bg-card shadow-sm", large ? "w-[52%] p-[5%]" : "w-[58%] p-[7%]")}>
        <span className={cn("block truncate font-display leading-tight text-foreground", large ? "text-base" : "text-[9px]")}>{file.pageTitle ?? file.name.replace(/\\.[^.]+$/, "")}</span>
        <span aria-hidden className="flex flex-col gap-[0.35rem]">
          {[100, 92, 96, 70, 0, 100, 88, 94, 60].map((w, i) =>
            w ? <span key={i} className={cn("block rounded-full bg-foreground/12", large ? "h-1.5" : "h-[3px]")} style={{ width: \`\${w}%\` }} /> : <span key={i} className={large ? "h-2" : "h-1"} />,
          )}
        </span>
      </div>
      <span className="absolute bottom-2 right-2 rounded-md bg-foreground/80 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-background">
        {pages} {pages === 1 ? "page" : "pages"}
      </span>
    </div>
  )
}

function SheetPreview({ file, large }: { file: FilePreviewFile; large?: boolean }) {
  const rows = (file.rows ?? []).slice(0, large ? 12 : 6)
  const cols = Math.min(large ? 6 : 4, Math.max(0, ...rows.map((r) => r.length)))
  return (
    <div className={cn("h-full overflow-hidden", large ? "p-4" : "p-3")}>
      <table className={cn("w-full table-fixed border-collapse overflow-hidden rounded-md bg-card font-mono tabular-nums shadow-xs", large ? "text-xs" : "text-[9.5px]")}>
        <thead>
          <tr>
            <th aria-hidden className="w-5 border border-border/70 bg-muted/70 font-normal text-muted-foreground/70" />
            {Array.from({ length: cols }, (_, c) => (
              <th key={c} aria-hidden className="border border-border/70 bg-muted/70 py-px font-normal text-muted-foreground/70">{String.fromCharCode(65 + c)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td aria-hidden className="border border-border/70 bg-muted/70 text-center text-muted-foreground/70">{i + 1}</td>
              {Array.from({ length: cols }, (_, c) => (
                <td key={c} className={cn("truncate border border-border/70 px-1 py-[2px]", i === 0 ? "font-semibold text-foreground" : "text-foreground/75", c > 0 && /^[\\d$€£.,%:\\s-]+$/.test(r[c] ?? "") && "text-right")}>
                  {r[c] ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LinesPreview({ file, large, code }: { file: FilePreviewFile; large?: boolean; code: boolean }) {
  const lines = (file.lines ?? []).slice(0, large ? 40 : 8)
  return (
    <div className={cn("relative h-full overflow-hidden bg-card", large ? "p-4" : "p-3")}>
      <pre className={cn("font-mono leading-[1.6] text-foreground/80", large ? "text-xs" : "text-[9.5px]")}>
        {lines.map((l, i) => (
          <span key={i} className="flex">
            {code ? <span aria-hidden className="w-6 shrink-0 select-none pr-2 text-right text-muted-foreground/50">{i + 1}</span> : null}
            <span className={cn("min-w-0", large ? "whitespace-pre-wrap" : "overflow-hidden text-ellipsis whitespace-pre", code && /^\\s*(\\/\\/|#)/.test(l) && "text-muted-foreground")}>{l || " "}</span>
          </span>
        ))}
      </pre>
      {!large ? <span aria-hidden className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-card to-transparent" /> : null}
    </div>
  )
}

function AudioPreview({ file, large }: { file: FilePreviewFile; large?: boolean }) {
  const peaks = React.useMemo(() => file.peaks ?? fakePeaks(file.name, large ? 96 : 48), [file.peaks, file.name, large])
  return (
    <div className={cn("flex h-full flex-col justify-center gap-2", large ? "px-8" : "px-4")}>
      <div aria-hidden className={cn("flex items-center gap-[2px]", large ? "h-28" : "h-14")}>
        {peaks.map((v, i) => (
          <span key={i} className={cn("flex-1 rounded-full", i < peaks.length * 0.32 ? "bg-primary" : "bg-foreground/20")} style={{ height: \`\${Math.round(v * 100)}%\` }} />
        ))}
      </div>
      {file.duration ? (
        <div className="flex justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
          <span>0:00</span>
          <span>{file.duration}</span>
        </div>
      ) : null}
    </div>
  )
}

function ImagePreview({ file }: { file: FilePreviewFile }) {
  const [failed, setFailed] = React.useState(false)
  if (!file.src || failed) return <UnknownPreview file={file} />
  return <img src={file.src} alt={file.alt ?? file.name} loading="lazy" draggable={false} onError={() => setFailed(true)} className="size-full object-cover" />
}

function UnknownPreview({ file }: { file: FilePreviewFile }) {
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toUpperCase() : "FILE"
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2">
      <FileIcon name={file.name} size="lg" />
      <span className="text-[11px] text-muted-foreground">{ext} file · no preview</span>
    </div>
  )
}

/** The preview area alone (no card), for use in your own layouts. \`large\` draws more rows, lines and peaks. */
export function FilePreviewThumb({ file, large, className }: { file: FilePreviewFile; large?: boolean; className?: string }) {
  const kind = file.kind ?? filePreviewKind(file.name)
  return (
    <div data-kind={kind} className={cn("relative overflow-hidden bg-muted/50", className)}>
      {kind === "image" ? <ImagePreview file={file} />
        : kind === "pdf" ? <PdfPreview file={file} large={large} />
        : kind === "spreadsheet" ? <SheetPreview file={file} large={large} />
        : kind === "code" || kind === "text" ? <LinesPreview file={file} large={large} code={kind === "code"} />
        : kind === "audio" ? <AudioPreview file={file} large={large} />
        : <UnknownPreview file={file} />}
    </div>
  )
}

export const filePreviewVariants = cva("group/file @container/file flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground transition-[box-shadow,border-color] duration-200", {
  variants: {
    variant: {
      default: "shadow-xs hover:border-foreground/15 hover:shadow-md",
      flat: "",
    },
  },
  defaultVariants: { variant: "default" },
})

export interface FilePreviewProps extends Omit<React.ComponentProps<"div">, "children">, VariantProps<typeof filePreviewVariants> {
  file: FilePreviewFile
  /** Called by Download (and the dialog's Download). Without it, Download fetches \`file.src\` when present. */
  onDownload?: (file: FilePreviewFile) => void
  /** Hide the Open action and its dialog. */
  hideOpen?: boolean
}

/**
 * A card that previews a file by type (image, PDF, spreadsheet, code or text, audio, or an icon for anything else)
 * with its name (middle-truncated, extension kept), size and modified time. Open shows a large preview in a Dialog.
 */
export function FilePreview({ file, onDownload, hideOpen, variant, className, ...props }: FilePreviewProps) {
  const kind = file.kind ?? filePreviewKind(file.name)
  const download = () => {
    if (onDownload) return onDownload(file)
    if (!file.src) return
    const a = document.createElement("a")
    a.href = file.src
    a.download = file.name
    a.click()
  }
  const meta = \`\${formatBytes(file.size)} · \${formatModified(file.modified)}\`
  return (
    <div data-slot="file-preview" className={cn(filePreviewVariants({ variant }), className)} {...props}>
      <FilePreviewThumb file={file} className="aspect-[16/10] border-b @[340px]/file:aspect-[2/1]" />
      <div className="flex items-center gap-2 py-2.5 pl-3.5 pr-2">
        <div className="min-w-0 flex-1">
          <MiddleTruncate text={file.name} className="text-[13px] font-medium leading-tight text-foreground" />
          <p className="mt-0.5 truncate text-xs tabular-nums text-muted-foreground">
            {kind === "unknown" ? "" : \`\${kindLabel[kind]} · \`}{meta}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {!hideOpen ? (
            <Dialog>
              <Button variant="ghost" size="icon-sm" aria-label={\`Open \${file.name}\`}><Expand /></Button>
              <DialogContent size="lg" aria-label={file.name}>
                {({ close }) => (
                  <>
                    <DialogHeader>
                      <DialogTitle className="flex min-w-0 items-center gap-2.5">
                        <FileIcon name={file.name} size="sm" />
                        <MiddleTruncate text={file.name} tail={8} />
                      </DialogTitle>
                      <DialogDescription>{kindLabel[kind]} · {meta}</DialogDescription>
                    </DialogHeader>
                    <FilePreviewThumb file={file} large className={cn("rounded-xl border", kind === "image" ? "aspect-[3/2]" : kind === "audio" ? "h-48" : kind === "pdf" ? "h-[min(52vh,420px)]" : kind === "unknown" ? "h-56" : "max-h-[52vh] overflow-y-auto")} />
                    <DialogFooter>
                      <Button variant="outline" onPress={close}>Close</Button>
                      <Button onPress={() => { download(); close() }}><Download /> Download</Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          ) : null}
          <Button variant="ghost" size="icon-sm" aria-label={\`Download \${file.name}\`} onPress={download}><Download /></Button>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};