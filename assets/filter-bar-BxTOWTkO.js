var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Menu,
  MenuItem,
  MenuTrigger,
  SubmenuTrigger,
  Header,
  MenuSection,
  type Selection,
} from "react-aria-components"
import { Check, ListFilter, Plus, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { PopoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"

export interface FilterOption {
  id: string
  label: string
  /** Leading visual, e.g. a coloured dot or avatar. */
  icon?: React.ReactNode
}

export interface FilterField {
  id: string
  label: string
  icon?: React.ReactNode
  options: FilterOption[]
}

/** Active filter values keyed by field id. Empty arrays are treated as "no filter". */
export type FilterValue = Record<string, string[]>

export interface FilterBarProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  fields: FilterField[]
  value: FilterValue
  onChange: (value: FilterValue) => void
  /** Left slot, usually a SearchField. */
  search?: React.ReactNode
  /** Right slot: view options, export, sort. */
  actions?: React.ReactNode
  /** Result count shown at the end of the chips row, e.g. "42 results". */
  summary?: React.ReactNode
}

const menuItem = cn(itemStyles, "pr-8")

function OptionItems({ field }: { field: FilterField }) {
  return (
    <>
      {field.options.map((o) => (
        <MenuItem key={o.id} id={o.id} textValue={o.label} className={menuItem}>
          {({ isSelected }) => (
            <>
              <span className={cn("flex size-4 shrink-0 items-center justify-center rounded border transition-colors", isSelected ? "border-primary bg-primary text-primary-foreground" : "border-input")}>
                {isSelected ? <Check aria-hidden className="size-3! text-primary-foreground!" strokeWidth={3} /> : null}
              </span>
              {o.icon}
              <span className="truncate">{o.label}</span>
            </>
          )}
        </MenuItem>
      ))}
    </>
  )
}

/**
 * Filter chips above a data table: an "Add filter" menu (field → multi-select values), editable chips ("Status is Active, Lead"),
 * and Clear all. Controlled via \`value\` / \`onChange\`; filter your data with the same object.
 */
export function FilterBar({ fields, value, onChange, search, actions, summary, className, ...props }: FilterBarProps) {
  const active = fields.filter((f) => (value[f.id]?.length ?? 0) > 0)
  const setField = (id: string, keys: Selection) => {
    const next = keys === "all" ? fields.find((f) => f.id === id)!.options.map((o) => o.id) : [...keys].map(String)
    onChange({ ...value, [id]: next })
  }
  const remove = (id: string) => {
    const { [id]: _removed, ...rest } = value
    onChange(rest)
  }

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      {search || actions ? (
        <div className="flex flex-wrap items-center gap-2">
          {search ? <div className="min-w-0 flex-1 sm:max-w-xs">{search}</div> : null}
          {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div role="group" aria-label="Filters" className="flex flex-wrap items-center gap-2">
        {active.map((f) => {
          const selected = value[f.id] ?? []
          const labels = selected.map((id) => f.options.find((o) => o.id === id)?.label ?? id)
          const summaryText = labels.length > 2 ? \`\${labels.length} selected\` : labels.join(", ")
          return (
            <div key={f.id} className="flex h-8 min-w-0 max-w-full items-center overflow-hidden rounded-lg border bg-background text-sm shadow-xs animate-zoom-in">
              <MenuTrigger>
                <AriaButton
                  aria-label={\`\${f.label} is \${labels.join(", ")}. Edit filter\`}
                  className="flex h-full min-w-0 items-center gap-1.5 whitespace-nowrap pl-2.5 pr-2 outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
                >
                  {f.icon}
                  <span className="shrink-0 text-muted-foreground">{f.label}</span>
                  <span className="shrink-0 text-muted-foreground/70">{selected.length > 1 ? "is any of" : "is"}</span>
                  <span className="min-w-0 max-w-40 truncate font-medium" title={summaryText}>{summaryText}</span>
                </AriaButton>
                <PopoverSurface placement="bottom start" className="min-w-52">
                  <Menu aria-label={f.label} selectionMode="multiple" selectedKeys={selected} onSelectionChange={(k) => setField(f.id, k)} className="max-h-72 overflow-auto p-1 outline-none">
                    <OptionItems field={f} />
                  </Menu>
                </PopoverSurface>
              </MenuTrigger>
              <AriaButton
                aria-label={\`Remove \${f.label} filter\`}
                onPress={() => remove(f.id)}
                className="flex h-full items-center border-l px-1.5 text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
              >
                <X className="size-3.5" />
              </AriaButton>
            </div>
          )
        })}

        {fields.length ? (
          <MenuTrigger>
            <AriaButton
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border border-dashed px-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors",
                "data-[hovered]:border-solid data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
              )}
            >
              {active.length ? <Plus className="size-3.5" /> : <ListFilter className="size-3.5" />}
              {active.length ? "Add filter" : "Filter"}
            </AriaButton>
            <PopoverSurface placement="bottom start" className="min-w-48">
              <Menu aria-label="Add filter" className="p-1 outline-none">
                <MenuSection>
                  <Header className="px-2 pb-1 pt-1.5 text-xs font-medium text-muted-foreground">Filter by</Header>
                  {fields.map((f) => (
                    <SubmenuTrigger key={f.id}>
                      <MenuItem id={f.id} textValue={f.label} className={cn(itemStyles, "data-[open]:bg-accent")}>
                        {f.icon}
                        <span className="flex-1">{f.label}</span>
                        {value[f.id]?.length ? <span className="rounded bg-primary/10 px-1.5 text-[11px] font-medium tabular-nums text-primary">{value[f.id]!.length}</span> : null}
                        <span aria-hidden className="text-xs text-muted-foreground">›</span>
                      </MenuItem>
                      <PopoverSurface offset={-4} className="min-w-52">
                        <Menu aria-label={f.label} selectionMode="multiple" selectedKeys={value[f.id] ?? []} onSelectionChange={(k) => setField(f.id, k)} className="max-h-72 overflow-auto p-1 outline-none">
                          <OptionItems field={f} />
                        </Menu>
                      </PopoverSurface>
                    </SubmenuTrigger>
                  ))}
                </MenuSection>
              </Menu>
            </PopoverSurface>
          </MenuTrigger>
        ) : null}

        {active.length ? (
          <AriaButton
            onPress={() => onChange({})}
            className="h-8 rounded-md px-2 text-sm font-medium text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
          >
            Clear all
          </AriaButton>
        ) : null}
        {summary ? <div aria-live="polite" className="ml-auto text-sm text-muted-foreground">{summary}</div> : null}
      </div>
    </div>
  )
}
`;export{e as default};