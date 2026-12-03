var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar, type AvatarProps } from "@/components/ui/avatar"

export interface OrgNode {
  id: string
  name: string
  title: string
  avatarSrc?: string
  status?: AvatarProps["status"]
  /** Small label under the title, e.g. a department or location. */
  department?: string
  children?: OrgNode[]
}

export interface OrgChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: OrgNode
  /** Custom card. Receives the node and whether its reports are collapsed. */
  renderNode?: (node: OrgNode) => React.ReactNode
  /** Collapse subtrees deeper than this level initially (root = 0). Default: everything expanded. */
  defaultCollapsedDepth?: number
  /** Highlight a node, e.g. the current user. */
  highlightId?: string
  onNodePress?: (node: OrgNode) => void
}

const countAll = (n: OrgNode): number => (n.children ?? []).reduce((s, c) => s + 1 + countAll(c), 0)

function collectCollapsed(n: OrgNode, depth: number, max: number | undefined, out: Set<string>) {
  if (max != null && depth >= max && n.children?.length) out.add(n.id)
  n.children?.forEach((c) => collectCollapsed(c, depth + 1, max, out))
  return out
}

/**
 * Org chart: a tree of people cards joined by connector lines, with collapsible teams (report counts) and horizontal
 * scrolling for wide trees. Built from nested lists so the hierarchy is announced to screen readers.
 */
export function OrgChart({ data, renderNode, defaultCollapsedDepth, highlightId, onNodePress, className, ...props }: OrgChartProps) {
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => collectCollapsed(data, 0, defaultCollapsedDepth, new Set()))
  const toggle = (id: string) => setCollapsed((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  const card = (n: OrgNode) => {
    const reports = n.children?.length ?? 0
    const isCollapsed = collapsed.has(n.id)
    const body = renderNode ? renderNode(n) : (
      <>
        <Avatar name={n.name} src={n.avatarSrc} status={n.status} size="md" />
        <div className="min-w-0 text-left">
          <p className="truncate text-sm font-semibold leading-5 tracking-tight">{n.name}</p>
          <p className="truncate text-xs text-muted-foreground">{n.title}</p>
          {n.department ? <p className="mt-1 truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground/80">{n.department}</p> : null}
        </div>
      </>
    )
    return (
      <div className="relative flex flex-col items-center">
        {onNodePress ? (
          <AriaButton
            onPress={() => onNodePress(n)}
            className={cn(
              "flex w-48 items-center gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs outline-none transition-[box-shadow,border-color]",
              "data-[hovered]:border-foreground/20 data-[hovered]:shadow-md data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
              highlightId === n.id && "border-primary/50 ring-2 ring-primary/20",
            )}
          >
            {body}
          </AriaButton>
        ) : (
          <div className={cn("flex w-48 items-center gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs", highlightId === n.id && "border-primary/50 ring-2 ring-primary/20")}>{body}</div>
        )}
        {reports ? (
          <AriaButton
            aria-expanded={!isCollapsed}
            aria-label={\`\${isCollapsed ? "Show" : "Hide"} \${reports} direct reports of \${n.name}\`}
            onPress={() => toggle(n.id)}
            className="relative z-[1] -mt-2.5 flex h-5 items-center gap-0.5 rounded-full border bg-card px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground shadow-xs outline-none transition-colors data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          >
            {isCollapsed ? countAll(n) : reports}
            <ChevronDown className={cn("size-3 transition-transform", !isCollapsed && "rotate-180")} />
          </AriaButton>
        ) : null}
      </div>
    )
  }

  const branch = (nodes: OrgNode[]): React.ReactNode => (
    <ul className="relative flex justify-center pt-6 before:absolute before:left-1/2 before:top-0 before:h-6 before:border-l before:border-border">
      {nodes.map((n) => (
        <li
          key={n.id}
          className={cn(
            "relative flex flex-col items-center px-2.5 pt-6",
            "before:absolute before:right-1/2 before:top-0 before:h-6 before:w-1/2 before:border-t before:border-border",
            "after:absolute after:left-1/2 after:top-0 after:h-6 after:w-1/2 after:border-l after:border-t after:border-border",
            "first:before:border-t-0 first:after:rounded-tl-lg",
            "last:before:rounded-tr-lg last:before:border-r last:after:border-0",
            "only:pt-0 only:before:hidden only:after:hidden",
          )}
        >
          {card(n)}
          {n.children?.length && !collapsed.has(n.id) ? branch(n.children) : null}
        </li>
      ))}
    </ul>
  )

  return (
    <div data-slot="org-chart" className={cn("overflow-auto p-4 [scrollbar-width:thin]", className)} {...props}>
      <ul className="flex min-w-max justify-center">
        <li className="flex flex-col items-center">
          {card(data)}
          {data.children?.length && !collapsed.has(data.id) ? branch(data.children) : null}
        </li>
      </ul>
    </div>
  )
}
`;export{e as default};