var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Popover as AriaPopover,
  useLocale,
  type Key,
} from "react-aria-components"
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date"
import { CalendarRange, ChevronLeft, ChevronRight, ChevronsUpDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { popoverSurface } from "@/components/ui/popover"

const navButton = cn(
  "inline-flex size-8 cursor-default items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-30 [&_svg]:size-4",
)

const toIndex = (d: CalendarDate) => d.year * 12 + (d.month - 1)

export interface MonthGridProps {
  /** The selected month (day is ignored). */
  value?: CalendarDate | null
  defaultValue?: CalendarDate | null
  onChange?: (value: CalendarDate) => void
  minValue?: CalendarDate
  maxValue?: CalendarDate
  "aria-label"?: string
  className?: string
}

/** An inline 4×3 grid of months with year navigation. Arrow keys move in two dimensions. */
export function MonthGrid({ value: valueProp, defaultValue = null, onChange, minValue, maxValue, className, ...props }: MonthGridProps) {
  const { locale } = useLocale()
  const [inner, setInner] = React.useState<CalendarDate | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : inner
  const now = React.useMemo(() => today(getLocalTimeZone()), [])
  const [year, setYear] = React.useState(() => (value ?? now).year)
  const names = React.useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
    return Array.from({ length: 12 }, (_, m) => fmt.format(new Date(Date.UTC(2000, m, 1))))
  }, [locale])
  const outOfRange = (m: number) => {
    const i = year * 12 + m
    return (minValue && i < toIndex(minValue)) || (maxValue && i > toIndex(maxValue))
  }
  const disabledKeys = names.map((_, m) => m).filter(outOfRange)
  const selectedKeys = value && value.year === year ? [value.month - 1] : []

  return (
    <div className={cn("w-64", className)}>
      <div className="flex items-center justify-between pb-2">
        <AriaButton aria-label="Previous year" className={navButton} onPress={() => setYear((y) => y - 1)} isDisabled={!!minValue && year <= minValue.year}>
          <ChevronLeft />
        </AriaButton>
        <span aria-live="polite" className="text-sm font-semibold tabular-nums tracking-tight">{year}</span>
        <AriaButton aria-label="Next year" className={navButton} onPress={() => setYear((y) => y + 1)} isDisabled={!!maxValue && year >= maxValue.year}>
          <ChevronRight />
        </AriaButton>
      </div>
      <AriaListBox
        aria-label={props["aria-label"] ?? \`Months of \${year}\`}
        layout="grid"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={selectedKeys}
        disabledKeys={disabledKeys}
        onSelectionChange={(keys) => {
          const k = [...(keys as Set<Key>)][0]
          if (k === undefined) return
          const next = new CalendarDate(year, Number(k) + 1, 1)
          setInner(next)
          onChange?.(next)
        }}
        className="grid grid-cols-3 gap-1.5 outline-none"
      >
        {names.map((name, m) => {
          const isCurrent = now.year === year && now.month === m + 1
          return (
            <AriaListBoxItem
              key={m}
              id={m}
              textValue={name}
              className={cn(
                "relative flex h-10 cursor-default items-center justify-center rounded-lg text-sm outline-none transition-[background-color,color,transform]",
                "data-[hovered]:bg-accent data-[hovered]:text-accent-foreground data-[pressed]:scale-95",
                "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                "data-[selected]:bg-primary data-[selected]:font-medium data-[selected]:text-primary-foreground data-[selected]:shadow-sm",
                "data-[disabled]:text-muted-foreground/40",
                isCurrent && "font-semibold text-primary ring-1 ring-inset ring-primary/30",
              )}
            >
              {name}
            </AriaListBoxItem>
          )
        })}
      </AriaListBox>
    </div>
  )
}

export interface MonthPickerProps extends MonthGridProps {
  label?: React.ReactNode
  placeholder?: string
  isDisabled?: boolean
}

/**
 * A field that opens a month grid (with year navigation) in a popover. Value is a CalendarDate on the 1st of the month.
 * Use for billing periods, card expiry and monthly reports.
 */
export function MonthPicker({ label, placeholder = "Select month", isDisabled, className, value: valueProp, defaultValue = null, onChange, ...props }: MonthPickerProps) {
  const { locale } = useLocale()
  const labelId = React.useId()
  const [inner, setInner] = React.useState<CalendarDate | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : inner
  const [open, setOpen] = React.useState(false)
  const text = value ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(value.year, value.month - 1, 1))) : null
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? <Label id={labelId}>{label}</Label> : null}
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <AriaButton
          isDisabled={isDisabled}
          aria-labelledby={label ? \`\${labelId} \${labelId}-value\` : undefined}
          className={cn(
            "flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-background px-3 text-left text-sm shadow-xs outline-none transition-[border-color,box-shadow]",
            "data-[hovered]:border-foreground/25 data-[focus-visible]:border-ring data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40 data-[pressed]:border-ring data-[disabled]:opacity-50",
          )}
        >
          <CalendarRange aria-hidden className="size-4 text-muted-foreground" />
          <span id={\`\${labelId}-value\`} className={cn("flex-1 truncate", !text && "text-muted-foreground/70")}>{text ?? placeholder}</span>
          <ChevronsUpDown aria-hidden className="size-4 text-muted-foreground" />
        </AriaButton>
        <AriaPopover placement="bottom start" offset={8} className={cn(popoverSurface, "p-3")}>
          <Dialog aria-label={typeof label === "string" ? label : "Choose month"} className="outline-none">
            <MonthGrid
              {...props}
              value={value}
              onChange={(v) => {
                setInner(v)
                onChange?.(v)
                setOpen(false)
              }}
            />
          </Dialog>
        </AriaPopover>
      </DialogTrigger>
    </div>
  )
}
`;export{e as default};