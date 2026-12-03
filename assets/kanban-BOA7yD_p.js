var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  GridList,
  GridListItem,
  Button as AriaButton,
  DropIndicator,
  useDragAndDrop,
  isTextDropItem,
  type DropItem,
  type DropPosition,
  type Key,
} from "react-aria-components"
import { GripVertical } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type KanbanTone = "neutral" | "info" | "primary" | "warning" | "success" | "destructive" | "violet"

const toneDot: Record<KanbanTone, string> = {
  neutral: "bg-muted-foreground",
  info: "bg-info",
  primary: "bg-primary",
  warning: "bg-warning",
  success: "bg-success",
  destructive: "bg-destructive",
  violet: "bg-chart-5",
}

/** A lane on the board. */
export interface KanbanColumn {
  id: Key
  title: string
  tone?: KanbanTone
}

/** Minimum shape of a card: its id and the id of the lane it sits in. Add any fields you render. */
export interface KanbanItem {
  id: Key
  columnId: Key
}

export interface KanbanProps<T extends KanbanItem> extends Omit<React.ComponentProps<"div">, "children" | "onChange"> {
  columns: KanbanColumn[]
  /** Controlled cards, in display order. Pair with \`onItemsChange\`. */
  items?: T[]
  /** Uncontrolled initial cards. */
  defaultItems?: T[]
  /** Called with the full reordered list after every drop (columnId already updated). */
  onItemsChange?: (items: T[]) => void
  /** Called after a card moves, with its new lane and index in that lane. */
  onMove?: (item: T, toColumn: Key, index: number) => void
  /** Card body. The card surface, focus ring and drag handle are provided. */
  renderCard: (item: T) => React.ReactNode
  /** Plain-text label for each card (screen readers, typeahead, drag text). */
  getTextValue: (item: T) => string
  /** Right side of a lane header, e.g. a formatted total. */
  columnSummary?: (items: T[], column: KanbanColumn) => React.ReactNode
  /** Rendered under the cards of each lane, e.g. an "Add deal" button. */
  columnFooter?: (column: KanbanColumn) => React.ReactNode
  /** Called when a card is opened (click or Enter). */
  onCardAction?: (item: T) => void
  /** Lane width in px. Lanes grow to fill space beyond this. Default 260. */
  columnWidth?: number
}

/**
 * Drag-and-drop board: move cards between lanes and reorder within a lane, with mouse, touch, keyboard and screen readers
 * (React Aria DnD). Each lane shows a count and an optional \`columnSummary\`. Control with \`items\` + \`onItemsChange\`.
 */
