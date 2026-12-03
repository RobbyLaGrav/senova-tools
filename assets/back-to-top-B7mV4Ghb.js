var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BackToTop } from "@/components/ui/back-to-top"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Back to Top",
  description: "A floating button that fades in after scrolling, shows reading progress as a ring and smoothly returns to the top of the window or a container.",
  category: "Navigation",
  tags: ["back to top", "scroll to top", "floating button", "progress", "scroll"],
  agent: "Add once to long pages: <BackToTop /> watches the window. For a scrollable panel pass target={ref} and position='absolute' inside a relative wrapper. Props: threshold (px before showing, default 320), showProgress, label.",
} satisfies Meta

const CHANGES = [
  ["v2.4", "Nov 18", "Added", "Sidebar with icon collapse, nested menus and a mobile sheet."],
  ["v2.3", "Nov 4", "Improved", "Tabs gain an animated selection indicator in all four variants."],
  ["v2.2", "Oct 21", "Added", "Resizable panels with keyboard support and persisted layouts."],
  ["v2.1", "Oct 7", "Added", "Filter bar with multi-select chips for data tables."],
  ["v2.0", "Sep 23", "Breaking", "React 19, React Aria 1.x and Tailwind v4 across the board."],
  ["v1.9", "Sep 9", "Added", "Dock component with cosine magnification."],
  ["v1.8", "Aug 26", "Added", "Command bar for bulk actions."],
  ["v1.7", "Aug 12", "Added", "Split view for master-detail screens."],
  ["v1.6", "Jul 29", "Improved", "Table of contents with scrollspy."],
  ["v1.5", "Jul 15", "Added", "Workspace switcher with plan badges and shortcuts."],
]

const TONE: Record<string, "success" | "info" | "warning"> = { Added: "success", Improved: "info", Breaking: "warning" }

export default function Example() {
  const ref = React.useRef<HTMLDivElement>(null)
  // Start part-way down the list so the button (and its progress ring) is visible at first glance.
  React.useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 300
  }, [])
  return (
    <div className="relative h-[360px] w-full max-w-xl overflow-hidden rounded-xl border bg-card shadow-xs">
      <div ref={ref} className="h-full overflow-y-auto [scrollbar-width:thin]">
        <div className="sticky top-0 z-10 border-b bg-card/90 px-6 py-4 backdrop-blur">
          <div className="text-base font-semibold tracking-tight">Changelog</div>
          <div className="text-xs text-muted-foreground">The button appears after 160px of scrolling</div>
        </div>
        <ol className="relative mx-6 my-6 border-l">
          {CHANGES.map(([v, date, kind, text]) => (
            <li key={v} className="mb-7 ml-5">
              <span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full border-2 border-card bg-primary" />
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{v}</span>
                <span className="text-xs text-muted-foreground">{date}</span>
                <Badge size="sm" variant={TONE[kind]}>{kind}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <BackToTop target={ref} threshold={160} position="absolute" />
    </div>
  )
}
`;export{e as default};