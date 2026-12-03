var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RefreshCw } from "@/components/ui/icons"
import { LoadingOverlay } from "@/components/ui/loading-overlay"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Loading Overlay",
  description: "Dims and locks a region while it reloads, with a spinner or determinate progress card, keeping layout stable.",
  category: "Feedback",
  tags: ["loading", "overlay", "busy", "spinner", "refresh", "blocking"],
  agent: "Wrap a region that refetches in place (chart, table, form) with \`isLoading\`. Content becomes inert and aria-busy. \`label\` for the message, \`progress\` (0-100) for a bar, variant='plain' for no card. For first loads prefer Skeleton.",
} satisfies Meta

const BARS = [42, 58, 51, 66, 72, 61, 80, 77, 88, 84, 93, 98]

export default function Example() {
  const [loading, setLoading] = React.useState(true)
  const [progress, setProgress] = React.useState(35)
  React.useEffect(() => {
    const t = window.setInterval(() => setProgress((p) => (p >= 100 ? 10 : p + 9)), 600)
    return () => window.clearInterval(t)
  }, [])
  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 gap-5 @xl:grid-cols-[1.4fr_1fr]">
      <div className="flex items-center justify-between gap-3 @xl:col-span-2">
        <p className="text-xs text-muted-foreground">Spinner with blur · progress · plain, no blur</p>
        <Button size="sm" variant="secondary" onPress={() => setLoading((l) => !l)}>
          {loading ? "Finish loading" : "Show loading"}
        </Button>
      </div>
      <LoadingOverlay isLoading={loading} label="Refreshing forecast…" className="rounded-xl">
        <div className="rounded-xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pipeline forecast</p>
              <p className="text-2xl font-semibold tracking-tight">$2.41M</p>
            </div>
            <Button size="sm" variant="outline" onPress={() => setLoading((l) => !l)}>
              <RefreshCw /> {loading ? "Stop" : "Refresh"}
            </Button>
          </div>
          <div className="mt-6 flex h-36 items-end gap-2">
            {BARS.map((b, i) => (
              <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-primary/70 to-primary/30" style={{ height: \`\${b}%\` }} />
            ))}
          </div>
        </div>
      </LoadingOverlay>
      <div className="flex flex-col gap-3">
        <LoadingOverlay isLoading={loading} progress={progress} label="Exporting" className="rounded-xl">
          <ul className="divide-y rounded-xl border bg-card text-sm shadow-xs">
            {["Northwind · $48,000", "Kestrel Bank · $64,000", "Tidal Health · $27,500", "Vantage AI · $15,600"].map((r) => (
              <li key={r} className="px-4 py-2.5">{r}</li>
            ))}
          </ul>
        </LoadingOverlay>
        <LoadingOverlay isLoading={loading} variant="plain" label="Saving" blur={false} className="rounded-xl">
          <div className="h-16 rounded-xl border border-dashed bg-muted/40" />
        </LoadingOverlay>
      </div>
    </div>
  )
}
`;export{e as default};