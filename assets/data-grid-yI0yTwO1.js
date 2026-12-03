var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  SearchField,
  Input as AriaInput,
  Button as AriaButton,
  MenuTrigger,
  Menu,
  MenuItem,
  MenuSection,
  Header,
  Select as AriaSelect,
  SelectValue,
  type Key,
  type Selection,
  type SortDescriptor,
} from "react-aria-components"
import { Check, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronDown, Columns3, Search, SearchX, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBox, ListBoxItem, itemStyles } from "@/components/ui/list-box"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { Table, TableContainer, TableHeader, TableBody, Column, Row, Cell, type CellAlign } from "@/components/ui/table"

type CellValue = string | number | boolean | Date | null | undefined

/** Column definition for DataGrid. */
export interface DataGridColumn<T> {
  /** Unique id. Also the default property read from each row. */
  id: string
  /** Header label. Use a string so the column menu can name it, or pass \`label\`. */
  header: React.ReactNode
  /** Plain-text name for the column visibility menu when \`header\` is not a string. */
  label?: string
  /** Custom cell renderer. Defaults to the formatted \`value\`. */
  cell?: (row: T) => React.ReactNode
  /** Raw value used for sorting, search and the default cell. Defaults to \`row[id]\`. */
  value?: (row: T) => CellValue
  sortable?: boolean
  /** Include in global search. Default true. */
  searchable?: boolean
  /** CSS width, e.g. 240 or "30%". */
  width?: number | string
  align?: CellAlign
  /** Can be hidden from the column menu. Default true. */
  hideable?: boolean
  /** Start hidden. */
  defaultHidden?: boolean
  /** The column that names each row (read by screen readers). Defaults to the first column. */
  isRowHeader?: boolean
}

export interface DataGridProps<T> {
  columns: DataGridColumn<T>[]
  rows: T[]
  /** Accessible name for the table. Required. */
  "aria-label": string
  /** Row key. Defaults to \`row.id\`. */
  getRowId?: (row: T) => Key
  /** Show the global search field. Default true. */
  searchable?: boolean
  searchPlaceholder?: string
  /** Default "multiple" (checkbox column + bulk-action bar). */
  selectionMode?: "none" | "single" | "multiple"
  selectedKeys?: Selection
  defaultSelectedKeys?: Iterable<Key>
  onSelectionChange?: (keys: Set<Key>) => void
  /** Actions shown in the bulk bar when rows are selected. Receives the selected rows (across pages). */
  bulkActions?: (selected: T[], clearSelection: () => void) => React.ReactNode
  /** Extra controls on the right of the toolbar (filters, "New" button). */
  toolbar?: React.ReactNode
  defaultSort?: SortDescriptor
  /** Rows per page. Set \`pagination={false}\` to show everything. */
  defaultPageSize?: number
  pageSizeOptions?: number[]
  pagination?: boolean
  /** Show skeleton rows instead of data. */
  loading?: boolean
  loadingRows?: number
  /** Replaces the default empty state (shown when there are no rows at all). */
  emptyState?: React.ReactNode
  /** Called when a row is activated (click or Enter). */
  onRowAction?: (row: T) => void
  dense?: boolean
  /** Max height of the scroll area (sticky header). */
  maxHeight?: number | string
  className?: string
}

const collator = typeof Intl !== "undefined" ? new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }) : null

function compare(a: CellValue, b: CellValue) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === "number" && typeof b === "number") return a - b
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b)
  return collator ? collator.compare(String(a), String(b)) : String(a).localeCompare(String(b))
}

function format(v: CellValue) {
  if (v == null) return "—"
  if (v instanceof Date) return v.toLocaleDateString()
  if (typeof v === "number") return v.toLocaleString()
  return String(v)
}

function pageList(page: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const set = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count))
  const sorted = [...set].sort((a, b) => a - b)
  const out: (number | "…")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…")
    out.push(p)
  })
  return out
}

const iconBtn = cn(
  "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground shadow-xs outline-none transition-colors",
  "data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-40 [&_svg]:size-4",
)

/**
 * High-level data table for CRM and admin screens: global search, sorting, row selection with a bulk-action bar,
 * column visibility, pagination and loading/empty states, all on the accessible Table. Pass \`columns\` + \`rows\`;
 * rows need an \`id\` (or pass \`getRowId\`).
 */
