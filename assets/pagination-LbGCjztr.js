var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { DataPagination, Pagination } from "@/components/ui/pagination"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pagination",
  description: "Page navigation with smart ellipsis, previous/next, a rows-per-page select and a live “Showing 1–20 of 248” summary.",
  category: "Navigation",
  tags: ["pagination", "pager", "pages", "table footer", "paging"],
  agent: "Use <DataPagination page pageSize total onPageChange onPageSizeChange> under data tables. Use <Pagination page totalPages onPageChange> alone for article lists; variant='compact' for tight spaces, showEdges for first/last buttons. getPaginationRange() is exported for custom UIs. Prefer infinite scroll/'Load more' for feeds.",
} satisfies Meta

export default function Example() {
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(20)
  const [page2, setPage2] = React.useState(7)
  const [page3, setPage3] = React.useState(3)
  // Pressing the page you're on reloads it, like a refresh, so the rows fade back in.
  const [reloads, setReloads] = React.useState(0)
  const goTo = (p: number) => (p === page ? setReloads((n) => n + 1) : setPage(p))
  // Where there is room: one neighbour each side of the current page, first/last buttons and Previous/Next text.
  // In a narrow frame (a phone, a side panel) just the current page and arrows. Measured on the example itself, not the screen.
  const frame = React.useRef<HTMLDivElement>(null)
  const [roomy, setRoomy] = React.useState(true)
  React.useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setRoomy((e?.contentRect.width ?? 0) >= 480))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={frame} className="flex w-full max-w-3xl flex-col gap-8">
      <div className="rounded-xl border bg-card">
        <div key={\`\${page}-\${reloads}\`} className="animate-fade-in divide-y">
          {Array.from({ length: 3 }, (_, i) => {
            const n = (page - 1) * pageSize + i + 1
            return (
              <div key={i} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="font-medium">Invoice INV-{String(2400 + n).padStart(5, "0")}</span>
                <span className="text-muted-foreground tabular-nums">\${(n * 137.5).toFixed(2)}</span>
              </div>
            )
          })}
        </div>
        <DataPagination className="border-t px-4 py-3" page={page} pageSize={pageSize} total={248} noun="invoices" onPageChange={goTo} onPageSizeChange={setPageSize} />
      </div>
      <div className="flex flex-col items-center gap-5">
        <Pagination page={page2} totalPages={24} onPageChange={(p) => (p === page2 ? toast(\`You’re already on page \${p}\`) : setPage2(p))} showEdges={roomy} showLabels={roomy} siblings={roomy ? 1 : 0} />
        <Pagination page={page3} totalPages={12} onPageChange={setPage3} variant="compact" />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};