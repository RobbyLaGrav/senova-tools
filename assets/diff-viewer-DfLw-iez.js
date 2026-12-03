var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButtonGroup, ToggleButton, Button as AriaButton } from "react-aria-components"
import { ChevronsUpDown, FileDiff } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { tokenize, tokenLines, TokenLine, type CodeLanguage, type Token } from "@/components/ui/code-block"

export type DiffOp = "equal" | "add" | "remove"
export interface DiffLine {
  op: DiffOp
  text: string
  /** 1-based line number in the old text (equal/remove). */
  oldNo?: number
  /** 1-based line number in the new text (equal/add). */
  newNo?: number
}

/** Line diff via longest common subsequence. O(n·m); fine for files up to a few thousand lines. */
export function diffLines(oldText: string, newText: string): DiffLine[] {
  const a = oldText.replace(/\\n$/, "").split("\\n")
  const b = newText.replace(/\\n$/, "").split("\\n")
  const n = a.length
  const m = b.length
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const out: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push({ op: "equal", text: a[i], oldNo: i + 1, newNo: j + 1 }); i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ op: "remove", text: a[i], oldNo: i + 1 }); i++ }
    else { out.push({ op: "add", text: b[j], newNo: j + 1 }); j++ }
  }
  while (i < n) { out.push({ op: "remove", text: a[i], oldNo: i + 1 }); i++ }
  while (j < m) { out.push({ op: "add", text: b[j], newNo: j + 1 }); j++ }
  return out
}

type Row = { kind: "line"; line: DiffLine } | { kind: "fold"; id: number; lines: DiffLine[] }

function foldRows(lines: DiffLine[], context: number, open: Set<number>): Row[] {
  const rows: Row[] = []
  let k = 0
  while (k < lines.length) {
    if (lines[k].op !== "equal") { rows.push({ kind: "line", line: lines[k] }); k++; continue }
    let end = k
    while (end < lines.length && lines[end].op === "equal") end++
    const run = lines.slice(k, end)
    const head = k === 0 ? 0 : context
    const tail = end === lines.length ? 0 : context
    if (run.length > head + tail + 2 && !open.has(k)) {
      run.slice(0, head).forEach((l) => rows.push({ kind: "line", line: l }))
      rows.push({ kind: "fold", id: k, lines: run.slice(head, run.length - tail) })
      run.slice(run.length - tail).forEach((l) => rows.push({ kind: "line", line: l }))
    } else run.forEach((l) => rows.push({ kind: "line", line: l }))
    k = end
  }
  return rows
}

const rowTone: Record<DiffOp, string> = {
  equal: "",
  add: "bg-success/[0.09]",
  remove: "bg-destructive/[0.08]",
}
const gutterTone: Record<DiffOp, string> = {
  equal: "text-muted-foreground/50",
  add: "bg-success/[0.12] text-success/80",
  remove: "bg-destructive/[0.1] text-destructive/80",
}

export interface DiffViewerProps extends Omit<React.ComponentProps<"div">, "children"> {
  oldValue: string
  newValue: string
  /** File name shown in the header. */
  filename?: string
  /** Enable token colouring. */
  language?: CodeLanguage
  mode?: "unified" | "split"
  defaultMode?: "unified" | "split"
  onModeChange?: (mode: "unified" | "split") => void
  /** Unchanged lines kept around each change; the rest fold into an expander. Default 3. */
  context?: number
  /** Hide the unified/split switch. */
  hideModeToggle?: boolean
  maxHeight?: number | string
}

/**
 * Line diff of two strings (small built-in LCS) in unified or split view, with +/- counts, folded unchanged regions
 * and optional token colouring. Use for config changes, audit logs and code review UIs.
 */