export function DataGrid<T extends object>({
  columns,
  rows,
  getRowId = (r) => (r as { id: Key }).id,
  searchable = true,
  searchPlaceholder = "Search…",
  selectionMode = "multiple",
  selectedKeys: selectedProp,
  defaultSelectedKeys,
  onSelectionChange,
  bulkActions,
  toolbar,
  defaultSort,
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50],
  pagination = true,
  loading,
  loadingRows,
  emptyState,
  onRowAction,
  dense,
  maxHeight,
  className,
  ...props
}: DataGridProps<T>) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<SortDescriptor | undefined>(defaultSort)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(defaultPageSize)
  const [visible, setVisible] = React.useState<Set<string>>(() => new Set(columns.filter((c) => !c.defaultHidden).map((c) => c.id)))
  const [innerSelected, setInnerSelected] = React.useState<Set<Key>>(() => new Set(defaultSelectedKeys ?? []))

  const valueOf = React.useCallback((col: DataGridColumn<T>, row: T): CellValue => (col.value ? col.value(row) : ((row as Record<string, unknown>)[col.id] as CellValue)), [])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    let out = rows
    if (q) {
      const cols = columns.filter((c) => c.searchable !== false)
      out = rows.filter((r) => cols.some((c) => format(valueOf(c, r)).toLowerCase().includes(q)))
    }
    if (sort?.column != null) {
      const col = columns.find((c) => c.id === sort.column)
      if (col) {
        const dir = sort.direction === "descending" ? -1 : 1
        out = [...out].sort((a, b) => compare(valueOf(col, a), valueOf(col, b)) * dir)
      }
    }
    return out
  }, [rows, columns, query, sort, valueOf])

  const allSelected: Set<Key> = React.useMemo(() => {
    if (selectedProp === undefined) return innerSelected
    if (selectedProp === "all") return new Set(filtered.map(getRowId))
    return new Set(selectedProp)
  }, [selectedProp, innerSelected, filtered, getRowId])

  const setSelected = (keys: Set<Key>) => {
    if (selectedProp === undefined) setInnerSelected(keys)
    onSelectionChange?.(keys)
  }

  const pageCount = pagination ? Math.max(1, Math.ceil(filtered.length / pageSize)) : 1
  const current = Math.min(page, pageCount)
  const pageRows = pagination ? filtered.slice((current - 1) * pageSize, current * pageSize) : filtered
  const pageKeys = React.useMemo(() => new Set(pageRows.map(getRowId)), [pageRows, getRowId])

  const visibleCols = columns.filter((c) => visible.has(c.id))
  const rowHeaderId = (visibleCols.find((c) => c.isRowHeader) ?? visibleCols[0])?.id
  const selectedRows = rows.filter((r) => allSelected.has(getRowId(r)))
  const clear = () => setSelected(new Set())

  const onTableSelection = (keys: Selection) => {
    // Merge this page's selection into the cross-page selection. "all" selects every filtered row.
    if (keys === "all") return setSelected(new Set(filtered.map(getRowId)))
    const next = new Set([...allSelected].filter((k) => !pageKeys.has(k)))
    if (selectionMode === "single") return setSelected(new Set(keys))
    keys.forEach((k) => next.add(k))
    setSelected(next)
  }

  const isLoading = !!loading
  const skeletons = React.useMemo(() => Array.from({ length: loadingRows ?? Math.min(pageSize, 8) }, (_, i) => ({ __skeleton: i })), [loadingRows, pageSize])
  const hasSelection = selectionMode !== "none" && allSelected.size > 0
  const from = filtered.length === 0 ? 0 : (current - 1) * pageSize + 1
  const to = pagination ? Math.min(current * pageSize, filtered.length) : filtered.length

  return (
    <div data-slot="data-grid" className={cn("flex w-full flex-col gap-3", className)}>
      <div className="flex min-h-9 flex-wrap items-center gap-2">
        {hasSelection ? (
          <div role="toolbar" aria-label="Bulk actions" className="flex h-9 min-w-0 flex-1 animate-fade-in items-center gap-2 rounded-lg border border-primary/25 bg-primary/[0.06] pl-3 pr-1.5">
            <span className="text-sm font-medium tabular-nums">{allSelected.size} selected</span>
            {selectionMode === "multiple" && allSelected.size < filtered.length ? (
              <AriaButton onPress={() => setSelected(new Set(filtered.map(getRowId)))} className="rounded-sm text-sm text-primary outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                Select all {filtered.length}
              </AriaButton>
            ) : null}
            <div className="ml-auto flex items-center gap-1.5">
              {bulkActions?.(selectedRows, clear)}
              <AriaButton aria-label="Clear selection" onPress={clear} className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <X className="size-4" />
              </AriaButton>
            </div>
          </div>
        ) : (
          <>
            {searchable ? (
              <SearchField aria-label="Search" value={query} onChange={(v) => { setQuery(v); setPage(1) }} className="group relative w-full min-w-48 max-w-72 flex-1">
                <Search aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <AriaInput
                  placeholder={searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-sm shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 data-[hovered]:border-foreground/25 data-[focused]:border-ring data-[focused]:ring-[3px] data-[focused]:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
                />
                <AriaButton className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring group-data-[empty]:hidden">
                  <X className="size-3.5" />
                </AriaButton>
              </SearchField>
            ) : null}
            <div className="ml-auto flex items-center gap-2">
              {toolbar}
              <ColumnMenu columns={columns} visible={visible} onChange={setVisible} />
            </div>
          </>
        )}
      </div>

      <TableContainer maxHeight={maxHeight}>
        <Table
          // RAC memoises on the column list; remount when its shape changes (visibility, loading drops the checkbox column).
          key={visibleCols.map((c) => c.id).join("|") + (isLoading ? ":loading" : "")}
          aria-label={props["aria-label"]}
          dense={dense}
          selectionMode={isLoading ? "none" : selectionMode}
          selectedKeys={new Set([...allSelected].filter((k) => pageKeys.has(k)))}
          onSelectionChange={onTableSelection}
          sortDescriptor={sort}
          onSortChange={(d) => { setSort(d); setPage(1) }}
          onRowAction={onRowAction && !isLoading ? (key) => { const r = rows.find((x) => getRowId(x) === key); if (r) onRowAction(r) } : undefined}
          aria-busy={isLoading || undefined}
        >
          <TableHeader columns={visibleCols}>
            {(col) => (
              <Column
                id={col.id}
                isRowHeader={col.id === rowHeaderId}
                allowsSorting={!!col.sortable && !isLoading}
                align={col.align}
                style={col.width != null ? { width: col.width } : undefined}
              >
                {col.header}
              </Column>
            )}
          </TableHeader>
          {isLoading ? (
            <TableBody items={skeletons} dependencies={[visibleCols]}>
              {(item) => (
                <Row id={\`sk-\${item.__skeleton}\`} columns={visibleCols}>
                  {(col) => (
                    <Cell align={col.align}>
                      <Skeleton
                        shape="text"
                        className={cn("inline-block align-middle", col.align === "end" && "ml-auto")}
                        style={{ width: \`\${45 + ((item.__skeleton * 37 + col.id.length * 13) % 45)}%\`, maxWidth: 220 }}
                      />
                    </Cell>
                  )}
                </Row>
              )}
            </TableBody>
          ) : (
            <TableBody
              items={pageRows}
              dependencies={[visibleCols, allSelected]}
              renderEmptyState={() =>
                rows.length > 0 ? (
                  <EmptyState
                    size="sm"
                    icon={<SearchX />}
                    title="No matching results"
                    description={\`Nothing matches “\${query}”. Try a different search.\`}
                    actions={<Button size="sm" variant="outline" onPress={() => setQuery("")}>Clear search</Button>}
                  />
                ) : (
                  emptyState ?? <EmptyState size="sm" icon={<Columns3 />} title="No records yet" description="Rows you add will show up here." />
                )
              }
            >
              {(row) => (
                <Row id={getRowId(row)} columns={visibleCols}>
                  {(col) => <Cell align={col.align}>{col.cell ? col.cell(row) : format(valueOf(col, row))}</Cell>}
                </Row>
              )}
            </TableBody>
          )}
        </Table>
      </TableContainer>

      {pagination && !isLoading && filtered.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="tabular-nums">
              {from}–{to} of {filtered.length.toLocaleString()}
            </span>
            <span aria-hidden className="text-border">|</span>
            <PageSizeSelect value={pageSize} options={pageSizeOptions} onChange={(n) => { setPageSize(n); setPage(1) }} />
          </div>
          <nav aria-label="Pagination" className="flex items-center gap-1">
            <AriaButton aria-label="First page" className={cn(iconBtn, "hidden sm:inline-flex")} isDisabled={current === 1} onPress={() => setPage(1)}><ChevronsLeft /></AriaButton>
            <AriaButton aria-label="Previous page" className={iconBtn} isDisabled={current === 1} onPress={() => setPage(current - 1)}><ChevronLeft /></AriaButton>
            {pageList(current, pageCount).map((p, i) =>
              p === "…" ? (
                <span key={\`e\${i}\`} className="w-6 text-center">…</span>
              ) : (
                <AriaButton
                  key={p}
                  aria-label={\`Page \${p}\`}
                  aria-current={p === current ? "page" : undefined}
                  onPress={() => setPage(p)}
                  className={cn(
                    "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm tabular-nums outline-none transition-colors data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                    p === current ? "bg-foreground font-medium text-background" : "text-foreground data-[hovered]:bg-accent",
                  )}
                >
                  {p}
                </AriaButton>
              ),
            )}
            <AriaButton aria-label="Next page" className={iconBtn} isDisabled={current === pageCount} onPress={() => setPage(current + 1)}><ChevronRight /></AriaButton>
            <AriaButton aria-label="Last page" className={cn(iconBtn, "hidden sm:inline-flex")} isDisabled={current === pageCount} onPress={() => setPage(pageCount)}><ChevronsRight /></AriaButton>
          </nav>
        </div>
      ) : null}
    </div>
  )
}

function ColumnMenu<T>({ columns, visible, onChange }: { columns: DataGridColumn<T>[]; visible: Set<string>; onChange: (s: Set<string>) => void }) {
  const disabled = columns.filter((c) => c.hideable === false).map((c) => c.id)
  return (
    <MenuTrigger>
      <Button variant="outline" size="sm" className="gap-1.5">
        <Columns3 /> <span className="hidden sm:inline">Columns</span>
      </Button>
      <PopoverSurface placement="bottom end" className="min-w-52">
        <Menu
          selectionMode="multiple"
          selectedKeys={visible}
          disabledKeys={disabled}
          onSelectionChange={(keys) => {
            const next = new Set(keys === "all" ? columns.map((c) => c.id) : ([...keys] as string[]))
            disabled.forEach((k) => next.add(k))
            if (next.size > 0) onChange(next)
          }}
          className="max-h-80 overflow-auto p-1 outline-none"
        >
          <MenuSection>
            <Header className="px-2 pb-1 pt-1.5 text-xs font-medium text-muted-foreground">Toggle columns</Header>
            {columns.map((c) => (
              <MenuItem key={c.id} id={c.id} textValue={c.label ?? (typeof c.header === "string" ? c.header : c.id)} className={cn(itemStyles, "pl-8")}>
                {({ isSelected }) => (
                  <>
                    <span className="absolute left-2 flex size-4 items-center justify-center">{isSelected ? <Check className="!text-primary" /> : null}</span>
                    {c.label ?? c.header}
                  </>
                )}
              </MenuItem>
            ))}
          </MenuSection>
        </Menu>
      </PopoverSurface>
    </MenuTrigger>
  )
}

function PageSizeSelect({ value, options, onChange }: { value: number; options: number[]; onChange: (n: number) => void }) {
  return (
    <AriaSelect aria-label="Rows per page" selectedKey={value} onSelectionChange={(k) => k != null && onChange(Number(k))} className="flex items-center">
      <AriaButton className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-sm text-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
        <SelectValue>{({ selectedText }) => \`\${selectedText} per page\`}</SelectValue>
        <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
      </AriaButton>
      <PopoverSurface className="min-w-[var(--trigger-width)]">
        <ListBox>
          {options.map((n) => (
            <ListBoxItem key={n} id={n} textValue={String(n)}>{n}</ListBoxItem>
          ))}
        </ListBox>
      </PopoverSurface>
    </AriaSelect>
  )
}
`;export{e as default};