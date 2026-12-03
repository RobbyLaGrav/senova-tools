var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, ProgressBar } from "react-aria-components"
import { AlertCircle, CheckCircle2, File, FileArchive, FileAudio, FileCode, FileImage, FileSpreadsheet, FileText, FileVideo, Presentation, RotateCw, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/** Human-readable size: 1536 → "1.5 KB". */
export function formatBytes(bytes: number, decimals = 1) {
  if (!bytes) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return \`\${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : decimals).replace(/\\.0$/, "")} \${units[i]}\`
}

const kinds = [
  { re: /\\.(png|jpe?g|gif|webp|svg|avif|heic)$/i, Icon: FileImage, cls: "bg-chart-2/12 text-chart-2", label: "Image" },
  { re: /\\.(mp4|mov|webm|mkv)$/i, Icon: FileVideo, cls: "bg-chart-5/12 text-chart-5", label: "Video" },
  { re: /\\.(mp3|wav|m4a|flac)$/i, Icon: FileAudio, cls: "bg-chart-5/12 text-chart-5", label: "Audio" },
  { re: /\\.(xlsx?|csv|numbers|tsv)$/i, Icon: FileSpreadsheet, cls: "bg-success/12 text-success", label: "Spreadsheet" },
  { re: /\\.(pptx?|key)$/i, Icon: Presentation, cls: "bg-chart-4/15 text-warning-foreground dark:text-chart-4", label: "Slides" },
  { re: /\\.(zip|rar|7z|tar|gz)$/i, Icon: FileArchive, cls: "bg-muted text-muted-foreground", label: "Archive" },
  { re: /\\.(js|ts|tsx|jsx|json|py|go|rs|html|css|md)$/i, Icon: FileCode, cls: "bg-info/12 text-info", label: "Code" },
  { re: /\\.(pdf)$/i, Icon: FileText, cls: "bg-destructive/10 text-destructive", label: "PDF" },
  { re: /\\.(docx?|txt|rtf|pages)$/i, Icon: FileText, cls: "bg-info/12 text-info", label: "Document" },
]

/** Coloured file-type tile chosen from the file extension. */
export function FileIcon({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const k = kinds.find((x) => x.re.test(name))
  const Icon = k?.Icon ?? File
  const ext = name.includes(".") ? name.split(".").pop()!.toUpperCase().slice(0, 4) : ""
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-lg",
        size === "sm" ? "size-8 [&_svg]:size-4" : size === "lg" ? "size-12 [&_svg]:size-6" : "size-10 [&_svg]:size-5",
        k?.cls ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      <Icon />
      {size !== "sm" && ext ? <span className="absolute -bottom-1 -right-1 rounded-[4px] border bg-card px-1 font-mono text-[8px] font-bold leading-3 text-foreground/70">{ext}</span> : null}
    </span>
  )
}

export interface FileItemProps extends Omit<React.ComponentProps<"div">, "children"> {
  name: string
  /** Size in bytes. */
  size?: number
  status?: "uploading" | "complete" | "error"
  /** 0–100 while uploading. */
  progress?: number
  /** Error text when status is "error". */
  error?: React.ReactNode
  /** Extra text after the size, e.g. "Uploaded by Maya". */
  meta?: React.ReactNode
  /** Custom trailing actions (download, menu). */
  actions?: React.ReactNode
  onRemove?: () => void
  onRetry?: () => void
}

/** Attachment row: file-type icon, name, size, upload progress or error, and actions (remove/retry). */
export function FileItem({ name, size, status = "complete", progress = 0, error, meta, actions, onRemove, onRetry, className, ...props }: FileItemProps) {
  const uploading = status === "uploading"
  const failed = status === "error"
  const iconBtn = "flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-4"
  return (
    <div
      data-slot="file-item"
      className={cn("flex items-center gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs", failed && "border-destructive/30 bg-destructive/[0.03]", className)}
      {...props}
    >
      <FileIcon name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium">{name}</p>
          {status === "complete" ? <CheckCircle2 aria-label="Uploaded" className="size-3.5 shrink-0 text-success" /> : null}
        </div>
        {uploading ? (
          <ProgressBar aria-label={\`Uploading \${name}\`} value={progress} className="mt-1.5 flex items-center gap-2">
            {({ percentage }) => (
              <>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: \`\${percentage}%\` }} />
                </div>
                <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{Math.round(percentage ?? 0)}%</span>
              </>
            )}
          </ProgressBar>
        ) : (
          <p className={cn("mt-0.5 flex items-center gap-1.5 truncate text-xs", failed ? "text-destructive" : "text-muted-foreground")}>
            {failed ? <AlertCircle aria-hidden className="size-3 shrink-0" /> : null}
            {failed ? error ?? "Upload failed" : [size != null ? formatBytes(size) : null, meta].filter(Boolean).map((x, i) => <React.Fragment key={i}>{i > 0 ? " · " : null}{x}</React.Fragment>)}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {actions}
        {failed && onRetry ? <AriaButton aria-label={\`Retry \${name}\`} onPress={onRetry} className={iconBtn}><RotateCw /></AriaButton> : null}
        {onRemove ? <AriaButton aria-label={uploading ? \`Cancel \${name}\` : \`Remove \${name}\`} onPress={onRemove} className={iconBtn}><X /></AriaButton> : null}
      </div>
    </div>
  )
}
`;export{e as default};