export function DiffViewer({ oldValue, newValue, filename, language, mode: modeProp, defaultMode = "unified", onModeChange, context = 3, hideModeToggle, maxHeight, className, ...props }: DiffViewerProps) {
  const [innerMode, setInnerMode] = React.useState(defaultMode)
  const mode = modeProp ?? innerMode
  const setMode = (m: "unified" | "split") => { setInnerMode(m); onModeChange?.(m) }
  const [open, setOpen] = React.useState<Set<number>>(new Set())
  const lines = React.useMemo(() => diffLines(oldValue, newValue), [oldValue, newValue])
  const oldTok = React.useMemo(() => (language ? tokenLines(tokenize(oldValue, language)) : null), [oldValue, language])
  const newTok = React.useMemo(() => (language ? tokenLines(tokenize(newValue, language)) : null), [newValue, language])
  const rows = React.useMemo(() => foldRows(lines, context, open), [lines, context, open])
  const adds = lines.filter((l) => l.op === "add").length
  const dels = lines.filter((l) => l.op === "remove").length

  const content = (l: DiffLine): React.ReactNode => {
    const toks: Token[] | undefined = l.op === "add" ? newTok?.[l.newNo! - 1] : oldTok?.[l.oldNo! - 1]
    return toks ? <TokenLine tokens={toks} /> : l.text || "​"
  }
  const sign = (op: DiffOp) => (op === "add" ? "+" : op === "remove" ? "−" : " ")
  const fold = (r: Extract<Row, { kind: "fold" }>, span: number) => (
    <tr key={\`f\${r.id}\`}>
      <td colSpan={span} className="border-y border-dashed bg-muted/40 p-0">
        <AriaButton
          onPress={() => setOpen((s) => new Set(s).add(r.id))}
          className="flex w-full items-center gap-2 px-3 py-1 text-xs text-muted-foreground outline-none data-[hovered]:bg-muted data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
        >
          <ChevronsUpDown className="size-3.5" /> Show {r.lines.length} unchanged lines
        </AriaButton>
      </td>
    </tr>
  )

  // Split view: pair consecutive remove/add runs side by side.
  const splitRows = React.useMemo(() => {
    const out: (Row | { kind: "pair"; left?: DiffLine; right?: DiffLine })[] = []
    let k = 0
    while (k < rows.length) {
      const r = rows[k]
      if (r.kind === "fold") { out.push(r); k++; continue }
      if (r.line.op === "equal") { out.push({ kind: "pair", left: r.line, right: r.line }); k++; continue }
      const rem: DiffLine[] = []
      const add: DiffLine[] = []
      while (k < rows.length && rows[k].kind === "line" && (rows[k] as { line: DiffLine }).line.op === "remove") { rem.push((rows[k] as { line: DiffLine }).line); k++ }
      while (k < rows.length && rows[k].kind === "line" && (rows[k] as { line: DiffLine }).line.op === "add") { add.push((rows[k] as { line: DiffLine }).line); k++ }
      for (let x = 0; x < Math.max(rem.length, add.length); x++) out.push({ kind: "pair", left: rem[x], right: add[x] })
    }
    return out
  }, [rows])

  const cellNo = "w-10 select-none border-r border-border/60 px-2 text-right align-top tabular-nums"
  const cellCode = "whitespace-pre px-3 align-top"

  return (
    <div data-slot="diff-viewer" className={cn("overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b bg-muted/50 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <FileDiff aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 break-all font-mono text-[13px] font-medium">{filename ?? "Changes"}</span>
          <span className="shrink-0 font-mono text-xs font-medium text-success">+{adds}</span>
          <span className="shrink-0 font-mono text-xs font-medium text-destructive">−{dels}</span>
          <span aria-hidden className="hidden shrink-0 gap-px sm:flex">
            {Array.from({ length: 5 }, (_, i) => {
              const total = adds + dels || 1
              const g = Math.round((adds / total) * 5)
              return <span key={i} className={cn("size-2 rounded-[2px]", i < g ? "bg-success" : adds + dels ? "bg-destructive" : "bg-muted-foreground/25")} />
            })}
          </span>
        </div>
        {!hideModeToggle ? (
          <ToggleButtonGroup
            aria-label="Diff view"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[mode]}
            onSelectionChange={(keys) => { const k = [...keys][0]; if (k) setMode(k as "unified" | "split") }}
            className="flex rounded-lg bg-muted p-0.5"
          >
            {(["unified", "split"] as const).map((m) => (
              <ToggleButton
                key={m}
                id={m}
                className="h-7 rounded-md px-2.5 text-xs font-medium capitalize text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                {m}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        ) : null}
      </div>
      <div className="overflow-auto [scrollbar-width:thin]" style={{ maxHeight }}>
        {/* Split view: fixed layout so both sides stay half the width however long a line is; long lines wrap. */}
        <table className={cn("w-full border-collapse font-mono text-[12.5px] leading-6", mode === "split" && "table-fixed")}>
          <caption className="sr-only">{\`Diff of \${filename ?? "file"}: \${adds} additions, \${dels} deletions\`}</caption>
          {mode === "split" ? (
            <colgroup>
              <col className="w-10" />
              <col />
              <col className="w-10" />
              <col />
            </colgroup>
          ) : null}
          <tbody>
            {mode === "unified"
              ? rows.map((r, i) =>
                  r.kind === "fold" ? (
                    fold(r, 4)
                  ) : (
                    <tr key={i} className={rowTone[r.line.op]}>
                      <td className={cn(cellNo, gutterTone[r.line.op])}>{r.line.oldNo ?? ""}</td>
                      <td className={cn(cellNo, gutterTone[r.line.op])}>{r.line.newNo ?? ""}</td>
                      <td aria-hidden className={cn("w-5 select-none pl-2 text-center", r.line.op === "add" ? "text-success" : r.line.op === "remove" ? "text-destructive" : "text-transparent")}>{sign(r.line.op)}</td>
                      <td className={cellCode}>
                        <span className="sr-only">{r.line.op === "add" ? "added: " : r.line.op === "remove" ? "removed: " : ""}</span>
                        {content(r.line)}
                      </td>
                    </tr>
                  ),
                )
              : splitRows.map((r, i) =>
                  r.kind === "fold" ? (
                    fold(r, 4)
                  ) : r.kind === "pair" ? (
                    <tr key={i}>
                      <td className={cn(cellNo, r.left ? gutterTone[r.left.op] : "bg-muted/40")}>{r.left?.oldNo ?? ""}</td>
                      <td className={cn(cellCode, "w-1/2 whitespace-pre-wrap [overflow-wrap:anywhere] border-r", r.left ? rowTone[r.left.op] : "bg-muted/40")}>
                        {r.left ? <>{r.left.op === "remove" ? <span className="sr-only">removed: </span> : null}{content(r.left)}</> : null}
                      </td>
                      <td className={cn(cellNo, r.right ? gutterTone[r.right.op] : "bg-muted/40")}>{r.right?.newNo ?? ""}</td>
                      <td className={cn(cellCode, "w-1/2 whitespace-pre-wrap [overflow-wrap:anywhere]", r.right ? rowTone[r.right.op] : "bg-muted/40")}>
                        {r.right ? <>{r.right.op === "add" ? <span className="sr-only">added: </span> : null}{content(r.right)}</> : null}
                      </td>
                    </tr>
                  ) : null,
                )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
`;export{e as default};