var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ChartShell, ChartTooltip, chartColor, formatValue, useSafeId, type ValueFormat } from "@/components/ui/chart"

export interface SankeyNode {
  id: string
  label?: string
  /** Any CSS colour or token var. Defaults to the chart palette by column. */
  color?: string
}

export interface SankeyLink {
  source: string
  target: string
  value: number
}

export interface SankeyLayoutNode extends Required<SankeyNode> {
  index: number
  column: number
  value: number
  x0: number
  x1: number
  y0: number
  y1: number
  inValue: number
  outValue: number
}

export interface SankeyLayoutLink extends SankeyLink {
  index: number
  width: number
  /** Centre of the band where it leaves the source and enters the target. */
  sy: number
  ty: number
}

/**
 * Lay out a sankey: columns by longest path from the sources, node heights proportional to flow,
 * a few relaxation passes to straighten links, then links sorted at each node to avoid crossings.
 */
export function sankeyLayout(nodes: SankeyNode[], links: SankeyLink[], opts: { width: number; height: number; nodeWidth?: number; nodePadding?: number; align?: "left" | "justify" }) {
  const { width, height, nodeWidth = 12, nodePadding = 14, align = "left" } = opts
  const byId = new Map<string, number>()
  nodes.forEach((n, i) => byId.set(n.id, i))
  const valid = links.filter((l) => byId.has(l.source) && byId.has(l.target) && l.value > 0)
  const n = nodes.length
  const inV = new Array(n).fill(0)
  const outV = new Array(n).fill(0)
  valid.forEach((l) => {
    outV[byId.get(l.source)!] += l.value
    inV[byId.get(l.target)!] += l.value
  })
  // Longest path depth (graph is assumed acyclic).
  const depth = new Array(n).fill(0)
  for (let pass = 0; pass < n; pass++) {
    let changed = false
    valid.forEach((l) => {
      const s = byId.get(l.source)!
      const t = byId.get(l.target)!
      if (depth[t] < depth[s] + 1) {
        depth[t] = depth[s] + 1
        changed = true
      }
    })
    if (!changed) break
  }
  // "justify" moves sinks to the last column so endings line up; "left" keeps drop-offs next to their stage.
  const maxDepth = Math.max(0, ...depth)
  if (align === "justify")
    nodes.forEach((_, i) => {
      if (outV[i] === 0 && inV[i] > 0) depth[i] = maxDepth
    })
  const columns: number[][] = Array.from({ length: maxDepth + 1 }, () => [])
  nodes.forEach((_, i) => columns[depth[i]]!.push(i))
  const value = nodes.map((_, i) => Math.max(inV[i], outV[i]))
  const ky = Math.min(...columns.filter((c) => c.length).map((c) => (height - (c.length - 1) * nodePadding) / Math.max(1e-9, c.reduce((a, i) => a + value[i], 0))))
  const colX = (c: number) => (maxDepth === 0 ? 0 : (c / maxDepth) * (width - nodeWidth))
  const y0 = new Array<number>(n).fill(0)
  const h = value.map((v) => Math.max(1, v * ky))
  columns.forEach((col) => {
    const total = col.reduce((a, i) => a + h[i]!, 0) + (col.length - 1) * nodePadding
    let y = (height - total) / 2
    col.forEach((i) => {
      y0[i] = y
      y += h[i]! + nodePadding
    })
  })
  const resolve = (col: number[]) => {
    col.sort((a, b) => y0[a]! - y0[b]!)
    let y = 0
    col.forEach((i) => {
      if (y0[i]! < y) y0[i] = y
      y = y0[i]! + h[i]! + nodePadding
    })
    let bottom = height
    for (let k = col.length - 1; k >= 0; k--) {
      const i = col[k]!
      if (y0[i]! + h[i]! > bottom) y0[i] = bottom - h[i]!
      bottom = y0[i]! - nodePadding
    }
  }
  const centre = (i: number) => y0[i]! + h[i]! / 2
  for (let iter = 0, alpha = 0.9; iter < 6; iter++, alpha *= 0.7) {
    const order = iter % 2 === 0 ? columns.slice(1) : columns.slice(0, -1).reverse()
    order.forEach((col) => {
      col.forEach((i) => {
        const id = nodes[i]!.id
        const rel = valid.filter((l) => (iter % 2 === 0 ? l.target === id : l.source === id))
        const w = rel.reduce((a, l) => a + l.value, 0)
        if (!w) return
        const target = rel.reduce((a, l) => a + centre(byId.get(iter % 2 === 0 ? l.source : l.target)!) * l.value, 0) / w
        y0[i] = y0[i]! + (target - centre(i)) * alpha
      })
      resolve(col)
    })
  }
  const laidNodes: SankeyLayoutNode[] = nodes.map((node, i) => ({
    id: node.id,
    label: node.label ?? node.id,
    color: node.color ?? chartColor(i),
    index: i,
    column: depth[i]!,
    value: value[i]!,
    inValue: inV[i],
    outValue: outV[i],
    x0: colX(depth[i]!),
    x1: colX(depth[i]!) + nodeWidth,
    y0: y0[i]!,
    y1: y0[i]! + h[i]!,
  }))
  // Stack links at each end, ordered by the position of the node at the other end.
  const outOff = new Array(n).fill(0)
  const inOff = new Array(n).fill(0)
  const laidLinks: SankeyLayoutLink[] = valid.map((l, i) => ({ ...l, index: i, width: Math.max(1, l.value * ky), sy: 0, ty: 0 }))
  const bySource = [...laidLinks].sort((a, b) => laidNodes[byId.get(a.target)!]!.y0 - laidNodes[byId.get(b.target)!]!.y0)
  bySource.forEach((l) => {
    const s = byId.get(l.source)!
    l.sy = laidNodes[s]!.y0 + outOff[s] + l.width / 2
    outOff[s] += l.width
  })
  const byTarget = [...laidLinks].sort((a, b) => laidNodes[byId.get(a.source)!]!.y0 - laidNodes[byId.get(b.source)!]!.y0)
  byTarget.forEach((l) => {
    const t = byId.get(l.target)!
    l.ty = laidNodes[t]!.y0 + inOff[t] + l.width / 2
    inOff[t] += l.width
  })
  return { nodes: laidNodes, links: laidLinks, byId, columns: maxDepth + 1 }
}