export function Kanban<T extends KanbanItem>({
  columns,
  items: itemsProp,
  defaultItems,
  onItemsChange,
  onMove,
  renderCard,
  getTextValue,
  columnSummary,
  columnFooter,
  onCardAction,
  columnWidth = 260,
  className,
  ...props
}: KanbanProps<T>) {
  const [inner, setInner] = React.useState<T[]>(defaultItems ?? [])
  const items = itemsProp ?? inner
  const itemsRef = React.useRef(items)
  itemsRef.current = items
  const dragType = \`application/x-senova-kanban-\${React.useId().replace(/[^a-zA-Z0-9]/g, "")}\`

  const move = React.useCallback(
    (ids: string[], columnId: Key, target: Key | null, position: DropPosition) => {
      const all = itemsRef.current
      const set = new Set(ids)
      const moving = all.filter((i) => set.has(String(i.id))).map((i) => ({ ...i, columnId }))
      if (!moving.length) return
      const rest = all.filter((i) => !set.has(String(i.id)))
      let idx = target == null ? -1 : rest.findIndex((i) => String(i.id) === String(target))
      if (idx === -1) {
        let last = -1
        rest.forEach((i, n) => { if (i.columnId === columnId) last = n })
        idx = last === -1 ? rest.length : last + 1
      } else if (position === "after") idx += 1
      rest.splice(idx, 0, ...moving)
      if (itemsProp === undefined) setInner(rest)
      onItemsChange?.(rest)
      if (onMove) {
        const lane = rest.filter((i) => i.columnId === columnId)
        moving.forEach((m) => onMove(m, columnId, lane.findIndex((i) => i.id === m.id)))
      }
    },
    [itemsProp, onItemsChange, onMove],
  )

  return (
    <div data-slot="kanban" className={cn("flex w-full gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]", className)} {...props}>
      {columns.map((col) => (
        <Lane
          key={col.id}
          column={col}
          items={items.filter((i) => i.columnId === col.id)}
          dragType={dragType}
          move={move}
          renderCard={renderCard}
          getTextValue={getTextValue}
          summary={columnSummary}
          footer={columnFooter}
          onCardAction={onCardAction}
          width={columnWidth}
        />
      ))}
    </div>
  )
}

interface LaneProps<T extends KanbanItem> {
  column: KanbanColumn
  items: T[]
  dragType: string
  move: (ids: string[], columnId: Key, target: Key | null, position: DropPosition) => void
  renderCard: (item: T) => React.ReactNode
  getTextValue: (item: T) => string
  summary?: (items: T[], column: KanbanColumn) => React.ReactNode
  footer?: (column: KanbanColumn) => React.ReactNode
  onCardAction?: (item: T) => void
  width: number
}

async function readIds(items: DropItem[], type: string) {
  return Promise.all(items.filter(isTextDropItem).map((i) => i.getText(type)))
}

function Lane<T extends KanbanItem>({ column, items, dragType, move, renderCard, getTextValue, summary, footer, onCardAction, width }: LaneProps<T>) {
  const { dragAndDropHooks } = useDragAndDrop<T>({
    getItems: (keys, values) =>
      [...keys].map((k) => {
        const item = values.find((v) => v.id === k)
        return { [dragType]: String(k), "text/plain": item ? getTextValue(item) : String(k) }
      }),
    acceptedDragTypes: [dragType],
    getDropOperation: () => "move",
    onReorder: (e) => move([...e.keys].map(String), column.id, e.target.key, e.target.dropPosition),
    onInsert: async (e) => move(await readIds(e.items, dragType), column.id, e.target.key, e.target.dropPosition),
    onRootDrop: async (e) => move(await readIds(e.items, dragType), column.id, null, "on"),
    renderDropIndicator: (target) => (
      <DropIndicator
        target={target}
        className="relative h-0 outline-none before:absolute before:inset-x-1 before:-top-[5px] before:h-0.5 before:rounded-full before:transition-colors data-[drop-target]:before:bg-primary"
      />
    ),
  })
  const tone = column.tone ?? "neutral"

  return (
    <section
      aria-label={column.title}
      className="flex shrink-0 grow basis-0 flex-col rounded-xl border bg-muted/40"
      style={{ minWidth: width }}
    >
      <header className="flex items-center gap-2 px-3 pb-1 pt-3">
        <span aria-hidden className={cn("size-2 rounded-full", toneDot[tone])} />
        <h3 className="text-sm font-semibold tracking-tight">{column.title}</h3>
        <span className="rounded-full bg-background px-1.5 py-px text-xs font-medium tabular-nums text-muted-foreground ring-1 ring-border" aria-label={\`\${items.length} cards\`}>
          {items.length}
        </span>
        {summary ? <span className="ml-auto text-xs font-medium tabular-nums text-muted-foreground">{summary(items, column)}</span> : null}
      </header>
      <GridList
        aria-label={\`\${column.title} cards\`}
        items={items}
        dragAndDropHooks={dragAndDropHooks}
        onAction={onCardAction ? (key) => { const it = items.find((i) => i.id === key); if (it) onCardAction(it) } : undefined}
        renderEmptyState={() => (
          <div className="flex h-24 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">Drop cards here</div>
        )}
        className={cn(
          "flex min-h-28 flex-1 flex-col rounded-lg p-2 outline-none transition-colors",
          "data-[drop-target]:bg-primary/[0.06] data-[drop-target]:ring-2 data-[drop-target]:ring-primary/40 data-[drop-target]:ring-inset",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
        )}
      >
        {(item) => (
          <GridListItem
            id={item.id}
            textValue={getTextValue(item)}
            className={cn(
              "group relative mb-2 rounded-lg border bg-card p-3 text-sm text-card-foreground shadow-xs outline-none transition-[box-shadow,border-color,opacity,transform]",
              "data-[hovered]:border-foreground/15 data-[hovered]:shadow-sm",
              "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
              "data-[dragging]:scale-[0.98] data-[dragging]:opacity-40",
              onCardAction && "cursor-pointer",
            )}
          >
            <AriaButton
              slot="drag"
              aria-label={\`Move \${getTextValue(item)}\`}
              className="absolute right-1.5 top-1.5 z-[1] flex size-6 items-center justify-center rounded-md text-muted-foreground opacity-0 outline-none transition-opacity group-data-[hovered]:opacity-100 data-[focus-visible]:opacity-100 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[hovered]:bg-accent"
            >
              <GripVertical className="size-4" />
            </AriaButton>
            {renderCard(item)}
          </GridListItem>
        )}
      </GridList>
      {footer ? <div className="px-2 pb-2">{footer(column)}</div> : null}
    </section>
  )
}
`;export{e as default};