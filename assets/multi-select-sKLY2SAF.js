var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Input as AriaInput,
  Tag,
  TagGroup,
  TagList,
  type ComboBoxProps as AriaComboBoxProps,
  type Key,
  type ValidationResult,
  useFilter,
} from "react-aria-components"
import { ChevronsUpDown, SearchX, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBox } from "@/components/ui/list-box"

export { ComboBoxItem as MultiSelectItem } from "@/components/ui/combobox"

export interface MultiSelectProps<T extends { id: Key }> extends Omit<AriaComboBoxProps<T, "multiple">, "children" | "selectionMode" | "items"> {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** All options. Each needs a unique \`id\`. */
  items: T[]
  /** Renders an option row, usually a MultiSelectItem. */
  children: (item: T) => React.ReactNode
  /** Text for an item's chip (defaults to item.name, then item.label). */
  getLabel?: (item: T) => React.ReactNode
  /** Optional leading element inside a chip, e.g. a colour dot or avatar. */
  getChipIcon?: (item: T) => React.ReactNode
  /** Cap on how many can be chosen. */
  maxSelections?: number
}

const defaultLabel = (item: object) => {
  const o = item as { name?: React.ReactNode; label?: React.ReactNode; id: Key }
  return o.name ?? o.label ?? String(o.id)
}

/**
 * Searchable multi-select: chosen options appear as removable chips inside the field, the list stays open while you pick.
 * Backspace in an empty input removes the last chip. Controlled with \`value\` (array of ids) / \`onChange\`.
 */
export function MultiSelect<T extends { id: Key }>({
  label,
  description,
  errorMessage,
  placeholder = "Search…",
  items,
  children,
  getLabel = defaultLabel,
  getChipIcon,
  maxSelections,
  className,
  value: valueProp,
  defaultValue = [],
  onChange,
  ...props
}: MultiSelectProps<T>) {
  const [inner, setInner] = React.useState<readonly Key[]>(defaultValue)
  const value = valueProp ?? inner
  const setValue = (keys: Key[]) => {
    if (maxSelections && keys.length > maxSelections) return
    setInner(keys)
    onChange?.(keys)
    setInput("")
  }
  const selected = value.map((k) => items.find((i) => i.id === k)).filter(Boolean) as T[]
  const [input, setInput] = React.useState("")
  const groupRef = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState<number>()
  React.useEffect(() => {
    const el = groupRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { contains } = useFilter({ sensitivity: "base" })
  const filtered = input ? items.filter((i) => contains(String(getLabel(i)), input)) : items
  const atMax = !!maxSelections && value.length >= maxSelections

  const labelId = React.useId()
  const descId = React.useId()
  return (
    <div className={cn("group flex flex-col gap-1.5", className)} data-invalid={props.isInvalid || undefined}>
      {label ? <Label id={labelId}>{label}</Label> : null}
      <div
        ref={groupRef}
        className={cn(
          "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg border border-input bg-background p-1 shadow-xs transition-[border-color,box-shadow]",
          "hover:border-foreground/25 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40",
          "group-data-[invalid]:border-destructive",
          props.isDisabled && "pointer-events-none opacity-50",
        )}
      >
        {selected.length ? (
          // The chips live outside the ComboBox so their collection does not merge with the option list.
          <TagGroup aria-label="Selected" onRemove={(keys) => setValue(value.filter((k) => !keys.has(k)))} className="contents">
            <TagList items={selected} className="contents">
              {(item) => (
                <Tag
                  id={item.id}
                  textValue={String(getLabel(item))}
                  className={cn(
                    "flex h-6 max-w-48 animate-zoom-in cursor-default items-center gap-1 rounded-md bg-secondary pl-2 pr-0.5 text-xs font-medium text-secondary-foreground outline-none transition-colors",
                    "data-[hovered]:bg-secondary/70 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                  )}
                >
                  {getChipIcon ? <span aria-hidden className="flex shrink-0 items-center">{getChipIcon(item)}</span> : null}
                  <span className="truncate">{getLabel(item)}</span>
                  <AriaButton slot="remove" aria-label="Remove" className="inline-flex size-5 shrink-0 cursor-default items-center justify-center rounded text-muted-foreground outline-none data-[hovered]:bg-foreground/10 data-[hovered]:text-foreground">
                    <X aria-hidden className="size-3" />
                  </AriaButton>
                </Tag>
              )}
            </TagList>
          </TagGroup>
        ) : null}
        <AriaComboBox
          {...props}
          aria-labelledby={label ? labelId : props["aria-labelledby"]}
          aria-describedby={description ? descId : undefined}
          selectionMode="multiple"
          items={filtered}
          value={value}
          onChange={(keys) => setValue(keys as Key[])}
          inputValue={input}
          onInputChange={setInput}
          allowsEmptyCollection
          className="contents"
        >
          <AriaInput
            placeholder={selected.length ? undefined : placeholder}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !input && value.length) setValue(value.slice(0, -1) as Key[])
            }}
            className="h-7 min-w-20 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground/70"
          />
          <AriaButton className="ml-auto inline-flex size-7 shrink-0 cursor-default items-center justify-center self-start rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground">
            <ChevronsUpDown aria-hidden className="size-4" />
          </AriaButton>
          <PopoverSurface triggerRef={groupRef} style={{ width }} className="min-w-56">
            {atMax ? <p className="border-b px-3 py-2 text-xs text-muted-foreground">You can pick up to {maxSelections}. Remove one to choose another.</p> : null}
            <ListBox
              renderEmptyState={() => (
                <div className="flex flex-col items-center gap-1.5 px-3 py-6 text-center text-sm text-muted-foreground">
                  <SearchX aria-hidden className="size-5 text-muted-foreground/70" />
                  <span>No matches for “<span className="font-medium text-foreground">{input}</span>”</span>
                </div>
              )}
            >
              {children}
            </ListBox>
          </PopoverSurface>
        </AriaComboBox>
      </div>
      {description ? <p id={descId} className="text-xs text-muted-foreground">{description}</p> : null}
      {props.isInvalid && typeof errorMessage === "string" ? <p className="text-xs font-medium text-destructive">{errorMessage}</p> : null}
    </div>
  )
}
`;export{e as default};