export interface SankeyChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  nodes: SankeyNode[]
  links: SankeyLink[]
  /** Plot height in px. Default 320. */
  height?: number
  valueFormat?: ValueFormat
  /** Short name for the summary and hidden data table. */
  label?: string
  nodeWidth?: number
  nodePadding?: number
  /** Show values under node labels. Default true. */
  showValues?: boolean
  /** "left" (default) keeps drop-off nodes in their stage's column; "justify" pushes every end node to the last column. */
  align?: "left" | "justify"
}

/**
 * Sankey diagram: flows between stages (source → signup → plan) with curved links sized by value.
 * Hover or arrow-key to a node or link to highlight its whole path upstream and downstream; a hidden table lists every flow.
 */
export function SankeyChart({ nodes, links, height = 320, valueFormat = "number", label = "Flow", nodeWidth = 12, nodePadding = 16, showValues = true, align = "left", className, ...props }: SankeyChartProps) {
  const [active, setActive] = React.useState<number | null>(null)
  const uid = useSafeId("sk")
  const nodeName = (id: string) => nodes.find((n) => n.id === id)?.label ?? id
  const validLinks = links.filter((l) => l.value > 0)
  const count = nodes.length + validLinks.length

  const describe = (i: number) => {
    if (i < nodes.length) {
      const nd = nodes[i]!
      const inV = validLinks.filter((l) => l.target === nd.id).reduce((a, l) => a + l.value, 0)
      const outV = validLinks.filter((l) => l.source === nd.id).reduce((a, l) => a + l.value, 0)
      return \`\${nd.label ?? nd.id}: \${formatValue(Math.max(inV, outV), valueFormat)}\`
    }
    const l = validLinks[i - nodes.length]!
    return \`\${nodeName(l.source)} to \${nodeName(l.target)}: \${formatValue(l.value, valueFormat)}\`
  }

  const largest = [...validLinks].sort((a, b) => b.value - a.value)[0]
  const summary = \`\${label}: \${nodes.length} stages, \${validLinks.length} flows.\${largest ? \` Largest flow \${nodeName(largest.source)} to \${nodeName(largest.target)}, \${formatValue(largest.value, valueFormat)}.\` : ""}\`

  return (
    <ChartShell
      {...props}
      className={className}
      height={height}
      summary={summary}
      count={count}
      active={active}
      onActiveChange={setActive}
      describe={describe}
      table={{ caption: label, columns: ["From", "To", "Value"], rows: validLinks.map((l) => [nodeName(l.source), nodeName(l.target), formatValue(l.value, valueFormat)]) }}
      overlay={(size) => {
        if (active == null || !size.width) return null
        const L = layoutFor(size.width)
        if (!L) return null
        if (active < nodes.length) {
          const nd = L.layout.nodes[active]!
          const items = [
            ...(nd.inValue ? [{ label: "Inflow", value: formatValue(nd.inValue, valueFormat) }] : []),
            ...(nd.outValue ? [{ label: "Outflow", value: formatValue(nd.outValue, valueFormat) }] : []),
          ]
          return <ChartTooltip x={L.ox + nd.x1} y={(nd.y0 + nd.y1) / 2} containerWidth={size.width} containerHeight={height} title={<span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: nd.color }} />{nd.label}</span>} items={items} />
        }
        const lk = L.layout.links[active - nodes.length]
        if (!lk) return null
        const s = L.layout.nodes[L.layout.byId.get(lk.source)!]!
        const t = L.layout.nodes[L.layout.byId.get(lk.target)!]!
        const pctOfSource = s.outValue ? (lk.value / s.outValue) * 100 : 0
        return (
          <ChartTooltip
            x={L.ox + (s.x1 + t.x0) / 2}
            y={(lk.sy + lk.ty) / 2}
            containerWidth={size.width}
            containerHeight={height}
            title={\`\${s.label} → \${t.label}\`}
            items={[{ label: "Flow", value: formatValue(lk.value, valueFormat), color: s.color }, { label: \`Share of \${s.label}\`, value: \`\${pctOfSource.toFixed(1)}%\` }]}
          />
        )
      }}
    >
      {(size) => {
        const L = layoutFor(size.width)
        if (!L) return null
        const { layout, ox } = L
        const lit = highlight(layout, active, nodes.length)
        return (
          <g transform={\`translate(\${ox},0)\`}>
            <defs>
              {layout.links.map((l) => {
                const s = layout.nodes[layout.byId.get(l.source)!]!
                const t = layout.nodes[layout.byId.get(l.target)!]!
                return (
                  <linearGradient key={l.index} id={\`\${uid}-\${l.index}\`} gradientUnits="userSpaceOnUse" x1={s.x1} x2={t.x0}>
                    <stop offset="0%" stopColor={s.color} />
                    <stop offset="100%" stopColor={t.color} />
                  </linearGradient>
                )
              })}
            </defs>
            <g fill="none">
              {layout.links.map((l) => {
                const s = layout.nodes[layout.byId.get(l.source)!]!
                const t = layout.nodes[layout.byId.get(l.target)!]!
                const xm = (s.x1 + t.x0) / 2
                const on = lit ? lit.links.has(l.index) : null
                return (
                  <path
                    key={l.index}
                    d={\`M\${s.x1},\${l.sy}C\${xm},\${l.sy} \${xm},\${l.ty} \${t.x0},\${l.ty}\`}
                    stroke={\`url(#\${uid}-\${l.index})\`}
                    strokeWidth={l.width}
                    strokeOpacity={on === null ? 0.32 : on ? 0.62 : 0.08}
                    className="cursor-default transition-[stroke-opacity] duration-200"
                    onPointerEnter={() => setActive(nodes.length + l.index)}
                  />
                )
              })}
            </g>
            {layout.nodes.map((nd) => {
              const on = lit ? lit.nodes.has(nd.index) : true
              const right = nd.column < layout.columns - 1
              const lx = right ? nd.x1 + 8 : nd.x0 - 8
              const cy = (nd.y0 + nd.y1) / 2
              const tall = nd.y1 - nd.y0 >= 26
              return (
                <g key={nd.id} className="transition-opacity duration-200" opacity={on ? 1 : 0.35} onPointerEnter={() => setActive(nd.index)}>
                  <rect x={nd.x0} y={nd.y0} width={nd.x1 - nd.x0} height={Math.max(1, nd.y1 - nd.y0)} rx={3} fill={nd.color} />
                  <text x={lx} y={cy} dy={showValues && tall ? "-0.15em" : "0.35em"} textAnchor={right ? "start" : "end"} paintOrder="stroke" strokeWidth={3} strokeLinejoin="round" className="fill-foreground stroke-card text-xs font-medium">
                    {nd.label}
                  </text>
                  {showValues && tall ? (
                    <text x={lx} y={cy} dy="1.1em" textAnchor={right ? "start" : "end"} paintOrder="stroke" strokeWidth={3} strokeLinejoin="round" className="fill-muted-foreground stroke-card text-[11px] tabular-nums">
                      {formatValue(nd.value, valueFormat)}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </g>
        )
      }}
    </ChartShell>
  )

  function layoutFor(width: number) {
    if (!width) return null
    // Labels sit right of every node except the last column, whose labels sit to its left.
    const layout = sankeyLayout(nodes, validLinks, { width, height, nodeWidth, nodePadding, align })
    return { layout, ox: 0 }
  }
}

/** Nodes and links on every path through the active node or link. */
function highlight(layout: ReturnType<typeof sankeyLayout>, active: number | null, nodeCount: number) {
  if (active == null) return null
  const nodesOn = new Set<number>()
  const linksOn = new Set<number>()
  const up = (id: string) => {
    nodesOn.add(layout.byId.get(id)!)
    layout.links.forEach((l) => {
      if (l.target === id && !linksOn.has(l.index)) {
        linksOn.add(l.index)
        up(l.source)
      }
    })
  }
  const down = (id: string) => {
    nodesOn.add(layout.byId.get(id)!)
    layout.links.forEach((l) => {
      if (l.source === id && !linksOn.has(l.index)) {
        linksOn.add(l.index)
        down(l.target)
      }
    })
  }
  if (active < nodeCount) {
    const id = layout.nodes[active]!.id
    up(id)
    down(id)
  } else {
    const l = layout.links[active - nodeCount]
    if (!l) return null
    linksOn.add(l.index)
    up(l.source)
    down(l.target)
  }
  return { nodes: nodesOn, links: linksOn }
}

`;export{e as default};