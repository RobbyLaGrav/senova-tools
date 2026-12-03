var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useMove } from "react-aria"
import { Button as AriaButton, type Key } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

export const fieldArrayRowVariants = cva(
  "group/row relative flex items-start gap-2 bg-card py-3 pl-1.5 pr-2 outline-none transition-[background-color,box-shadow,opacity,translate] sm:pr-3",
  {
    variants: {
      variant: {
        card: "rounded-xl border shadow-xs",
        divided: "border-b last:border-b-0",
      },
    },
    defaultVariants: { variant: "card" },
  },
)

/** Move one item from \`from\` to \`to\`, returning a new array. Exported for custom repeatable lists. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return items
  const next = items.slice()
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it)
  return next
}

export interface FieldArrayProps<T extends { id: Key }> extends Omit<React.ComponentProps<"div">, "children" | "onChange" | "defaultValue"> {
  /** Controlled rows. Pair with \`onChange\`. Each row needs a stable \`id\`. */
  value?: T[]
  defaultValue?: T[]
  onChange?: (rows: T[]) => void
  /** Makes a new, blank row when Add is pressed. Give it a fresh \`id\`. */
  createItem: () => T
  /** Render the fields of one row. \`update\` merges a patch into that row. */
  children: (index: number, item: T, update: (patch: Partial<T>) => void) => React.ReactNode
  /** Accessible name of the whole list, e.g. "Contacts". Shown as the heading unless \`hideLabel\`. */
  label: string
  hideLabel?: boolean
  description?: React.ReactNode
  /** Short name of one row for buttons, toasts and announcements, e.g. "contact". */
  itemName?: string
  /** A readable name for a specific row ("Maya Chen"); defaults to "<itemName> <n>". */
  getItemLabel?: (item: T, index: number) => string
  /** Fewest rows allowed; Remove is disabled at this count. Default 0. */
  min?: number
  /** Most rows allowed; Add is disabled at this count. */
  max?: number
  /** Shown when there are no rows. Defaults to a short dashed placeholder with an Add button. */
  emptyState?: React.ReactNode
  /** Show an Undo toast after removing a row (needs a \`<Toaster />\`). Default true. */
  undoToast?: boolean
  variant?: VariantProps<typeof fieldArrayRowVariants>["variant"]
}

/**
 * Repeatable rows of fields with add, remove (with Undo), reorder by drag handle, Alt+Up / Alt+Down or move buttons,
 * min/max limits and an empty state. Rows need a stable \`id\`; render fields with the \`children(index, item, update)\` prop.
 */
