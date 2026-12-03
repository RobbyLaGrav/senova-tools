var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Tree, TreeItem, TreeItemContent, Button as AriaButton, Collection, type Key } from "react-aria-components"
import { ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/ui/description-list"

interface JsonNode {
  id: string
  name: string | number | null
  value: unknown
  path: string
  depth: number
  children?: JsonNode[]
}

const isObj = (v: unknown): v is Record<string, unknown> | unknown[] => typeof v === "object" && v !== null

function pathFor(parent: string, key: string | number) {
  if (typeof key === "number") return \`\${parent}[\${key}]\`
  return /^[A-Za-z_$][\\w$]*$/.test(key) ? \`\${parent}.\${key}\` : \`\${parent}[\${JSON.stringify(key)}]\`
}

function build(value: unknown, name: string | number | null, path: string, depth: number): JsonNode {
  const node: JsonNode = { id: path, name, value, path, depth }
  if (isObj(value)) {
    const entries: [string | number, unknown][] = Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value)
    node.children = entries.map(([k, v]) => build(v, k, pathFor(path, k), depth + 1))
  }
  return node
}

function collectExpanded(node: JsonNode, maxDepth: number, out: Key[] = []) {
  if (node.children && node.depth < maxDepth) {
    out.push(node.id)
    node.children.forEach((c) => collectExpanded(c, maxDepth, out))
  }
  return out
}

function Value({ value }: { value: unknown }) {
  if (value === null) return <span className="italic text-muted-foreground">null</span>
  switch (typeof value) {
    case "string":
      return <span className="text-success">&quot;{value}&quot;</span>
    case "number":
      return <span className="text-primary">{value}</span>
    case "boolean":
      return <span className="text-chart-5">{String(value)}</span>
    default:
      return <span className="text-muted-foreground">{String(value)}</span>
  }
}

function Preview({ value }: { value: unknown[] | Record<string, unknown> }) {
  const arr = Array.isArray(value)
  const n = arr ? value.length : Object.keys(value).length
  return (
    <span className="text-muted-foreground">
      {arr ? "[" : "{"}
      <span className="mx-1 rounded bg-muted px-1 text-[11px]">{n} {arr ? (n === 1 ? "item" : "items") : n === 1 ? "key" : "keys"}</span>
      {arr ? "]" : "}"}
    </span>
  )
}

export interface JsonViewerProps {
  /** Any JSON-serialisable value. */
  data: unknown
  /** Label of the root node. Default "root". */
  rootName?: string
  /** Levels expanded initially. Default 1. */
  defaultExpandDepth?: number
  /** Show a copy-path button on hover for each row. Default true. */
  copyPath?: boolean
  /** Called with the JS path (e.g. \`$.customer.tags[0]\`) when a path is copied. */
  onCopyPath?: (path: string) => void
  maxHeight?: number | string
  className?: string
  "aria-label"?: string
}

/**
 * Collapsible JSON tree (React Aria Tree: arrow keys expand/collapse) with syntax colours, item counts and
 * copy-path buttons. Use for webhook payloads, API responses and debug panels.
 */
export function JsonViewer({ data, rootName = "root", defaultExpandDepth = 1, copyPath = true, onCopyPath, maxHeight, className, ...props }: JsonViewerProps) {
  const root = React.useMemo(() => build(data, rootName, "$", 0), [data, rootName])
  const defaultExpanded = React.useMemo(() => collectExpanded(root, defaultExpandDepth), [root, defaultExpandDepth])
  return (
    <div data-slot="json-viewer" className={cn("overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)}>
      <Tree
        aria-label={props["aria-label"] ?? "JSON"}
        items={[root]}
        defaultExpandedKeys={defaultExpanded}
        className="overflow-auto py-2 font-mono text-[12.5px] leading-6 outline-none [scrollbar-width:thin] data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
        style={{ maxHeight }}
      >
        {function render(node: JsonNode): React.ReactElement {
          const obj = isObj(node.value)
          return (
            <TreeItem
              id={node.id}
              textValue={\`\${node.name ?? ""}\`}
              className="group/row relative cursor-default outline-none data-[hovered]:bg-muted/50 data-[focus-visible]:bg-accent data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring"
            >
              <TreeItemContent>
                {({ isExpanded, hasChildItems, level }) => (
                  <div className="flex min-h-6 items-center gap-1 pr-2" style={{ paddingLeft: 8 + (level - 1) * 16 }}>
                    {hasChildItems ? (
                      <AriaButton slot="chevron" aria-label={isExpanded ? "Collapse" : "Expand"} className="flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground outline-none data-[hovered]:text-foreground">
                        <ChevronRight className={cn("size-3.5 transition-transform duration-150", isExpanded && "rotate-90")} />
                      </AriaButton>
                    ) : (
                      <span className="w-4 shrink-0" />
                    )}
                    <span className="shrink-0">
                      <span className={typeof node.name === "number" ? "text-muted-foreground" : "text-info"}>{node.name}</span>
                      <span className="text-foreground/50">:</span>
                    </span>
                    <span className="min-w-0 truncate pl-1">
                      {obj ? isExpanded ? <span className="text-muted-foreground">{Array.isArray(node.value) ? "[" : "{"}</span> : <Preview value={node.value as Record<string, unknown>} /> : <Value value={node.value} />}
                    </span>
                    {copyPath ? (
                      <span className="ml-auto flex shrink-0 items-center gap-1 pl-3 opacity-0 transition-opacity group-data-[hovered]/row:opacity-100 group-data-[focus-visible]/row:opacity-100">
                        <span className="hidden text-[11px] text-muted-foreground sm:inline">{node.path}</span>
                        <CopyButton getValue={() => { onCopyPath?.(node.path); return node.path }} label={\`Copy path \${node.path}\`} className="size-5 opacity-100" />
                      </span>
                    ) : null}
                  </div>
                )}
              </TreeItemContent>
              {node.children ? <Collection items={node.children}>{render}</Collection> : null}
            </TreeItem>
          )
        }}
      </Tree>
    </div>
  )
}
`;export{e as default};