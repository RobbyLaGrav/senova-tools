var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Input } from "react-aria-components"
import { FunctionSquare } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Addresses                                                           */
/* ------------------------------------------------------------------ */

/** Column index (0-based) to letters: 0 → A, 25 → Z, 26 → AA. */
export function columnName(i: number): string {
  let s = ""
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s
  return s
}

/** "B3" → { col: 1, row: 2 } (0-based), or null. */
export function parseAddress(ref: string): { col: number; row: number } | null {
  const m = /^\\$?([A-Z]+)\\$?(\\d+)$/i.exec(ref.trim())
  if (!m) return null
  let col = 0
  for (const ch of m[1]!.toUpperCase()) col = col * 26 + ch.charCodeAt(0) - 64
  return { col: col - 1, row: Number(m[2]) - 1 }
}

export const cellName = (col: number, row: number) => \`\${columnName(col)}\${row + 1}\`

/* ------------------------------------------------------------------ */
/* Formula engine                                                      */
/* ------------------------------------------------------------------ */

export type CellValue = number | string | boolean | null
/** Raw cell contents by address ("A1": "42", "B2": "=SUM(A1:A5)"). */
export type CellMap = Record<string, string>

class FormulaError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

type Token = { t: "num"; v: number } | { t: "str"; v: string } | { t: "ref"; v: string } | { t: "range"; a: string; b: string } | { t: "fn"; v: string } | { t: "op"; v: string }

function lex(src: string): Token[] {
  const out: Token[] = []
  const re = /\\s*(?:(\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?%?)|"((?:[^"]|"")*)"|(\\$?[A-Za-z]+\\$?\\d+:\\$?[A-Za-z]+\\$?\\d+)|([A-Za-z][A-Za-z0-9.]*)(?=\\s*\\()|(\\$?[A-Za-z]+\\$?\\d+)|(TRUE|FALSE)\\b|(<=|>=|<>|[-+*/^(),:<>=&]))/iy
  let pos = 0
  while (pos < src.length) {
    re.lastIndex = pos
    const m = re.exec(src)
    if (!m) {
      if (/^\\s*$/.test(src.slice(pos))) break
      throw new FormulaError("#ERROR!")
    }
    pos = re.lastIndex
    if (m[1]) out.push({ t: "num", v: m[1].endsWith("%") ? parseFloat(m[1]) / 100 : parseFloat(m[1]) })
    else if (m[2] !== undefined) out.push({ t: "str", v: m[2].replace(/""/g, '"') })
    else if (m[3]) {
      const [a, b] = m[3].split(":")
      out.push({ t: "range", a: a!.replace(/\\$/g, "").toUpperCase(), b: b!.replace(/\\$/g, "").toUpperCase() })
    } else if (m[4]) out.push({ t: "fn", v: m[4].toUpperCase() })
    else if (m[5]) out.push({ t: "ref", v: m[5].replace(/\\$/g, "").toUpperCase() })
    else if (m[6]) out.push({ t: "num", v: m[6].toUpperCase() === "TRUE" ? 1 : 0 })
    else if (m[7]) out.push({ t: "op", v: m[7] })
  }
  return out
}

type Val = CellValue | CellValue[]

const FUNCS: Record<string, (args: Val[]) => CellValue> = {
  SUM: (a) => nums(a).reduce((x, y) => x + y, 0),
  AVERAGE: (a) => {
    const n = nums(a)
    if (!n.length) throw new FormulaError("#DIV/0!")
    return n.reduce((x, y) => x + y, 0) / n.length
  },
  MIN: (a) => (nums(a).length ? Math.min(...nums(a)) : 0),
  MAX: (a) => (nums(a).length ? Math.max(...nums(a)) : 0),
  COUNT: (a) => nums(a).length,
  COUNTA: (a) => a.flat().filter((v) => v !== null && v !== "").length,
  ROUND: (a) => {
    const d = toNum(single(a[1] ?? 0))
    const f = 10 ** d
    return Math.round(toNum(single(a[0] ?? 0)) * f) / f
  },
  ABS: (a) => Math.abs(toNum(single(a[0] ?? 0))),
  IF: (a) => (truthy(single(a[0] ?? 0)) ? single(a[1] ?? true) : single(a[2] ?? false)),
}
FUNCS.AVG = FUNCS.AVERAGE!

function single(v: Val): CellValue {
  if (Array.isArray(v)) {
    if (v.length !== 1) throw new FormulaError("#VALUE!")
    return v[0]!
  }
  return v
}
function nums(args: Val[]): number[] {
  // Ranges skip text and blanks (spreadsheet semantics); direct arguments must be numbers.
  return args.flatMap((a) => (Array.isArray(a) ? a.filter((v): v is number => typeof v === "number") : [toNum(a)]))
}
function toNum(v: CellValue): number {
  if (v === null || v === "") return 0
  if (typeof v === "boolean") return v ? 1 : 0
  if (typeof v === "number") return v
  const n = Number(v)
  if (Number.isFinite(n)) return n
  throw new FormulaError("#VALUE!")
}
function truthy(v: CellValue) {
  return typeof v === "string" ? v.length > 0 : !!v
}

/** Parse a raw literal (non-formula) the way a spreadsheet does: numbers, percentages, $1,200, booleans, text. */
export function parseLiteral(raw: string): CellValue {
  const s = raw.trim()
  if (!s) return null
  const n = s.replace(/^\\$/, "").replace(/,/g, "")
  if (/^-?\\d+(\\.\\d+)?%$/.test(n)) return parseFloat(n) / 100
  if (/^-?(\\d+\\.?\\d*|\\.\\d+)(e[+-]?\\d+)?$/i.test(n)) return Number(n)
  if (/^(true|false)$/i.test(s)) return s.toLowerCase() === "true"
  return raw
}

/**
 * Evaluate every cell. Formulas start with "=" and support + − × ÷ ^, comparisons, &, ranges (A1:B5) and
 * SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, ABS, IF. Errors come back as "#DIV/0!", "#REF!", "#NAME?", "#VALUE!", "#CYCLE!".
 */
export function evaluateCells(cells: CellMap): Record<string, CellValue> {
  const out: Record<string, CellValue> = {}
  const visiting = new Set<string>()
  const get = (addr: string): CellValue => {
    if (addr in out) return out[addr]!
    const raw = cells[addr] ?? ""
    if (!raw.startsWith("=")) return (out[addr] = parseLiteral(raw))
    if (visiting.has(addr)) throw new FormulaError("#CYCLE!")
    visiting.add(addr)
    try {
      out[addr] = evalFormula(raw.slice(1), get)
    } catch (e) {
      out[addr] = e instanceof FormulaError ? e.code : "#ERROR!"
    } finally {
      visiting.delete(addr)
    }
    return out[addr]!
  }
  Object.keys(cells).forEach((a) => {
    try {
      get(a)
    } catch (e) {
      out[a] = e instanceof FormulaError ? e.code : "#ERROR!"
    }
  })
  return out
}

function evalFormula(src: string, get: (addr: string) => CellValue): CellValue {
  const toks = lex(src)
  let i = 0
  const peek = () => toks[i]
  const isOp = (v: string) => peek()?.t === "op" && (peek() as { v: string }).v === v
  const expect = (v: string) => {
    if (!isOp(v)) throw new FormulaError("#ERROR!")
    i++
  }
  const ref = (addr: string): CellValue => {
    const p = parseAddress(addr)
    if (!p) throw new FormulaError("#REF!")
    const v = get(addr)
    if (typeof v === "string" && v.startsWith("#")) throw new FormulaError(v)
    return v
  }
  const range = (a: string, b: string): CellValue[] => {
    const p = parseAddress(a)
    const q = parseAddress(b)
    if (!p || !q) throw new FormulaError("#REF!")
    const vals: CellValue[] = []
    for (let r = Math.min(p.row, q.row); r <= Math.max(p.row, q.row); r++)
      for (let c = Math.min(p.col, q.col); c <= Math.max(p.col, q.col); c++) vals.push(ref(cellName(c, r)))
    return vals
  }
  const errIf = (v: CellValue) => {
    if (typeof v === "string" && v.startsWith("#")) throw new FormulaError(v)
    return v
  }
  const compare = (): CellValue => {
    let l = concat()
    while (peek()?.t === "op" && ["=", "<>", "<", ">", "<=", ">="].includes((peek() as { v: string }).v)) {
      const op = (toks[i++] as { v: string }).v
      const r = concat()
      const a = typeof l === "string" || typeof r === "string" ? String(l ?? "") : toNum(l)
      const b = typeof l === "string" || typeof r === "string" ? String(r ?? "") : toNum(r)
      l = op === "=" ? a === b : op === "<>" ? a !== b : op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : a >= b
    }
    return l
  }
  const concat = (): CellValue => {
    let l = additive()
    while (isOp("&")) {
      i++
      l = String(l ?? "") + String(additive() ?? "")
    }
    return l
  }
  const additive = (): CellValue => {
    let l = term()
    while (isOp("+") || isOp("-")) {
      const op = (toks[i++] as { v: string }).v
      const r = term()
      l = op === "+" ? toNum(l) + toNum(r) : toNum(l) - toNum(r)
    }
    return l
  }
  const term = (): CellValue => {
    let l = power()
    while (isOp("*") || isOp("/")) {
      const op = (toks[i++] as { v: string }).v
      const r = power()
      if (op === "/" && toNum(r) === 0) throw new FormulaError("#DIV/0!")
      l = op === "*" ? toNum(l) * toNum(r) : toNum(l) / toNum(r)
    }
    return l
  }
  const power = (): CellValue => {
    const l = unary()
    if (isOp("^")) {
      i++
      return toNum(l) ** toNum(power())
    }
    return l
  }
  const unary = (): CellValue => {
    if (isOp("-")) {
      i++
      return -toNum(unary())
    }
    if (isOp("+")) {
      i++
      return toNum(unary())
    }
    return primary()
  }
  const arg = (): Val => {
    const t = peek()
    if (t?.t === "range" && (toks[i + 1]?.t !== "op" || [",", ")"].includes((toks[i + 1] as { v: string }).v))) {
      i++
      return range(t.a, t.b)
    }
    return compare()
  }
  const primary = (): CellValue => {
    const t = toks[i++]
    if (!t) throw new FormulaError("#ERROR!")
    if (t.t === "num") return t.v
    if (t.t === "str") return t.v
    if (t.t === "ref") return ref(t.v)
    if (t.t === "range") throw new FormulaError("#VALUE!")
    if (t.t === "fn") {
      const fn = FUNCS[t.v]
      if (!fn) throw new FormulaError("#NAME?")
      expect("(")
      const args: Val[] = []
      if (!isOp(")")) {
        args.push(arg())
        while (isOp(",")) {
          i++
          args.push(arg())
        }
      }
      expect(")")
      return errIf(fn(args))
    }
    if (t.v === "(") {
      const v = compare()
      expect(")")
      return v
    }
    throw new FormulaError("#ERROR!")
  }
  const v = compare()
  if (i < toks.length) throw new FormulaError("#ERROR!")
  return typeof v === "number" && !Number.isFinite(v) ? "#NUM!" : v
}

/* ------------------------------------------------------------------ */
/* Grid                                                                */
/* ------------------------------------------------------------------ */

export type ColumnFormat = "auto" | "number" | "currency" | "percent" | "text"

export interface SpreadsheetProps {
  /** Number of columns (A, B, C…). Default 6. */
  columns?: number
  /** Number of rows. Default 12. */
  rows?: number
  cells?: CellMap
  defaultCells?: CellMap
  onCellsChange?: (cells: CellMap) => void
  /** Width in px per column letter, e.g. { A: 200 }. Default 112. */
  columnWidths?: Record<string, number>
  /** Display format per column letter. Default "auto". */
  columnFormats?: Record<string, ColumnFormat>
  /** Rows (1-based) drawn bold with a top rule, e.g. totals. */
  emphasisRows?: number[]
  /** Visible height of the grid in px before it scrolls. Default 340. */
  height?: number
  isReadOnly?: boolean
  "aria-label"?: string
  className?: string
}

const ROW_H = 32
const HEAD_H = 28
const GUTTER_W = 44

const numFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const curFmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const pctFmt = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 3 })

/** Format a computed value for display. */
export function formatCell(v: CellValue, format: ColumnFormat = "auto"): string {
  if (v === null) return ""
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE"
  if (typeof v === "number") {
    if (format === "currency") return curFmt.format(v)
    if (format === "percent") return pctFmt.format(v)
    return numFmt.format(v)
  }
  return v
}

interface Sel {
  col: number
  row: number
}

/**
 * An editable spreadsheet grid with A/B/C columns, numbered rows, a formula bar and formulas (=SUM(A1:A5), =A1*B1,
 * =AVERAGE(), =IF()). Arrow keys, Enter and Tab move; type or double-click to edit; Shift+arrows or drag select a range
 * (with Sum/Average/Count in the status bar); Delete clears; ⌘C/⌘V copy and paste TSV; ⌘Z undoes.
 */
export function Spreadsheet({
  columns = 6,
  rows = 12,
  cells: cellsProp,
  defaultCells = {},
  onCellsChange,
  columnWidths = {},
  columnFormats = {},
  emphasisRows = [],
  height = 340,
  isReadOnly,
  className,
  ...props
}: SpreadsheetProps) {
  const uid = React.useId().replace(/:/g, "")
  const [internal, setInternal] = React.useState<CellMap>(defaultCells)
  const cells = cellsProp ?? internal
  const values = React.useMemo(() => evaluateCells(cells), [cells])
  const [active, setActive] = React.useState<Sel>({ col: 0, row: 0 })
  const [anchor, setAnchor] = React.useState<Sel>({ col: 0, row: 0 })
  const [editing, setEditing] = React.useState<null | { mode: "enter" | "edit"; from: "cell" | "bar" }>(null)
  const [draft, setDraft] = React.useState("")
  const history = React.useRef<CellMap[]>([])
  const future = React.useRef<CellMap[]>([])
  const gridRef = React.useRef<HTMLDivElement>(null)
  const editorRef = React.useRef<HTMLInputElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)

  const widths = Array.from({ length: columns }, (_, c) => columnWidths[columnName(c)] ?? 112)
  const lefts = widths.reduce<number[]>((acc, w, i) => [...acc, (acc[i] ?? GUTTER_W) + w], [GUTTER_W])
  const totalW = lefts[columns]!

  const commitCells = (next: CellMap) => {
    history.current.push(cells)
    if (history.current.length > 100) history.current.shift()
    future.current = []
    if (cellsProp === undefined) setInternal(next)
    onCellsChange?.(next)
  }
  const setCellsSilently = (next: CellMap) => {
    if (cellsProp === undefined) setInternal(next)
    onCellsChange?.(next)
  }

  const clamp = (s: Sel): Sel => ({ col: Math.max(0, Math.min(columns - 1, s.col)), row: Math.max(0, Math.min(rows - 1, s.row)) })
  const range = { c0: Math.min(anchor.col, active.col), c1: Math.max(anchor.col, active.col), r0: Math.min(anchor.row, active.row), r1: Math.max(anchor.row, active.row) }
  const inRange = (c: number, r: number) => c >= range.c0 && c <= range.c1 && r >= range.r0 && r <= range.r1
  const activeName = cellName(active.col, active.row)

  const scrollIntoView = (s: Sel) => {
    const sc = scrollRef.current
    if (!sc) return
    const top = HEAD_H + s.row * ROW_H
    const left = lefts[s.col]!
    if (top - HEAD_H < sc.scrollTop) sc.scrollTop = top - HEAD_H
    else if (top + ROW_H > sc.scrollTop + sc.clientHeight) sc.scrollTop = top + ROW_H - sc.clientHeight
    if (left - GUTTER_W < sc.scrollLeft) sc.scrollLeft = left - GUTTER_W
    else if (left + widths[s.col]! > sc.scrollLeft + sc.clientWidth) sc.scrollLeft = left + widths[s.col]! - sc.clientWidth
  }

  const move = (to: Sel, extend = false) => {
    const t = clamp(to)
    setActive(t)
    if (!extend) setAnchor(t)
    scrollIntoView(t)
  }

  // Set synchronously so keys typed before the editor mounts are appended, not lost.
  const editingRef = React.useRef(false)
  React.useEffect(() => {
    editingRef.current = !!editing
  }, [editing])

  const startEdit = (mode: "enter" | "edit", initial?: string, from: "cell" | "bar" = "cell") => {
    if (isReadOnly) return
    editingRef.current = true
    setDraft(initial ?? cells[activeName] ?? "")
    setEditing({ mode, from })
    if (from === "cell") requestAnimationFrame(() => {
      const el = editorRef.current
      if (!el) return
      el.focus()
      const n = el.value.length
      el.setSelectionRange(n, n)
    })
  }

  const commit = (then?: Sel) => {
    if (!editing) return
    const prev = cells[activeName] ?? ""
    if (draft !== prev) {
      const next = { ...cells }
      if (draft.trim() === "") delete next[activeName]
      else next[activeName] = draft
      commitCells(next)
    }
    setEditing(null)
    if (then) move(then)
    gridRef.current?.focus({ preventScroll: true })
  }
  const cancel = () => {
    setEditing(null)
    gridRef.current?.focus({ preventScroll: true })
  }

  const clearRange = () => {
    const next = { ...cells }
    let changed = false
    for (let r = range.r0; r <= range.r1; r++)
      for (let c = range.c0; c <= range.c1; c++) {
        const k = cellName(c, r)
        if (k in next) {
          delete next[k]
          changed = true
        }
      }
    if (changed) commitCells(next)
  }

  const undo = () => {
    const prev = history.current.pop()
    if (!prev) return
    future.current.push(cells)
    setCellsSilently(prev)
  }
  const redo = () => {
    const next = future.current.pop()
    if (!next) return
    history.current.push(cells)
    setCellsSilently(next)
  }

  const onGridKeyDown = (e: React.KeyboardEvent) => {
    // Keys from the cell editor bubble up here; the editor handles them.
    if (e.target !== e.currentTarget) return
    // Editing has started but the editor isn't focused yet: only collect typed characters.
    if (editingRef.current && e.key.length !== 1) return
    const mod = e.metaKey || e.ctrlKey
    const step = (dc: number, dr: number) => {
      e.preventDefault()
      if (mod) {
        // Jump to the edge.
        move({ col: dc ? (dc > 0 ? columns - 1 : 0) : active.col, row: dr ? (dr > 0 ? rows - 1 : 0) : active.row }, e.shiftKey)
      } else move({ col: active.col + dc, row: active.row + dr }, e.shiftKey)
    }
    switch (e.key) {
      case "ArrowUp": return step(0, -1)
      case "ArrowDown": return step(0, 1)
      case "ArrowLeft": return step(-1, 0)
      case "ArrowRight": return step(1, 0)
      case "Tab":
        e.preventDefault()
        return move({ col: active.col + (e.shiftKey ? -1 : 1), row: active.row })
      case "Enter":
        e.preventDefault()
        if (e.shiftKey) return move({ col: active.col, row: active.row - 1 })
        return startEdit("edit")
      case "F2":
        e.preventDefault()
        return startEdit("edit")
      case "Home":
        e.preventDefault()
        return move({ col: 0, row: mod ? 0 : active.row }, e.shiftKey)
      case "End":
        e.preventDefault()
        return move({ col: columns - 1, row: mod ? rows - 1 : active.row }, e.shiftKey)
      case "Escape":
        return setAnchor(active)
      case "Delete":
      case "Backspace":
        e.preventDefault()
        if (!isReadOnly) clearRange()
        return
    }
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault()
      return e.shiftKey ? redo() : undo()
    }
    if (mod && e.key.toLowerCase() === "y") {
      e.preventDefault()
      return redo()
    }
    if (mod && e.key.toLowerCase() === "a") {
      e.preventDefault()
      setAnchor({ col: 0, row: 0 })
      setActive({ col: columns - 1, row: rows - 1 })
      return
    }
    if (!mod && !e.altKey && e.key.length === 1) {
      e.preventDefault()
      if (editingRef.current) setDraft((d) => d + e.key)
      else startEdit("enter", e.key)
    }
  }

  const onEditorKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      commit({ col: active.col, row: active.row + (e.shiftKey ? -1 : 1) })
    } else if (e.key === "Tab") {
      e.preventDefault()
      commit({ col: active.col + (e.shiftKey ? -1 : 1), row: active.row })
    } else if (e.key === "Escape") {
      e.preventDefault()
      cancel()
    } else if (editing?.mode === "enter" && editing.from === "cell" && /^Arrow/.test(e.key)) {
      e.preventDefault()
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key as "ArrowUp"]!
      commit({ col: active.col + d[0]!, row: active.row + d[1]! })
    }
  }

  // While typing a formula, clicking a cell inserts its reference instead of moving.
  const wantsRef = editing && draft.startsWith("=") && /[=(,+\\-*/^:<>&]\\s*$/.test(draft)

  const onCellPointerDown = (e: React.PointerEvent, c: number, r: number) => {
    if (e.button !== 0) return
    if (wantsRef) {
      e.preventDefault()
      setDraft((d) => d + cellName(c, r))
      requestAnimationFrame(() => editorRef.current?.focus())
      return
    }
    if (editing) commit()
    e.preventDefault()
    gridRef.current?.focus({ preventScroll: true })
    if (e.shiftKey) move({ col: c, row: r }, true)
    else {
      move({ col: c, row: r })
      dragging.current = true
    }
  }

  React.useEffect(() => {
    const up = () => (dragging.current = false)
    window.addEventListener("pointerup", up)
    return () => window.removeEventListener("pointerup", up)
  }, [])

  const toTSV = () => {
    const lines: string[] = []
    for (let r = range.r0; r <= range.r1; r++) {
      const row: string[] = []
      for (let c = range.c0; c <= range.c1; c++) row.push(formatCell(values[cellName(c, r)] ?? null, "auto").replace(/,/g, ""))
      lines.push(row.join("\\t"))
    }
    return lines.join("\\n")
  }

  const onPaste = (e: React.ClipboardEvent) => {
    if (editing || isReadOnly) return
    const text = e.clipboardData.getData("text/plain")
    if (!text) return
    e.preventDefault()
    const next = { ...cells }
    text.replace(/\\r/g, "").replace(/\\n$/, "").split("\\n").forEach((line, dr) =>
      line.split("\\t").forEach((v, dc) => {
        const c = active.col + dc
        const r = active.row + dr
        if (c >= columns || r >= rows) return
        if (v === "") delete next[cellName(c, r)]
        else next[cellName(c, r)] = v
      }),
    )
    commitCells(next)
  }

  // Selection stats for the status bar.
  const selNums: number[] = []
  let selCount = 0
  for (let r = range.r0; r <= range.r1; r++)
    for (let c = range.c0; c <= range.c1; c++) {
      const v = values[cellName(c, r)]
      if (v !== null && v !== undefined && v !== "") selCount++
      if (typeof v === "number") selNums.push(v)
    }
  const multi = range.c0 !== range.c1 || range.r0 !== range.r1
  const activeValue = values[activeName] ?? null
  const fmtFor = (c: number) => columnFormats[columnName(c)] ?? "auto"

  return (
    <div data-slot="spreadsheet" className={cn("flex w-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)}>
      {/* Formula bar */}
      <div className="flex h-10 items-center gap-2 border-b bg-muted/40 px-2">
        <span className="flex h-7 w-16 shrink-0 items-center justify-center rounded-md border bg-background font-mono text-xs font-medium tabular-nums" aria-label="Selected cell">
          {multi ? \`\${cellName(range.c0, range.r0)}:\${cellName(range.c1, range.r1)}\` : activeName}
        </span>
        <FunctionSquare aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <Input
          aria-label={\`Contents of \${activeName}\`}
          readOnly={isReadOnly}
          value={editing ? draft : cells[activeName] ?? ""}
          onFocus={() => {
            if (!editing) startEdit("edit", undefined, "bar")
          }}
          onChange={(e) => {
            if (!editing) startEdit("edit", e.target.value, "bar")
            setDraft(e.target.value)
          }}
          onBlur={() => {
            if (editing?.from === "bar") commit()
          }}
          onKeyDown={onEditorKeyDown}
          className="h-7 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 font-mono text-xs outline-none transition-colors data-[focused]:border-ring data-[focused]:bg-background"
        />
      </div>

      {/* Grid */}
      <div ref={scrollRef} className="relative overflow-auto [scrollbar-width:thin]" style={{ maxHeight: height }}>
        <div
          ref={gridRef}
          role="grid"
          tabIndex={0}
          aria-label={props["aria-label"] ?? "Spreadsheet"}
          aria-rowcount={rows + 1}
          aria-colcount={columns + 1}
          aria-multiselectable
          aria-activedescendant={\`\${uid}-\${activeName}\`}
          aria-readonly={isReadOnly || undefined}
          onKeyDown={onGridKeyDown}
          onCopy={(e) => {
            if (editing) return
            e.preventDefault()
            e.clipboardData.setData("text/plain", toTSV())
          }}
          onCut={(e) => {
            if (editing || isReadOnly) return
            e.preventDefault()
            e.clipboardData.setData("text/plain", toTSV())
            clearRange()
          }}
          onPaste={onPaste}
          onDoubleClick={() => startEdit("edit")}
          className="relative outline-none [&:focus-visible_[data-active]]:ring-ring"
          style={{ width: totalW, height: HEAD_H + rows * ROW_H }}
        >
          {/* Column headers */}
          <div role="row" aria-rowindex={1} className="sticky top-0 z-[3] flex" style={{ height: HEAD_H }}>
            <div role="columnheader" aria-label="Row numbers" className="sticky left-0 z-[1] border-b border-r bg-muted" style={{ width: GUTTER_W }} />
            {widths.map((w, c) => (
              <div
                key={c}
                role="columnheader"
                aria-colindex={c + 2}
                className={cn("flex items-center justify-center border-b border-r bg-muted text-[11px] font-medium text-muted-foreground transition-colors", c >= range.c0 && c <= range.c1 && "bg-primary/10 text-primary")}
                style={{ width: w }}
              >
                {columnName(c)}
              </div>
            ))}
          </div>
          {Array.from({ length: rows }, (_, r) => {
            const strong = emphasisRows.includes(r + 1)
            return (
              <div key={r} role="row" aria-rowindex={r + 2} className="flex" style={{ height: ROW_H }}>
                <div
                  role="rowheader"
                  className={cn("sticky left-0 z-[2] flex items-center justify-center border-b border-r bg-muted text-[11px] tabular-nums text-muted-foreground transition-colors", r >= range.r0 && r <= range.r1 && "bg-primary/10 text-primary")}
                  style={{ width: GUTTER_W }}
                >
                  {r + 1}
                </div>
                {widths.map((w, c) => {
                  const name = cellName(c, r)
                  const v = values[name] ?? null
                  const isErr = typeof v === "string" && v.startsWith("#")
                  // A typed percentage keeps showing as one whatever the column format.
                  const fmt = /%\\s*$/.test(cells[name] ?? "") ? "percent" : fmtFor(c)
                  const right = typeof v === "number" || typeof v === "boolean" || isErr
                  const sel = inRange(c, r)
                  return (
                    <div
                      key={c}
                      id={\`\${uid}-\${name}\`}
                      role="gridcell"
                      aria-colindex={c + 2}
                      aria-selected={sel}
                      aria-label={\`\${name}\${cells[name]?.startsWith("=") ? \`, formula \${cells[name]}\` : ""}\`}
                      onPointerDown={(e) => onCellPointerDown(e, c, r)}
                      onPointerEnter={(e) => {
                        if (dragging.current && e.buttons === 1) move({ col: c, row: r }, true)
                      }}
                      className={cn(
                        "flex items-center overflow-hidden whitespace-nowrap border-b border-r px-2 text-[13px] tabular-nums",
                        right ? "justify-end" : "justify-start",
                        sel && multi && "bg-primary/[0.07]",
                        strong && "border-t-foreground/20 font-semibold",
                        strong && "border-t",
                        isErr && "font-medium text-destructive",
                        fmt === "text" && "justify-start",
                      )}
                      style={{ width: w }}
                    >
                      <span className="truncate">{fmt === "text" && typeof v === "number" ? String(v) : formatCell(v, fmt)}</span>
                    </div>
                  )
                })}
              </div>
            )
          })}

          {/* Range outline and active cell */}
          <div
            aria-hidden
            className="pointer-events-none absolute z-[1] border border-primary/70 transition-[left,top,width,height] duration-75"
            style={{ left: lefts[range.c0], top: HEAD_H + range.r0 * ROW_H, width: lefts[range.c1 + 1]! - lefts[range.c0]! + 1, height: (range.r1 - range.r0 + 1) * ROW_H + 1, display: multi ? undefined : "none" }}
          />
          <div
            aria-hidden
            data-active
            className="pointer-events-none absolute z-[1] rounded-[2px] ring-2 ring-primary transition-[left,top,width] duration-75"
            style={{ left: lefts[active.col], top: HEAD_H + active.row * ROW_H, width: widths[active.col]! + 1, height: ROW_H + 1 }}
          >
            <span className="absolute -bottom-[3px] -right-[3px] size-[7px] border border-background bg-primary" />
          </div>
          {editing?.from === "cell" ? (
            <input
              ref={editorRef}
              aria-label={\`Edit \${activeName}\`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onEditorKeyDown}
              onBlur={(e) => {
                // Clicking a cell to insert a reference keeps editing.
                if (wantsRef && gridRef.current?.contains(e.relatedTarget as Node | null)) return
                commit()
              }}
              className="absolute z-[4] rounded-[2px] bg-background px-2 font-mono text-[13px] shadow-lg outline-none ring-2 ring-primary"
              style={{ left: lefts[active.col], top: HEAD_H + active.row * ROW_H, minWidth: widths[active.col]! + 1, width: Math.max(widths[active.col]! + 1, draft.length * 8 + 24), height: ROW_H + 1 }}
            />
          ) : null}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex h-8 items-center justify-between gap-3 border-t bg-muted/30 px-3 text-[11px] tabular-nums text-muted-foreground" aria-live="polite">
        <span className="truncate">
          {editing ? (
            draft.startsWith("=") ? "Editing formula · click a cell to insert its reference · Enter to confirm" : "Editing · Enter to confirm, Esc to cancel"
          ) : cells[activeName]?.startsWith("=") ? (
            <>
              <span className="font-mono">{cells[activeName]}</span> = {formatCell(activeValue, fmtFor(active.col))}
            </>
          ) : (
            "Type to edit · Enter or double-click to change · Shift+arrows to select"
          )}
        </span>
        {multi && selNums.length ? (
          <span className="flex shrink-0 gap-3">
            <span>Sum <b className="font-medium text-foreground">{numFmt.format(selNums.reduce((a, b) => a + b, 0))}</b></span>
            <span>Average <b className="font-medium text-foreground">{numFmt.format(selNums.reduce((a, b) => a + b, 0) / selNums.length)}</b></span>
            <span>Count <b className="font-medium text-foreground">{selCount}</b></span>
          </span>
        ) : null}
      </div>
    </div>
  )
}
`;export{e as default};