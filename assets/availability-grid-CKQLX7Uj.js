var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ListBox as AriaListBox, ListBoxItem as AriaListBoxItem, type Selection } from "react-aria-components"
import { cn } from "@/lib/utils"

export interface AvailabilityGridProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Column labels, short form. Default Mon to Sun. */
  days?: string[]
  /** First hour shown (0-23). Default 7. */
  startHour?: number
  /** Hour the last slot ends (1-24). Default 20. */
  endHour?: number
  /** Slot length in minutes: 60 or 30. Default 60. */
  slotMinutes?: 30 | 60
  /** Controlled painted cells as "day-slot" keys (e.g. "0-2" is Monday, third slot). Pair with \`onChange\`. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  /** 12-hour labels (9am) instead of 24-hour (9:00). */
  hour12?: boolean
  "aria-label"?: string
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const LONG: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" }

/** Format minutes after midnight as "9:00" or "9am". */
export function formatMinutes(min: number, hour12 = false) {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  if (!hour12) return \`\${h}:\${String(m).padStart(2, "0")}\`
  const hh = h % 12 || 12
  return \`\${hh}\${m ? \`:\${String(m).padStart(2, "0")}\` : ""}\${h < 12 ? "am" : "pm"}\`
}

/**
 * Turn painted keys into a short summary like "Mon–Fri 9:00–17:00 · Sat 10:00–14:00".
 * Consecutive days with identical ranges are merged.
 */
export function summarizeAvailability(keys: Iterable<string>, { days = DAYS, startHour = 7, slotMinutes = 60, hour12 = false }: { days?: string[]; startHour?: number; slotMinutes?: number; hour12?: boolean } = {}) {
  const set = new Set(keys)
  const perDay = days.map((_, d) => {
    const slots = [...set].filter((k) => k.startsWith(\`\${d}-\`)).map((k) => Number(k.split("-")[1])).sort((a, b) => a - b)
    const ranges: [number, number][] = []
    for (const s of slots) {
      const last = ranges[ranges.length - 1]
      if (last && last[1] === s) last[1] = s + 1
      else ranges.push([s, s + 1])
    }
    return ranges.map(([a, b]) => \`\${formatMinutes(startHour * 60 + a * slotMinutes, hour12)}–\${formatMinutes(startHour * 60 + b * slotMinutes, hour12)}\`).join(", ")
  })
  const parts: string[] = []
  let i = 0
  while (i < days.length) {
    if (!perDay[i]) { i++; continue }
    let j = i
    while (j + 1 < days.length && perDay[j + 1] === perDay[i]) j++
    parts.push(\`\${j > i ? \`\${days[i]}–\${days[j]}\` : days[i]} \${perDay[i]}\`)
    i = j + 1
  }
  return parts.join(" · ")
}

/**
 * A weekly availability painter. Drag across the days × hours grid to paint time (start on a painted cell to erase);
 * drags paint a rectangle. From the keyboard, arrow keys move, Space toggles a slot, Shift+arrows extend and ⌘/Ctrl+A
 * selects all. Values are "day-slot" keys; use \`summarizeAvailability\` for a readable label.
 */
export function AvailabilityGrid({
  days = DAYS,
  startHour = 7,
  endHour = 20,
  slotMinutes = 60,
  value,
  defaultValue = [],
  onChange,
  hour12,
  className,
  ...props
}: AvailabilityGridProps) {
  const [inner, setInner] = React.useState<string[]>(defaultValue)
  const keys = value ?? inner
  const selected = React.useMemo(() => new Set(keys), [keys])
  const rows = Math.max(1, ((endHour - startHour) * 60) / slotMinutes)
  const items = React.useMemo(() => {
    const out: { id: string; d: number; s: number; label: string }[] = []
    for (let s = 0; s < rows; s++) for (let d = 0; d < days.length; d++) {
      const from = startHour * 60 + s * slotMinutes
      out.push({ id: \`\${d}-\${s}\`, d, s, label: \`\${LONG[days[d]!] ?? days[d]} \${formatMinutes(from, hour12)} to \${formatMinutes(from + slotMinutes, hour12)}\` })
    }
    return out
  }, [rows, days, startHour, slotMinutes, hour12])

  const set = (next: Set<string>) => {
    const arr = items.filter((i) => next.has(i.id)).map((i) => i.id)
    if (value === undefined) setInner(arr)
    onChange?.(arr)
  }
  const setRef = React.useRef(set)
  setRef.current = set

  const drag = React.useRef<{ anchor: [number, number]; mode: boolean; base: Set<string>; last: string } | null>(null)
  const [dragging, setDragging] = React.useState(false)

  const cellAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-cell]")
    return el?.dataset.cell ?? null
  }
  const paintTo = (key: string) => {
    const g = drag.current
    if (!g || g.last === key) return
    g.last = key
    const [d1, s1] = key.split("-").map(Number) as [number, number]
    const [d0, s0] = g.anchor
    const next = new Set(g.base)
    for (let d = Math.min(d0, d1); d <= Math.max(d0, d1); d++) for (let s = Math.min(s0, s1); s <= Math.max(s0, s1); s++) {
      if (g.mode) next.add(\`\${d}-\${s}\`)
      else next.delete(\`\${d}-\${s}\`)
    }
    setRef.current(next)
  }

  React.useEffect(() => {
    if (!dragging) return
    const move = (e: PointerEvent) => { const k = cellAt(e.clientX, e.clientY); if (k) paintTo(k) }
    const up = () => { drag.current = null; setDragging(false) }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up) }
  }, [dragging])

  const onPointerDownCapture = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    const key = (e.target as HTMLElement).closest<HTMLElement>("[data-cell]")?.dataset.cell
    if (!key) return
    // Take over from the listbox's press handling: a drag paints a rectangle instead of toggling one cell.
    e.stopPropagation()
    e.preventDefault()
    const [d, s] = key.split("-").map(Number) as [number, number]
    drag.current = { anchor: [d, s], mode: !selected.has(key), base: new Set(selected), last: "" }
    setDragging(true)
    paintTo(key)
  }

  const onSelectionChange = (sel: Selection) => set(sel === "all" ? new Set(items.map((i) => i.id)) : new Set([...sel].map(String)))
  const cols = \`3.25rem repeat(\${days.length}, minmax(0, 1fr))\`
  const rowH = slotMinutes === 30 ? "h-4" : "h-7"
  const labelEvery = slotMinutes === 30 ? 2 : 1

  return (
    <div className={cn("w-full select-none", className)} {...props}>
      <div className="grid pb-1.5" style={{ gridTemplateColumns: cols }}>
        <span />
        {days.map((d) => <span key={d} className="text-center text-xs font-medium text-muted-foreground">{d}</span>)}
      </div>
      <div className="grid" style={{ gridTemplateColumns: "3.25rem minmax(0, 1fr)" }}>
        <div aria-hidden className="flex flex-col">
          {Array.from({ length: rows }, (_, s) => (
            <span key={s} className={cn(rowH, "relative pr-2 text-right text-[10.5px] tabular-nums text-muted-foreground")}>
              {s % labelEvery === 0 ? <span className="absolute -top-1.5 right-2">{formatMinutes(startHour * 60 + s * slotMinutes, hour12)}</span> : null}
            </span>
          ))}
        </div>
        <div onPointerDownCapture={onPointerDownCapture} className="touch-none">
          <AriaListBox
            aria-label={props["aria-label"] ?? "Weekly availability"}
            layout="grid"
            selectionMode="multiple"
            selectionBehavior="toggle"
            selectedKeys={selected}
            onSelectionChange={onSelectionChange}
            items={items}
            style={{ gridTemplateColumns: \`repeat(\${days.length}, minmax(0, 1fr))\` }}
            className={cn("grid gap-px overflow-hidden rounded-lg border bg-border outline-none", dragging && "cursor-crosshair")}
          >
            {(item) => {
              return (
                <AriaListBoxItem
                  id={item.id}
                  textValue={item.label}
                  className={cn(
                    rowH,
                    "relative cursor-pointer bg-card outline-none transition-colors duration-100",
                    "data-[hovered]:bg-primary/10",
                    "data-[selected]:bg-primary/85 data-[selected]:data-[hovered]:bg-primary/75",
                    "data-[focus-visible]:z-10 data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
                    item.s % labelEvery === 0 && item.s > 0 && "shadow-[inset_0_1px_0_var(--color-border)]",
                  )}
                >
                  <span data-cell={item.id} className="absolute inset-0" />
                </AriaListBoxItem>
              )
            }}
          </AriaListBox>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};