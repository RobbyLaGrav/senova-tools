var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Table as AriaTable,
  TableHeader as AriaTableHeader,
  TableBody as AriaTableBody,
  Column as AriaColumn,
  Row as AriaRow,
  Cell as AriaCell,
  ColumnResizer,
  ResizableTableContainer,
  Collection,
  Button as AriaButton,
  CheckboxField,
  CheckboxButton,
  useTableOptions,
  composeRenderProps,
  type TableProps as AriaTableProps,
  type TableHeaderProps as AriaTableHeaderProps,
  type TableBodyProps as AriaTableBodyProps,
  type ColumnProps as AriaColumnProps,
  type RowProps as AriaRowProps,
  type CellProps as AriaCellProps,
  type ResizableTableContainerProps,
} from "react-aria-components"
import { ArrowDown, ArrowUp, ChevronsUpDown, Check, Minus, GripVertical } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

type Density = "default" | "dense"
const DensityContext = React.createContext<Density>("default")
const ResizableContext = React.createContext(false)

export type CellAlign = "start" | "center" | "end"
const alignClass: Record<CellAlign, string> = { start: "text-left", center: "text-center", end: "text-right" }
const justifyClass: Record<CellAlign, string> = { start: "justify-start", center: "justify-center", end: "justify-end" }

export interface TableContainerProps extends Omit<React.ComponentProps<"div">, "children"> {
  children: React.ReactNode
  /** Enable column resizing (wraps in ResizableTableContainer). Give columns \`allowsResizing\` and a \`defaultWidth\`. */
  resizable?: boolean
  /** Max height before the body scrolls under the sticky header, e.g. 360 or "60vh". */
  maxHeight?: number | string
  onResize?: ResizableTableContainerProps["onResize"]
}

/** Bordered, scrollable frame for a Table. Required for the sticky header and for \`resizable\` columns. */
export function TableContainer({ resizable, maxHeight, className, style, children, onResize, ...props }: TableContainerProps) {
  const cls = cn("relative w-full overflow-auto rounded-xl border bg-card shadow-xs [scrollbar-width:thin]", className)
  const st = { maxHeight, ...style }
  if (resizable) {
    return (
      <ResizableContext.Provider value>
        <ResizableTableContainer className={cls} style={st} onResize={onResize} {...(props as object)}>
          {children}
        </ResizableTableContainer>
      </ResizableContext.Provider>
    )
  }
  return (
    <div className={cls} style={st} {...props}>
      {children}
    </div>
  )
}

export interface TableProps extends AriaTableProps {
  /** Tighter rows for data-heavy screens. */
  dense?: boolean
}

/**
 * Accessible data table on React Aria: keyboard navigation, sorting, row selection with checkboxes and column resizing.
 * Put inside TableContainer for the sticky header; set \`selectionMode="multiple"\` to get selection checkboxes automatically.
 */
export function Table({ dense, className, ...props }: TableProps) {
  return (
    <DensityContext.Provider value={dense ? "dense" : "default"}>
      <AriaTable
        {...props}
        className={composeRenderProps(className, (c) =>
          cn("w-full border-separate border-spacing-0 text-sm outline-none", "data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring", c),
        )}
      />
    </DensityContext.Provider>
  )
}

const checkboxBox = cn(
  "flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-input bg-background text-primary-foreground shadow-xs transition-colors",
  "group-data-[selected]:border-primary group-data-[selected]:bg-primary group-data-[indeterminate]:border-primary group-data-[indeterminate]:bg-primary",
  "group-data-[hovered]:border-foreground/40 group-data-[focus-visible]:ring-[3px] group-data-[focus-visible]:ring-ring",
  "group-data-[disabled]:opacity-50",
)

/** The selection checkbox used in table headers and rows. Rendered automatically; exported for custom layouts. */
export function TableCheckbox({ className }: { className?: string }) {
  return (
    <CheckboxField slot="selection" className={cn("flex items-center", className)}>
      <CheckboxButton className="group flex cursor-default items-center outline-none">
        {({ isSelected, isIndeterminate }) => (
          <span className={checkboxBox}>
            {isIndeterminate ? <Minus className="size-3" strokeWidth={3} /> : isSelected ? <Check className="size-3" strokeWidth={3} /> : null}
          </span>
        )}
      </CheckboxButton>
    </CheckboxField>
  )
}

export interface TableHeaderProps<T extends object> extends AriaTableHeaderProps<T> {
  /** Keep the header visible while the TableContainer scrolls. Default true. */
  sticky?: boolean
}

/** Header row. Pass \`columns\` + a render function for dynamic columns, or static Column children. */
export function TableHeader<T extends object>({ columns, children, sticky = true, className, ...props }: TableHeaderProps<T>) {
  const { selectionBehavior, selectionMode, allowsDragging } = useTableOptions()
  // Column width props only apply (and are only allowed) inside a ResizableTableContainer.
  const resizable = React.useContext(ResizableContext)
  const fixed = (w: number) => (resizable ? { width: w, minWidth: w, maxWidth: w } : {})
  return (
    <AriaTableHeader {...props} className={composeRenderProps(className, (c) => cn(sticky && "sticky top-0 z-10", c))}>
      {allowsDragging ? <Column {...fixed(36)} className="w-9" aria-label="Reorder" /> : null}
      {selectionBehavior === "toggle" ? (
        <Column {...fixed(44)} className="w-11 pr-0" aria-label="Select">
          {selectionMode === "multiple" ? <TableCheckbox /> : null}
        </Column>
      ) : null}
      <Collection items={columns}>{children}</Collection>
    </AriaTableHeader>
  )
}