export function FieldArray<T extends { id: Key }>({
  value,
  defaultValue,
  onChange,
  createItem,
  children,
  label,
  hideLabel,
  description,
  itemName = "row",
  getItemLabel,
  min = 0,
  max,
  emptyState,
  undoToast = true,
  variant = "card",
  className,
  ...props
}: FieldArrayProps<T>) {
  const [inner, setInner] = React.useState<T[]>(defaultValue ?? [])
  const rows = value ?? inner
  const rowsRef = React.useRef(rows)
  rowsRef.current = rows
  const labelId = React.useId()
  const descId = React.useId()
  const [message, setMessage] = React.useState("")
  const rowEls = React.useRef(new Map<Key, HTMLDivElement>())
  const refocus = React.useRef<{ id: Key; selector: string } | null>(null)
  const [drag, setDrag] = React.useState<{ id: Key; dy: number; target: number } | null>(null)
  const dragRef = React.useRef(drag)
  dragRef.current = drag

  const commit = React.useCallback(
    (next: T[]) => {
      rowsRef.current = next
      if (value === undefined) setInner(next)
      onChange?.(next)
    },
    [value, onChange],
  )

  const nameOf = (item: T, index: number) => getItemLabel?.(item, index)?.trim() || \`\${cap(itemName)} \${index + 1}\`
  const announce = (text: string) => setMessage((m) => (m === text ? \`\${text}\xA0\` : text))
  const canAdd = max === undefined || rows.length < max
  const canRemove = rows.length > min

  // Keep focus on the same control after its row moves in the DOM.
  React.useLayoutEffect(() => {
    const r = refocus.current
    if (!r) return
    refocus.current = null
    const el = rowEls.current.get(r.id)?.querySelector<HTMLElement>(r.selector)
    if (el && document.activeElement !== el) el.focus()
  })

  const add = () => {
    if (!canAdd) return
    const item = createItem()
    commit([...rowsRef.current, item])
    announce(\`\${cap(itemName)} \${rowsRef.current.length} added\`)
    refocus.current = { id: item.id, selector: "input, textarea, select, [role=button]" }
  }

  const update = (id: Key, patch: Partial<T>) => commit(rowsRef.current.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const move = (id: Key, to: number, selector?: string) => {
    const list = rowsRef.current
    const from = list.findIndex((r) => r.id === id)
    if (from === -1 || to < 0 || to >= list.length || to === from) return
    const label = nameOf(list[from], from)
    commit(moveItem(list, from, to))
    announce(\`\${label} moved to position \${to + 1} of \${list.length}\`)
    if (selector) refocus.current = { id, selector }
  }

  const remove = (id: Key) => {
    const list = rowsRef.current
    const index = list.findIndex((r) => r.id === id)
    if (index === -1 || list.length <= min) return
    const item = list[index]
    const label = nameOf(item, index)
    commit(list.filter((r) => r.id !== id))
    announce(\`\${label} removed\`)
    // Move focus to a neighbour so keyboard users don't lose their place.
    const neighbour = list[index + 1] ?? list[index - 1]
    if (neighbour) refocus.current = { id: neighbour.id, selector: "[data-remove]" }
    if (undoToast) {
      toast(\`\${label} removed\`, {
        action: {
          label: "Undo",
          onAction: () => {
            const cur = rowsRef.current
            if (cur.some((r) => r.id === item.id)) return
            const next = cur.slice()
            next.splice(Math.min(index, next.length), 0, item)
            commit(next)
            announce(\`\${label} restored\`)
          },
        },
      })
    }
  }

  const onRowKeyDown = (id: Key, index: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return
    e.preventDefault()
    const active = document.activeElement as HTMLElement | null
    const key = active?.getAttribute("data-fa-focus")
    const selector = key ? \`[data-fa-focus="\${key}"]\` : active?.id ? \`#\${CSS.escape(active.id)}\` : active?.getAttribute("name") ? \`[name="\${active.getAttribute("name")}"]\` : "[data-handle]"
    move(id, e.key === "ArrowUp" ? index - 1 : index + 1, selector)
  }

  // Row geometry captured when a pointer drag starts, so the target index is stable while rows shift.
  const geometry = React.useRef<{ mids: number[]; start: number; height: number }>({ mids: [], start: 0, height: 0 })
  const beginDrag = (id: Key, index: number) => {
    const els = rowsRef.current.map((r) => rowEls.current.get(r.id))
    const rects = els.map((el) => el?.getBoundingClientRect())
    geometry.current = {
      mids: rects.map((r) => (r ? r.top + r.height / 2 : 0)),
      start: rects[index] ? rects[index]!.top + rects[index]!.height / 2 : 0,
      height: rects[index]?.height ?? 0,
    }
    setDrag({ id, dy: 0, target: index })
  }
  const dragTo = (id: Key, index: number, dy: number) => {
    const g = geometry.current
    const y = g.start + dy
    let target = index
    g.mids.forEach((m, i) => {
      if (i < index && y < m) target = Math.min(target, i)
      if (i > index && y > m) target = Math.max(target, i)
    })
    dragRef.current = { id, dy, target }
    setDrag(dragRef.current)
  }
  const endDrag = (id: Key) => {
    const d = dragRef.current
    setDrag(null)
    if (d && d.id === id) move(id, d.target, "[data-handle]")
  }

  const dragIndex = drag ? rows.findIndex((r) => r.id === drag.id) : -1
  const shiftFor = (i: number) => {
    if (!drag || dragIndex === -1 || i === dragIndex) return 0
    const h = geometry.current.height + (variant === "card" ? 8 : 0)
    if (dragIndex < drag.target && i > dragIndex && i <= drag.target) return -h
    if (dragIndex > drag.target && i < dragIndex && i >= drag.target) return h
    return 0
  }

  return (
    <div
      {...props}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={description ? descId : undefined}
      className={cn("@container flex w-full flex-col gap-3", className)}
    >
      <div className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-1", hideLabel && "sr-only")}>
        <div className="flex min-w-0 flex-col gap-1">
          <span id={labelId} className="text-sm font-medium leading-none text-foreground">{label}</span>
          {description ? <span id={descId} className="text-xs text-muted-foreground">{description}</span> : null}
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          {rows.length}
          {max !== undefined ? \` of \${max}\` : ""} {rows.length === 1 ? itemName : plural(itemName)}
        </span>
      </div>

      {rows.length === 0 ? (
        emptyState ?? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">No {plural(itemName)} yet.</p>
            <Button size="sm" variant="outline" onPress={add} isDisabled={!canAdd}>
              <Plus /> Add {itemName}
            </Button>
          </div>
        )
      ) : (
        <div className={cn("flex flex-col", variant === "card" ? "gap-2" : "overflow-hidden rounded-xl border bg-card shadow-xs")}>
          {rows.map((item, index) => {
            const name = nameOf(item, index)
            const dragging = drag?.id === item.id
            return (
              <FieldArrayRow
                key={item.id}
                ref={(el) => {
                  if (el) rowEls.current.set(item.id, el)
                  else rowEls.current.delete(item.id)
                }}
                name={name}
                index={index}
                count={rows.length}
                variant={variant}
                dragging={dragging}
                offset={dragging ? drag!.dy : shiftFor(index)}
                canRemove={canRemove}
                onKeyDown={onRowKeyDown(item.id, index)}
                onMoveUp={() => move(item.id, index - 1, index - 1 === 0 ? "[data-move=down]" : "[data-move=up]")}
                onMoveDown={() => move(item.id, index + 1, index + 1 === rows.length - 1 ? "[data-move=up]" : "[data-move=down]")}
                onRemove={() => remove(item.id)}
                onDragStart={() => beginDrag(item.id, index)}
                onDrag={(dy) => dragTo(item.id, index, dy)}
                onDragEnd={() => endDrag(item.id)}
                onKeyMove={(dir) => move(item.id, index + dir, "[data-handle]")}
              >
                {children(index, item, (patch) => update(item.id, patch))}
              </FieldArrayRow>
            )
          })}
        </div>
      )}

      {rows.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Button size="sm" variant="outline" onPress={add} isDisabled={!canAdd}>
            <Plus /> Add {itemName}
          </Button>
          {!canAdd ? <span className="text-xs text-muted-foreground">You can add up to {max} {plural(itemName)}.</span> : null}
          {min > 0 && !canRemove ? <span className="text-xs text-muted-foreground">At least {min} {min === 1 ? itemName : plural(itemName)} required.</span> : null}
        </div>
      ) : null}

      <div aria-live="polite" aria-atomic className="sr-only">{message}</div>
    </div>
  )
}

interface FieldArrayRowProps {
  ref: React.Ref<HTMLDivElement>
  name: string
  index: number
  count: number
  variant: "card" | "divided" | null | undefined
  dragging: boolean
  offset: number
  canRemove: boolean
  children: React.ReactNode
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
  onDragStart: () => void
  onDrag: (dy: number) => void
  onDragEnd: () => void
  onKeyMove: (dir: -1 | 1) => void
}

const iconBtn =
  "flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-35 [&_svg]:size-3.5"

function FieldArrayRow({ ref, name, index, count, variant, dragging, offset, canRemove, children, onKeyDown, onMoveUp, onMoveDown, onRemove, onDragStart, onDrag, onDragEnd, onKeyMove }: FieldArrayRowProps) {
  const dy = React.useRef(0)
  const moved = React.useRef(false)
  const [hint, setHint] = React.useState(false)
  React.useEffect(() => {
    if (!hint) return
    const t = setTimeout(() => setHint(false), 2200)
    return () => clearTimeout(t)
  }, [hint])
  const { moveProps } = useMove({
    onMoveStart(e) {
      dy.current = 0
      moved.current = true
      setHint(false)
      if (e.pointerType !== "keyboard") onDragStart()
    },
    onMove(e) {
      if (e.pointerType === "keyboard") {
        // Arrow keys on the handle move one position per press.
        if (e.deltaY !== 0) onKeyMove(e.deltaY < 0 ? -1 : 1)
        return
      }
      dy.current += e.deltaY
      onDrag(dy.current)
    },
    onMoveEnd(e) {
      if (e.pointerType !== "keyboard") onDragEnd()
    },
  })
  return (
    <div
      ref={ref}
      role="group"
      aria-label={\`\${name}, \${index + 1} of \${count}\`}
      onKeyDown={onKeyDown}
      style={{ translate: offset ? \`0 \${offset}px\` : undefined }}
      className={cn(
        fieldArrayRowVariants({ variant }),
        "animate-fade-in",
        dragging ? "z-10 shadow-lg ring-1 ring-ring/40 transition-[box-shadow]" : "duration-200 ease-out-expo",
      )}
    >
      <span
        {...moveProps}
        data-handle
        tabIndex={0}
        onClick={() => {
          // A press without a drag explains how to move the row.
          if (!moved.current) setHint(true)
          moved.current = false
        }}
        role="button"
        aria-label={\`Reorder \${name}. Use arrow keys, or Alt+Up and Alt+Down from any field.\`}
        className={cn(
          "mt-5 flex h-9 w-6 shrink-0 touch-none items-center justify-center rounded-md text-muted-foreground/60 outline-none transition-colors",
          "hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          dragging ? "cursor-grabbing text-foreground" : "cursor-grab",
        )}
      >
        <GripVertical className="size-4" />
      </span>
      {hint ? (
        <span role="tooltip" className="pointer-events-none absolute left-8 top-1 z-20 animate-fade-in whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[11px] font-medium text-background shadow-md">
          Drag to move, or press ↑ ↓
        </span>
      ) : null}
      <div className="min-w-0 flex-1">{children}</div>
      <div className="mt-5 flex shrink-0 flex-col items-center gap-0.5 @md:flex-row @md:pt-1">
        <div className="flex flex-col @md:flex-row">
          <AriaButton data-move="up" aria-label={\`Move \${name} up\`} isDisabled={index === 0} onPress={onMoveUp} className={iconBtn}>
            <ArrowUp />
          </AriaButton>
          <AriaButton data-move="down" aria-label={\`Move \${name} down\`} isDisabled={index === count - 1} onPress={onMoveDown} className={iconBtn}>
            <ArrowDown />
          </AriaButton>
        </div>
        <AriaButton
          data-remove
          aria-label={\`Remove \${name}\`}
          isDisabled={!canRemove}
          onPress={onRemove}
          className={cn(iconBtn, "data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive")}
        >
          <Trash2 />
        </AriaButton>
      </div>
    </div>
  )
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function plural(s: string) {
  if (/(s|x|ch|sh)$/.test(s)) return \`\${s}es\`
  if (/[^aeiou]y$/.test(s)) return \`\${s.slice(0, -1)}ies\`
  return \`\${s}s\`
}
`;export{e as default};