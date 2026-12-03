var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  Popover as AriaPopover,
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent,
  type Key,
  type Selection,
} from "react-aria-components"
import { ChevronRight, ChevronsUpDown, SearchX, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { popoverSurface } from "@/components/ui/popover"
import { SearchField } from "@/components/ui/search-field"
import { CheckboxIndicator } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"

/** One node in a TreeSelect hierarchy. Ids must be unique across the whole tree. */
export interface TreeSelectNode {
  id: Key
  label: string
  /** Small trailing text in the list, e.g. a head count. */
  meta?: React.ReactNode
  /** Leading icon in the list. */
  icon?: React.ReactNode
  children?: TreeSelectNode[]
  isDisabled?: boolean
}

interface BaseProps {
  /** The hierarchy to pick from. */
  items: TreeSelectNode[]
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: React.ReactNode
  isInvalid?: boolean
  isRequired?: boolean
  isDisabled?: boolean
  placeholder?: string
  searchPlaceholder?: string
  /** Separator between path segments in the trigger. Default "›". */
  separator?: string
  /** Show the clear button in the trigger when something is selected. Default true. */
  isClearable?: boolean
  /** Ids expanded the first time the popover opens (ancestors of the selection always open). */
  defaultExpandedKeys?: Iterable<Key>
  "aria-label"?: string
  className?: string
}

export interface TreeSelectSingleProps extends BaseProps {
  selectionMode?: "single"
  value?: Key | null
  defaultValue?: Key | null
  onChange?: (key: Key | null) => void
  /** Allow choosing a branch (e.g. a whole site), not just leaves. Default false: pressing a branch expands it. */
  allowsBranchSelection?: boolean
}

export interface TreeSelectMultipleProps extends BaseProps {
  selectionMode: "multiple"
  /** Selected leaf ids. Branches show as checked when all their leaves are, indeterminate when some are. */
  value?: Key[]
  defaultValue?: Key[]
  onChange?: (keys: Key[]) => void
  /** How many summary chips the trigger shows before "+N". Default 2. */
  maxChips?: number
}

export type TreeSelectProps = TreeSelectSingleProps | TreeSelectMultipleProps

/* ---------- tree helpers (exported for forms that need them) ---------- */

interface Indexed {
  node: TreeSelectNode
  parent: Key | null
  leaves: Key[]
}

function indexTree(items: TreeSelectNode[]) {
  const map = new Map<Key, Indexed>()
  const walk = (nodes: TreeSelectNode[], parent: Key | null): Key[] => {
    const all: Key[] = []
    for (const node of nodes) {
      const leaves = node.children?.length ? walk(node.children, node.id) : node.isDisabled ? [] : [node.id]
      map.set(node.id, { node, parent, leaves })
      all.push(...leaves)
    }
    return all
  }
  walk(items, null)
  return map
}

/** The labels from the root down to \`key\`, e.g. ["Northwind", "Austin", "Crew B"]. */
export function getTreePath(items: TreeSelectNode[], key: Key): string[] {
  const out: string[] = []
  const find = (nodes: TreeSelectNode[]): boolean => {
    for (const n of nodes) {
      out.push(n.label)
      if (n.id === key || (n.children && find(n.children))) return true
      out.pop()
    }
    return false
  }
  find(items)
  return out
}

/** The smallest set of nodes that covers the selected leaves: a fully selected branch replaces its leaves. */
export function getCoveringKeys(items: TreeSelectNode[], leafKeys: Iterable<Key>): Key[] {
  const sel = new Set(leafKeys)
  const out: Key[] = []
  const walk = (nodes: TreeSelectNode[]) => {
    for (const n of nodes) {
      if (!n.children?.length) {
        if (sel.has(n.id)) out.push(n.id)
        continue
      }
      const leaves = indexTree([n]).get(n.id)!.leaves
      if (leaves.length && leaves.every((l) => sel.has(l))) out.push(n.id)
      else walk(n.children)
    }
  }
  walk(items)
  return out
}

const fold = (s: string) => s.normalize("NFD").replace(/\\p{M}/gu, "").toLowerCase()

/** Wrap the first case- and accent-insensitive match of \`query\` in a <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  // Fold character by character so match indices map back to the original string.
  let folded = ""
  const starts: number[] = []
  for (let i = 0; i < text.length; i++) {
    starts.push(folded.length)
    folded += fold(text[i])
  }
  const at = folded.indexOf(fold(query))
  if (at < 0) return <>{text}</>
  const from = starts.findIndex((s) => s >= at)
  let to = starts.findIndex((s) => s >= at + fold(query).length)
  if (to < 0) to = text.length
  return (
    <>
      {text.slice(0, from)}
      <mark className="rounded-[3px] bg-warning/25 px-px text-foreground">{text.slice(from, to)}</mark>
      {text.slice(to)}
    </>
  )
}

/** Keep nodes that match, plus their parents. Returns the pruned tree and the branches to open. */
function filterTree(items: TreeSelectNode[], query: string) {
  const q = fold(query.trim())
  const open = new Set<Key>()
  if (!q) return { nodes: items, open, count: -1 }
  let count = 0
  const walk = (nodes: TreeSelectNode[]): TreeSelectNode[] => {
    const out: TreeSelectNode[] = []
    for (const n of nodes) {
      const self = fold(n.label).includes(q)
      const kids = n.children ? walk(n.children) : []
      if (self) count++
      if (kids.length) {
        open.add(n.id)
        out.push({ ...n, children: self ? n.children : kids })
      } else if (self) out.push(n)
    }
    return out
  }
  return { nodes: walk(items), open, count }
}

/* ---------- component ---------- */

const rowStyles = cn(
  "group relative flex min-h-8 cursor-default select-none items-center gap-1 rounded-md py-1 pr-2 text-sm text-foreground/85 outline-none",
  "pl-[calc((var(--tree-item-level)_-_1)_*_1.125rem_+_0.25rem)]",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground",
  "data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring",
  "data-[disabled]:opacity-50",
)

/**
 * Pick one or many nodes from a hierarchy (accounts › sites › crews, categories) in a searchable popover tree.
 * \`selectionMode="multiple"\` adds checkboxes with indeterminate parents; the value is always leaf ids (or one id when single).
 */
export function TreeSelect(props: TreeSelectProps) {
  const {
    items,
    label,
    description,
    errorMessage,
    isInvalid,
    isRequired,
    isDisabled,
    placeholder = "Select…",
    searchPlaceholder = "Search",
    separator = "›",
    isClearable = true,
    defaultExpandedKeys,
    className,
  } = props
  const multiple = props.selectionMode === "multiple"
  const index = React.useMemo(() => indexTree(items), [items])

  // Value: single key or leaf keys, controlled or not.
  const [innerSingle, setInnerSingle] = React.useState<Key | null>(!multiple ? (props.defaultValue ?? null) : null)
  const [innerMulti, setInnerMulti] = React.useState<Key[]>(multiple ? (props.defaultValue ?? []) : [])
  const single: Key | null = !multiple ? (props.value !== undefined ? props.value : innerSingle) : null
  const multi: Key[] = multiple ? (props.value ?? innerMulti) : []

  const setSingle = (k: Key | null) => {
    if (multiple) return
    setInnerSingle(k)
    props.onChange?.(k)
  }
  const setMulti = (keys: Key[]) => {
    if (!multiple) return
    setInnerMulti(keys)
    props.onChange?.(keys)
  }

  const [isOpen, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [expanded, setExpanded] = React.useState<Set<Key>>(() => new Set(defaultExpandedKeys ?? []))
  const [searchExpanded, setSearchExpanded] = React.useState<Set<Key>>(new Set())
  const filtered = React.useMemo(() => filterTree(items, query), [items, query])
  const searching = filtered.count >= 0

  const ancestorsOf = (k: Key) => {
    const out: Key[] = []
    let p = index.get(k)?.parent ?? null
    while (p != null) {
      out.push(p)
      p = index.get(p)?.parent ?? null
    }
    return out
  }

  const onOpenChange = (open: boolean) => {
    setOpen(open)
    if (open) {
      setQuery("")
      const keys = multiple ? multi : single != null ? [single] : []
      setExpanded((prev) => new Set([...prev, ...keys.flatMap(ancestorsOf)]))
    }
  }

  // Selection shown in the tree: leaves plus fully selected branches. Partial branches are indeterminate.
  const leafSet = new Set(multi)
  const stateOf = (k: Key): "on" | "off" | "some" => {
    const leaves = index.get(k)?.leaves ?? []
    if (!leaves.length) return "off"
    const n = leaves.filter((l) => leafSet.has(l)).length
    return n === 0 ? "off" : n === leaves.length ? "on" : "some"
  }
  const treeSelected: Set<Key> = multiple
    ? new Set([...index.keys()].filter((k) => stateOf(k) === "on"))
    : new Set(single != null ? [single] : [])

  const onSelectionChange = (keys: Selection) => {
    if (multiple) {
      if (keys === "all") return setMulti([...new Set([...index.values()].flatMap((v) => v.leaves))])
      const next = new Set(multi)
      for (const k of keys) if (!treeSelected.has(k)) index.get(k)?.leaves.forEach((l) => next.add(l))
      for (const k of treeSelected) if (!keys.has(k)) index.get(k)?.leaves.forEach((l) => next.delete(l))
      // Keep the order of the tree so the value is stable.
      const order = [...index.values()].flatMap((v) => (v.node.children?.length ? [] : [v.node.id]))
      return setMulti(order.filter((k) => next.has(k)))
    }
    if (keys === "all") return
    const k = [...keys][0]
    if (k == null) return
    const isBranch = !!index.get(k)?.node.children?.length
    if (isBranch && !(props as TreeSelectSingleProps).allowsBranchSelection) {
      toggleExpanded(k)
      return
    }
    setSingle(k)
    setOpen(false)
  }

  const toggleExpanded = (k: Key) => {
    const set = searching ? searchExpanded : expanded
    const next = new Set(set)
    if (next.has(k)) next.delete(k)
    else next.add(k)
    if (searching) setSearchExpanded(next)
    else setExpanded(next)
  }

  const triggerRef = React.useRef<HTMLDivElement>(null)
  const treeRef = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState<number>()
  React.useEffect(() => {
    const el = triggerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const labelId = React.useId()
  const descId = React.useId()
  const errId = React.useId()
  const hasValue = multiple ? multi.length > 0 : single != null
  const covering = multiple ? getCoveringKeys(items, multi) : []
  const maxChips = multiple ? (props.maxChips ?? 2) : 0

  const renderNodes = (nodes: TreeSelectNode[]): React.ReactNode =>
    nodes.map((n) => {
      const hasKids = !!n.children?.length
      const state = multiple ? stateOf(n.id) : treeSelected.has(n.id) ? "on" : "off"
      return (
        <AriaTreeItem key={n.id} id={n.id} textValue={n.label} isDisabled={n.isDisabled || (multiple && hasKids && !index.get(n.id)?.leaves.length)} className={rowStyles}>
          <TreeItemContent>
            {({ isExpanded, level }) => (
              <>
                {level > 1 ? (
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-border" style={{ left: \`calc(\${level - 2} * 1.125rem + 0.25rem + 0.5rem)\` }} />
                ) : null}
                {hasKids ? (
                  <AriaButton slot="chevron" className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground outline-none data-[hovered]:text-foreground">
                    <ChevronRight aria-hidden className={cn("size-3.5 transition-transform duration-200 ease-out-expo", isExpanded && "rotate-90")} />
                  </AriaButton>
                ) : (
                  <span aria-hidden className="size-5 shrink-0" />
                )}
                {multiple ? (
                  <span aria-hidden className="group/checkbox mr-1 flex" data-selected={state === "on" || undefined} data-indeterminate={state === "some" || undefined}>
                    <CheckboxIndicator size="sm" />
                  </span>
                ) : null}
                {n.icon ? <span className={cn("mr-1 flex shrink-0 text-muted-foreground [&_svg]:size-4", state === "on" && "text-primary")}>{n.icon}</span> : null}
                <span className={cn("min-w-0 flex-1 truncate", state === "on" && "font-medium text-foreground", !multiple && state === "on" && "text-primary")}>
                  <Highlight text={n.label} query={query.trim()} />
                </span>
                {n.meta ? <span className="ml-2 shrink-0 text-xs tabular-nums text-muted-foreground">{n.meta}</span> : null}
                {!multiple && state === "on" ? <span aria-hidden className="ml-1 size-1.5 shrink-0 rounded-full bg-primary" /> : null}
              </>
            )}
          </TreeItemContent>
          {hasKids ? renderNodes(n.children!) : null}
        </AriaTreeItem>
      )
    })

  const singlePath = single != null ? getTreePath(items, single) : []

  return (
    <div className={cn("group flex min-w-0 flex-col gap-1.5", className)} data-invalid={isInvalid || undefined}>
      {label ? (
        <Label id={labelId} elementType="span">
          {label}
          {isRequired ? <span aria-hidden className="ml-0.5 text-destructive">*</span> : null}
        </Label>
      ) : null}
      <div
          ref={triggerRef}
          className={cn(
            "relative flex h-9 w-full min-w-0 items-center rounded-lg border border-input bg-background shadow-xs transition-[border-color,box-shadow]",
            "hover:border-foreground/25 has-[[data-focus-visible]]:border-ring has-[[data-focus-visible]]:ring-[3px] has-[[data-focus-visible]]:ring-ring/40",
            isOpen && "border-ring ring-[3px] ring-ring/40",
            isInvalid && "border-destructive",
            isDisabled && "pointer-events-none opacity-50",
          )}
        >
          <AriaButton
            isDisabled={isDisabled}
            onPress={() => onOpenChange(!isOpen)}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            aria-labelledby={label ? \`\${labelId} \${labelId}-value\` : undefined}
            aria-label={label ? undefined : props["aria-label"]}
            aria-describedby={[description ? descId : "", isInvalid && errorMessage ? errId : ""].filter(Boolean).join(" ") || undefined}
            aria-invalid={isInvalid || undefined}
            aria-required={isRequired || undefined}
            className="flex h-full min-w-0 flex-1 cursor-default items-center gap-1 rounded-lg pl-3 pr-1 text-left text-sm outline-none"
          >
            <span id={\`\${labelId}-value\`} className="flex min-w-0 flex-1 items-center gap-1">
              {!hasValue ? (
                <span className="truncate text-muted-foreground/70">{placeholder}</span>
              ) : multiple ? (
                <>
                  {covering.slice(0, maxChips).map((k) => {
                    const path = getTreePath(items, k)
                    return (
                      <span key={k} title={path.join(\` \${separator} \`)} className="flex h-6 min-w-0 shrink items-center gap-1 rounded-md bg-secondary px-2 text-xs font-medium text-secondary-foreground">
                        <span className="truncate">{path[path.length - 1]}</span>
                        {index.get(k)?.node.children?.length ? <span className="shrink-0 font-normal text-muted-foreground">· all</span> : null}
                      </span>
                    )
                  })}
                  {covering.length > maxChips ? (
                    <span className="shrink-0 rounded-md px-1.5 text-xs font-medium tabular-nums text-muted-foreground">+{covering.length - maxChips}</span>
                  ) : null}
                </>
              ) : (
                singlePath.map((seg, i) => {
                  const last = i === singlePath.length - 1
                  return (
                    <React.Fragment key={i}>
                      {i > 0 ? <span aria-hidden className="shrink-0 text-muted-foreground/60">{separator}</span> : null}
                      <span className={cn("truncate", last ? "shrink-0 font-medium text-foreground" : "min-w-0 text-muted-foreground")}>{seg}</span>
                    </React.Fragment>
                  )
                })
              )}
            </span>
            {!(isClearable && hasValue) ? <ChevronsUpDown aria-hidden className="mr-1.5 size-4 shrink-0 text-muted-foreground" /> : null}
          </AriaButton>
          {isClearable && hasValue ? (
            <AriaButton
              aria-label="Clear selection"
              onPress={() => (multiple ? setMulti([]) : setSingle(null))}
              className="mr-1.5 flex size-6 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              <X aria-hidden className="size-3.5" />
            </AriaButton>
          ) : null}
        </div>
        <AriaPopover
          triggerRef={triggerRef}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          offset={6}
          placement="bottom start"
          style={{ width }}
          className={cn(popoverSurface, "flex min-w-72 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden")}
        >
          <AriaDialog aria-label={typeof label === "string" ? label : (props["aria-label"] ?? "Choose")} className="flex max-h-[inherit] min-h-0 flex-col outline-none">
            <div className="border-b p-2">
              <SearchField
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                size="sm"
                autoFocus
                value={query}
                onChange={(q) => {
                  setQuery(q)
                  setSearchExpanded(filterTree(items, q).open)
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault()
                    treeRef.current?.focus()
                  } else e.continuePropagation()
                }}
              />
            </div>
            <AriaTree
              ref={treeRef}
              aria-label={typeof label === "string" ? label : (props["aria-label"] ?? "Options")}
              selectionMode={multiple ? "multiple" : "single"}
              selectionBehavior="toggle"
              disallowEmptySelection={false}
              escapeKeyBehavior="none"
              selectedKeys={treeSelected}
              onSelectionChange={onSelectionChange}
              expandedKeys={searching ? searchExpanded : expanded}
              onExpandedChange={(keys) => (searching ? setSearchExpanded(new Set(keys)) : setExpanded(new Set(keys)))}
              renderEmptyState={() => (
                <div className="flex flex-col items-center gap-1.5 px-3 py-6 text-center text-sm text-muted-foreground">
                  <SearchX aria-hidden className="size-5 text-muted-foreground/70" />
                  <span>
                    No matches for “<span className="font-medium text-foreground">{query}</span>”
                  </span>
                </div>
              )}
              className="max-h-72 min-h-0 flex-1 overflow-auto p-1 outline-none"
            >
              {renderNodes(filtered.nodes)}
            </AriaTree>
            {multiple ? (
              <div className="flex items-center gap-2 border-t px-3 py-2">
                <span className="flex-1 text-xs tabular-nums text-muted-foreground">{multi.length ? \`\${multi.length} selected\` : "Nothing selected"}</span>
                <Button size="xs" variant="ghost" isDisabled={!multi.length} onPress={() => setMulti([])}>
                  Clear
                </Button>
                <Button size="xs" onPress={() => setOpen(false)}>
                  Done
                </Button>
              </div>
            ) : searching ? (
              <div className="border-t px-3 py-1.5 text-xs text-muted-foreground" aria-live="polite">
                {filtered.count} {filtered.count === 1 ? "match" : "matches"}
              </div>
            ) : null}
          </AriaDialog>
        </AriaPopover>
      {description ? (
        <p id={descId} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
      {isInvalid && errorMessage ? (
        <p id={errId} className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}
`;export{e as default};