export interface ColumnProps extends AriaColumnProps {
  /** Show a drag handle to resize. Requires \`<TableContainer resizable>\`. */
  allowsResizing?: boolean
  align?: CellAlign
}

/** A header cell. \`allowsSorting\` shows a sort indicator; \`isRowHeader\` marks the column that names each row. */
export function Column({ allowsResizing, align = "start", className, children, ...props }: ColumnProps) {
  const density = React.useContext(DensityContext)
  return (
    <AriaColumn
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "group/col relative border-b bg-muted px-3 text-left text-xs font-medium text-muted-foreground outline-none whitespace-nowrap",
          "first:rounded-tl-[11px] last:rounded-tr-[11px]",
          density === "dense" ? "h-8" : "h-10",
          "data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
          alignClass[align],
          c,
        ),
      )}
    >
      {composeRenderProps(children, (kids, { allowsSorting, sortDirection }) => (
        <div className={cn("flex items-center gap-1", justifyClass[align])}>
          <span className={cn("flex min-w-0 items-center gap-1 truncate", allowsSorting && "cursor-default rounded-sm transition-colors group-data-[hovered]/col:text-foreground")}>{kids}</span>
          {allowsSorting ? (
            <span aria-hidden className={cn("shrink-0 transition-colors", sortDirection ? "text-foreground" : "text-muted-foreground/50 group-data-[hovered]/col:text-muted-foreground")}>
              {sortDirection === "ascending" ? <ArrowUp className="size-3.5" /> : sortDirection === "descending" ? <ArrowDown className="size-3.5" /> : <ChevronsUpDown className="size-3.5" />}
            </span>
          ) : null}
          {allowsResizing ? (
            <ColumnResizer className="absolute inset-y-0 right-0 z-[1] flex w-2 translate-x-1/2 cursor-col-resize touch-none justify-center outline-none before:h-full before:w-px before:bg-border data-[hovered]:before:w-0.5 data-[hovered]:before:bg-primary data-[resizing]:before:w-0.5 data-[resizing]:before:bg-primary data-[focus-visible]:before:w-0.5 data-[focus-visible]:before:bg-ring" />
          ) : null}
        </div>
      ))}
    </AriaColumn>
  )
}

export interface TableBodyProps<T extends object> extends AriaTableBodyProps<T> {
  /** Shown when there are no rows. Use EmptyState for a polished look. */
  emptyState?: React.ReactNode
}

/** Body rows. \`emptyState\` renders a full-width message when the collection is empty. */
export function TableBody<T extends object>({ emptyState, renderEmptyState, className, ...props }: TableBodyProps<T>) {
  return (
    <AriaTableBody
      {...props}
      renderEmptyState={renderEmptyState ?? (emptyState ? () => emptyState : undefined)}
      className={composeRenderProps(className, (c) => cn("[&>tr:last-child>td]:border-b-0", c))}
    />
  )
}

export interface RowProps<T extends object> extends AriaRowProps<T> {}

/** A body row. Selection checkboxes and drag handles are inserted automatically based on Table options. */
export function Row<T extends object>({ id, columns, children, className, ...props }: RowProps<T>) {
  const { selectionBehavior, allowsDragging } = useTableOptions()
  return (
    <AriaRow
      id={id}
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "group/row relative cursor-default outline-none transition-colors",
          "data-[hovered]:bg-muted/50 data-[selected]:bg-primary/[0.06] data-[selected]:data-[hovered]:bg-primary/10",
          "data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
          "data-[disabled]:opacity-50 data-[dragging]:opacity-60",
          (props.onAction || props.href) && "cursor-pointer",
          c,
        ),
      )}
    >
      {allowsDragging ? (
        <Cell className="pr-0">
          <AriaButton slot="drag" className="flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
            <GripVertical className="size-4" />
          </AriaButton>
        </Cell>
      ) : null}
      {selectionBehavior === "toggle" ? (
        <Cell className="pr-0">
          <TableCheckbox />
        </Cell>
      ) : null}
      <Collection items={columns}>{children}</Collection>
    </AriaRow>
  )
}

export interface CellProps extends AriaCellProps {
  align?: CellAlign
}

/** A body cell. Use \`align="end"\` for numbers. */
export function Cell({ align = "start", className, ...props }: CellProps) {
  const density = React.useContext(DensityContext)
  return (
    <AriaCell
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "border-b px-3 align-middle text-foreground outline-none",
          density === "dense" ? "h-9 py-1.5" : "h-12 py-2.5",
          "data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring",
          alignClass[align],
          align === "end" && "tabular-nums",
          c,
        ),
      )}
    />
  )
}

/** Alias of TableCheckbox for other collections (GridList, Tree) that expose a \`selection\` checkbox slot. */
export { TableCheckbox as SelectionCheckbox }
`;export{e as default};