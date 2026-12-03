var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowDown, ArrowUp, ChevronDown, Plus, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { SortableList } from "@/components/ui/sortable-list"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"

export interface SortField {
  id: string
  label: string
  /** Picks the direction wording: A → Z, 1 → 9, Oldest → Newest. Default "text". */
  type?: "text" | "number" | "date"
}

export interface SortRule {
  id: string
  field: string
  direction: "asc" | "desc"
}

export interface SortBuilderProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  fields: SortField[]
  value?: SortRule[]
  defaultValue?: SortRule[]
  onChange?: (rules: SortRule[]) => void
  /** Most sort levels allowed. Default: one per field. */
  maxRules?: number
}

const WORDS = {
  text: { asc: "A → Z", desc: "Z → A" },
  number: { asc: "Low → High", desc: "High → Low" },
  date: { asc: "Oldest first", desc: "Newest first" },
}

/** Sort an array by a list of rules (first rule wins, later rules break ties). Strings compare with Intl.Collator. */
export function applySort<T extends Record<string, unknown>>(rows: T[], rules: SortRule[]): T[] {
  const coll = new Intl.Collator("en", { numeric: true, sensitivity: "base" })
  return [...rows].sort((a, b) => {
    for (const r of rules) {
      const x = a[r.field], y = b[r.field]
      const c = typeof x === "number" && typeof y === "number" ? x - y : coll.compare(String(x ?? ""), String(y ?? ""))
      if (c !== 0) return r.direction === "asc" ? c : -c
    }
    return 0
  })
}

const uid = () => Math.random().toString(36).slice(2, 9)

/**
 * A multi-column sort list: each level picks a field and a direction (toggle with one press, worded for the field type),
 * levels reorder by dragging the handle or from the keyboard (focus the handle, Enter, arrows, Enter), and an
 * "Add sort" menu offers only unused fields. Apply it with \`applySort(rows, rules)\`.
 */
export function SortBuilder({ fields, value, defaultValue = [], onChange, maxRules = fields.length, className, ...props }: SortBuilderProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const rules = value ?? inner
  const commit = (next: SortRule[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  const used = new Set(rules.map((r) => r.field))
  const free = fields.filter((f) => !used.has(f.id))
  const label = (id: string) => fields.find((f) => f.id === id)?.label ?? id
  const patch = (id: string, p: Partial<SortRule>) => commit(rules.map((r) => (r.id === id ? { ...r, ...p } : r)))

  return (
    <div className={cn("flex w-full flex-col gap-2", className)} {...props}>
      {rules.length ? (
        <SortableList
          aria-label="Sort order"
          items={rules}
          onItemsChange={commit}
          getTextValue={(r) => \`\${label(r.field)}, \${r.direction === "asc" ? "ascending" : "descending"}\`}
          renderItem={(r, i) => {
            const f = fields.find((x) => x.id === r.field)
            const words = WORDS[f?.type ?? "text"]
            return (
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
                <span className="w-14 shrink-0 text-xs font-medium text-muted-foreground">{i === 0 ? "Sort by" : "then by"}</span>
                <Select
                  aria-label={\`Sort level \${i + 1} field\`}
                  selectedKey={r.field}
                  onSelectionChange={(k) => k && patch(r.id, { field: String(k) })}
                  className="w-36 max-w-full"
                >
                  {fields.filter((x) => x.id === r.field || !used.has(x.id)).map((x) => <SelectItem key={x.id} id={x.id}>{x.label}</SelectItem>)}
                </Select>
                <span className="flex flex-1 items-center gap-3">
                <AriaButton
                  aria-label={\`\${label(r.field)}: \${r.direction === "asc" ? "ascending" : "descending"}. Press to reverse\`}
                  onPress={() => patch(r.id, { direction: r.direction === "asc" ? "desc" : "asc" })}
                  className={cn(
                    "inline-flex h-9 min-w-36 cursor-default whitespace-nowrap items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-[background-color,transform]",
                    "data-[hovered]:bg-accent data-[pressed]:scale-[0.97] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
                  )}
                >
                  <span key={r.direction} className="flex size-5 items-center justify-center rounded bg-primary/10 text-primary animate-zoom-in">
                    {r.direction === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                  </span>
                  {words[r.direction]}
                </AriaButton>
                <AriaButton
                  aria-label={\`Remove sort by \${label(r.field)}\`}
                  onPress={() => commit(rules.filter((x) => x.id !== r.id))}
                  className="ml-auto flex size-8 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <X className="size-4" />
                </AriaButton>
                </span>
              </div>
            )
          }}
        />
      ) : (
        <p className="rounded-xl border border-dashed px-4 py-5 text-center text-sm text-muted-foreground">No sorting. Rows keep their original order.</p>
      )}
      <div className="flex items-center gap-2">
        <MenuTrigger>
          <Button size="sm" variant="ghost" isDisabled={!free.length || rules.length >= maxRules}><Plus /> Add sort <ChevronDown className="text-muted-foreground" /></Button>
          <MenuPopover placement="bottom start">
            <Menu aria-label="Sort by field" onAction={(k) => commit([...rules, { id: uid(), field: String(k), direction: "asc" }])}>
              {free.map((f) => <MenuItem key={f.id} id={f.id}>{f.label}</MenuItem>)}
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        {rules.length > 1 ? <span className="text-xs text-muted-foreground">Drag the handles to change priority</span> : null}
      </div>
    </div>
  )
}
`;export{e as default};