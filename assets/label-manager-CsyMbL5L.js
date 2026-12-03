var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete,
  Button as AriaButton,
  DialogTrigger,
  Input,
  SearchField as AriaSearchField,
  ToggleButton,
  ToggleButtonGroup,
} from "react-aria-components"
import { Plus, Search, Tag as TagIcon, Trash2, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { InlineEdit } from "@/components/ui/inline-edit"
import { ListBox, ListBoxItem } from "@/components/ui/list-box"
import { Popover } from "@/components/ui/popover"
import { SearchField } from "@/components/ui/search-field"

export interface LabelItem {
  id: string
  name: string
  /** A CSS colour, usually one of LABEL_COLORS' values. */
  color: string
}

/** The label palette: theme tokens, so labels follow the theme and dark mode. */
export const LABEL_COLORS: { name: string; value: string }[] = [
  { name: "Red", value: "var(--color-chart-1)" },
  { name: "Blue", value: "var(--color-chart-2)" },
  { name: "Green", value: "var(--color-chart-3)" },
  { name: "Amber", value: "var(--color-chart-4)" },
  { name: "Violet", value: "var(--color-chart-5)" },
  { name: "Teal", value: "var(--color-info)" },
  { name: "Orange", value: "var(--color-warning)" },
  { name: "Grey", value: "var(--color-muted-foreground)" },
]

/** A coloured label chip (dot + name). */
export function LabelChip({ label, onRemove, className }: { label: LabelItem; onRemove?: () => void; className?: string }) {
  return (
    <span
      className={cn("inline-flex h-6 max-w-48 items-center gap-1.5 rounded-full border px-2 text-xs font-medium", className)}
      style={{ borderColor: \`color-mix(in oklch, \${label.color} 35%, transparent)\`, background: \`color-mix(in oklch, \${label.color} 12%, transparent)\` }}
    >
      <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: label.color }} />
      <span className="truncate">{label.name}</span>
      {onRemove ? (
        <AriaButton aria-label={\`Remove \${label.name}\`} onPress={onRemove} className="-mr-1 rounded-full p-0.5 text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
          <X aria-hidden className="size-3" />
        </AriaButton>
      ) : null}
    </span>
  )
}

/** A row of colour swatches (single choice, arrow keys move). */
export function LabelColorPicker({ value, onChange, className }: { value: string; onChange: (color: string) => void; className?: string }) {
  return (
    <ToggleButtonGroup
      aria-label="Label colour"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={new Set([value])}
      onSelectionChange={(k) => {
        const v = [...k][0]
        if (v) onChange(String(v))
      }}
      className={cn("grid grid-cols-4 gap-2", className)}
    >
      {LABEL_COLORS.map((c) => (
        <ToggleButton
          key={c.value}
          id={c.value}
          aria-label={c.name}
          className="group/sw relative size-7 cursor-default rounded-full outline-none transition-transform duration-150 ease-spring data-[hovered]:scale-110 data-[pressed]:scale-95"
          style={{ background: c.value }}
        >
          <span aria-hidden className="absolute -inset-[3px] rounded-full border-2 border-transparent group-data-[selected]/sw:border-foreground group-data-[focus-visible]/sw:border-ring" />
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}

const newId = () => \`lbl_\${Math.random().toString(36).slice(2, 9)}\`

export interface LabelManagerProps {
  labels: LabelItem[]
  onLabelsChange: (labels: LabelItem[]) => void
  /** How many items use each label, by id. Shown next to the name and in the delete confirmation. */
  usage?: Record<string, number>
  className?: string
}

/**
 * Create, recolour, rename and delete labels. Type in the search to filter; if nothing matches exactly, a
 * "Create" row adds it. Names rename inline; deleting asks first. Controlled: \`labels\` + \`onLabelsChange\`.
 */
export function LabelManager({ labels, onLabelsChange, usage, className }: LabelManagerProps) {
  const [query, setQuery] = React.useState("")
  const [newColor, setNewColor] = React.useState(LABEL_COLORS[1]!.value)
  const q = query.trim().toLowerCase()
  const shown = labels.filter((l) => l.name.toLowerCase().includes(q))
  const exact = labels.some((l) => l.name.toLowerCase() === q)
  const create = () => {
    const name = query.trim()
    if (!name || exact) return
    onLabelsChange([...labels, { id: newId(), name, color: newColor }])
    setQuery("")
    setNewColor(LABEL_COLORS[(labels.length + 2) % LABEL_COLORS.length]!.value)
  }
  const patch = (id: string, p: Partial<LabelItem>) => onLabelsChange(labels.map((l) => (l.id === id ? { ...l, ...p } : l)))

  return (
    <div data-slot="label-manager" className={cn("flex w-full flex-col gap-3", className)}>
      <SearchField aria-label="Search or create labels" placeholder="Search or create a label…" value={query} onChange={setQuery} onSubmit={create} />
      <ul className="flex flex-col" aria-label="Labels">
        {q && !exact ? (
          <li className="flex items-center gap-3 rounded-lg px-2 py-1.5">
            <DialogTrigger>
              <AriaButton aria-label="Colour for new label" className="flex size-6 shrink-0 cursor-default items-center justify-center rounded-full outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <span className="size-3 rounded-full ring-2 ring-background" style={{ background: newColor }} />
              </AriaButton>
              <Popover placement="bottom start" aria-label="Colour" className="p-3">
                <LabelColorPicker value={newColor} onChange={setNewColor} />
              </Popover>
            </DialogTrigger>
            <AriaButton onPress={create} className="flex flex-1 cursor-default items-center gap-2 rounded-md px-1 py-0.5 text-left text-sm outline-none data-[hovered]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <Plus aria-hidden className="size-4 text-primary" />
              Create label <span className="font-medium">“{query.trim()}”</span>
              <kbd className="ml-auto text-[11px] text-muted-foreground">↵</kbd>
            </AriaButton>
          </li>
        ) : null}
        {shown.map((l) => (
          <li key={l.id} className="group/row flex items-center gap-3 rounded-lg px-2 py-1 transition-colors hover:bg-accent/50">
            <DialogTrigger>
              <AriaButton aria-label={\`Colour of \${l.name}\`} className="flex size-6 shrink-0 cursor-default items-center justify-center rounded-full outline-none transition-transform data-[hovered]:scale-110 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <span className="size-3 rounded-full" style={{ background: l.color }} />
              </AriaButton>
              <Popover placement="bottom start" aria-label={\`Colour of \${l.name}\`} className="p-3">
                <LabelColorPicker value={l.color} onChange={(color) => patch(l.id, { color })} />
              </Popover>
            </DialogTrigger>
            <div className="min-w-0 flex-1">
              <InlineEdit
                aria-label="Label name"
                value={l.name}
                validate={(v) => (!v ? "A label needs a name" : labels.some((o) => o.id !== l.id && o.name.toLowerCase() === v.toLowerCase()) ? "That label already exists" : null)}
                onSave={(name) => patch(l.id, { name })}
              />
            </div>
            {usage ? <span className="text-xs tabular-nums text-muted-foreground">{usage[l.id] ?? 0}</span> : null}
            <ConfirmPopover
              title={\`Delete “\${l.name}”?\`}
              description={usage?.[l.id] ? \`It will be removed from \${usage[l.id]} item\${usage[l.id] === 1 ? "" : "s"}.\` : "No items use it."}
              confirmLabel="Delete"
              onConfirm={() => onLabelsChange(labels.filter((o) => o.id !== l.id))}
            >
              <AriaButton aria-label={\`Delete \${l.name}\`} className="flex size-7 cursor-default items-center justify-center rounded-md text-muted-foreground opacity-0 outline-none transition-[opacity,color,background-color] group-hover/row:opacity-100 data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive data-[focus-visible]:opacity-100 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[pressed]:opacity-100 aria-expanded:opacity-100">
                <Trash2 aria-hidden className="size-3.5" />
              </AriaButton>
            </ConfirmPopover>
          </li>
        ))}
        {!shown.length && !q ? <li className="px-2 py-6 text-center text-sm text-muted-foreground">No labels yet. Type a name to create one.</li> : null}
      </ul>
    </div>
  )
}

export interface LabelPickerProps {
  labels: LabelItem[]
  /** Ids assigned to the item. */
  value: string[]
  onChange: (ids: string[]) => void
  /** Allow creating a label from the search text. Called with the new label; add it to your list. */
  onCreate?: (label: LabelItem) => void
  /** Accessible name of the trigger. Default "Labels". */
  "aria-label"?: string
  className?: string
}

/**
 * Assign labels to an item: chips plus a "+" trigger that opens a searchable, multi-select list (arrow keys move,
 * Enter toggles). With \`onCreate\`, unknown text offers "Create". Chips have remove buttons.
 */
export function LabelPicker({ labels, value, onChange, onCreate, className, ...props }: LabelPickerProps) {
  const [query, setQuery] = React.useState("")
  const selected = labels.filter((l) => value.includes(l.id))
  const q = query.trim().toLowerCase()
  const shown = labels.filter((l) => l.name.toLowerCase().includes(q))
  const exact = labels.some((l) => l.name.toLowerCase() === q)
  const create = () => {
    const name = query.trim()
    if (!name || exact || !onCreate) return
    const label = { id: newId(), name, color: LABEL_COLORS[labels.length % LABEL_COLORS.length]!.value }
    onCreate(label)
    onChange([...value, label.id])
    setQuery("")
  }
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {selected.map((l) => (
        <LabelChip key={l.id} label={l} onRemove={() => onChange(value.filter((id) => id !== l.id))} />
      ))}
      <DialogTrigger onOpenChange={(o) => !o && setQuery("")}>
        <AriaButton
          aria-label={props["aria-label"] ?? "Labels"}
          className="inline-flex h-6 cursor-default items-center gap-1 rounded-full border border-dashed px-2 text-xs text-muted-foreground outline-none transition-colors data-[hovered]:border-foreground/30 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
        >
          {selected.length ? <Plus aria-hidden className="size-3" /> : <TagIcon aria-hidden className="size-3" />}
          {selected.length ? null : "Add label"}
        </AriaButton>
        <Popover placement="bottom start" aria-label="Assign labels" className="w-64 p-0">
          <Autocomplete inputValue={query} onInputChange={setQuery}>
            <AriaSearchField aria-label="Filter labels" autoFocus onSubmit={create} className="flex items-center gap-2 border-b px-3">
              <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <Input placeholder={onCreate ? "Find or create…" : "Find a label…"} className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
            </AriaSearchField>
            <ListBox
              aria-label="Labels"
              items={shown}
              selectionMode="multiple"
              escapeKeyBehavior="none"
              selectedKeys={new Set(value)}
              onSelectionChange={(keys) => {
                if (keys === "all") return
                // Keep ids that are filtered out of view.
                const visible = new Set(shown.map((l) => l.id))
                onChange([...value.filter((id) => !visible.has(id)), ...[...keys].map(String).filter((id) => visible.has(id))])
              }}
              renderEmptyState={() => (onCreate && q ? null : <div className="px-2 py-3 text-center text-xs text-muted-foreground">No labels match</div>)}
            >
              {(l) => (
                <ListBoxItem id={l.id} textValue={l.name}>
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: l.color }} />
                  <span className="truncate">{l.name}</span>
                </ListBoxItem>
              )}
            </ListBox>
          </Autocomplete>
          {onCreate && q && !exact ? (
            <div className="border-t p-1">
              <AriaButton onPress={create} className="flex w-full cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">
                <Plus aria-hidden className="size-4 text-primary" /> Create “{query.trim()}”
              </AriaButton>
            </div>
          ) : null}
        </Popover>
      </DialogTrigger>
    </div>
  )
}
`;export{e as default};