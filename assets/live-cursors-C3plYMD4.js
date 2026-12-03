var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Cursor, LiveCursors, type LiveCursor } from "@/components/ui/live-cursors"
import { Croissant, Coffee, Cake, MousePointer } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Live Cursors",
  description: "Multiplayer cursors with name labels and chat bubbles that glide smoothly over a shared canvas.",
  category: "Collaboration",
  tags: ["multiplayer", "cursors", "realtime", "presence", "figma", "whiteboard", "canvas"],
  agent: "Wrap a shared canvas or board in LiveCursors and pass \`cursors\` ({ id, name, x, y as 0-1 fractions, tone, message, idle }) from your realtime channel; broadcast your own pointer from \`onCursorMove\`. Use the hook-free Cursor to place a single cursor yourself (screenshots, tours, marketing).",
} satisfies Meta

type Path = { id: string; name: string; tone: LiveCursor["tone"]; points: [number, number][]; say?: Record<number, string> }

const PATHS: Path[] = [
  { id: "maya", name: "Maya Chen", tone: "chart-1", points: [[0.18, 0.35], [0.26, 0.62], [0.2, 0.78], [0.12, 0.5]], say: { 1: "Love this croissant shot 🥐" } },
  { id: "theo", name: "Theo Park", tone: "chart-2", points: [[0.55, 0.3], [0.62, 0.55], [0.48, 0.7], [0.58, 0.42], [0.52, 0.2]] },
  { id: "amara", name: "Amara Okafor", tone: "chart-3", points: [[0.82, 0.68], [0.76, 0.4], [0.88, 0.3], [0.8, 0.78]], say: { 2: "Price: $4.50?" } },
]

const CARDS = [
  { icon: Croissant, title: "Almond croissant", price: "$4.25", tint: "from-chart-4/30 to-chart-1/20", x: "left-[4%] @2xl:left-[6%]", y: "top-[18%]" },
  { icon: Coffee, title: "Oat flat white", price: "$5.00", tint: "from-chart-2/25 to-chart-5/20", x: "left-[36%] @2xl:left-[38%]", y: "top-[30%]" },
  { icon: Cake, title: "Rhubarb tart", price: "$6.50", tint: "from-chart-1/25 to-chart-3/20", x: "left-[68%]", y: "top-[14%]" },
]

export default function Example() {
  const [step, setStep] = React.useState(0)
  const [me, setMe] = React.useState<{ x: number; y: number } | null>(null)
  React.useEffect(() => {
    const t = setInterval(() => setStep((s) => s + 1), 1400)
    return () => clearInterval(t)
  }, [])

  const cursors: LiveCursor[] = PATHS.map((p, i) => {
    const n = step + i
    const [x, y] = p.points[n % p.points.length]!
    return { id: p.id, name: p.name, tone: p.tone, x, y, message: p.say?.[n % p.points.length], idle: p.id === "amara" && step % 9 > 6 }
  })

  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <LiveCursors
        cursors={cursors}
        onCursorMove={setMe}
        aria-label="Spring menu board"
        className="h-80 rounded-2xl border bg-card shadow-xs [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:18px_18px]"
      >
        <div className="absolute left-4 top-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="size-2 rounded-full bg-success" /> Fernhill Bakery · Spring menu board
        </div>
        {CARDS.map((c) => (
          <div key={c.title} className={\`absolute \${c.x} \${c.y} w-[28%] rounded-xl border bg-background p-1.5 shadow-sm @2xl:w-44 @2xl:p-2\`}>
            <div className={\`flex h-14 items-center @2xl:h-20 justify-center rounded-lg bg-gradient-to-br \${c.tint}\`}>
              <c.icon className="size-8 text-foreground/60" />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 px-1 pb-0.5 pt-1.5 @2xl:pt-2">
              <p className="truncate text-xs font-medium @2xl:text-sm">{c.title}</p>
              <p className="text-[11px] tabular-nums text-muted-foreground @2xl:text-xs">{c.price}</p>
            </div>
          </div>
        ))}
        <div className="absolute bottom-4 left-[30%] rounded-lg bg-warning/25 px-3 py-2 text-xs font-medium text-foreground/80 shadow-xs -rotate-2">
          Launch 14 March · print 200 menus
        </div>
      </LiveCursors>
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MousePointer className="size-3.5" />
          {me ? \`You: \${Math.round(me.x * 100)}%, \${Math.round(me.y * 100)}% (broadcast this)\` : "Move over the board to report your cursor"}
        </span>
        <div className="flex h-10 items-start gap-16 pr-10">
          <Cursor name="Jordan" tone="chart-5" />
          <Cursor name="Rosa" tone="warning" />
          <Cursor name="Lena" tone="info" idle />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};