var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Clock } from "@/components/ui/icons"
import { Countdown } from "@/components/ui/countdown"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Countdown",
  description: "Live days/hours/minutes/seconds countdown in tile, minimal and inline styles, hydration-safe and screen-reader friendly.",
  category: "Data Display",
  tags: ["countdown", "timer", "launch", "deadline", "sale", "event", "clock"],
  agent: "Use for launches, sales, trial ends and deadlines. \`target\` (Date or ISO), \`variant\` tiles/minimal/inline, \`size\`, \`hideDays\`, \`onComplete\`, \`completedLabel\`. useCountdown(target) is exported for custom layouts.",
} satisfies Meta

export default function Example() {
  // Targets relative to first render so the demo always counts down.
  const [now] = React.useState(() => Date.now())
  // Large tiles need about 420px; a narrower preview gets the medium size (measured from the box, not the viewport).
  const box = React.useRef<HTMLDivElement>(null)
  const [big, setBig] = React.useState(true)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setBig(el.clientWidth >= 420))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="flex w-[720px] min-w-0 max-w-full flex-col items-center gap-8">
      <div className="flex max-w-full flex-col items-center gap-4 rounded-2xl border bg-gradient-to-b from-primary/[0.06] to-transparent px-3 py-8 @md:px-10">
        <p className="text-sm font-medium text-primary">Lumen Summit 2027 · Lisbon</p>
        <Countdown target={now + ((12 * 24 + 7) * 3600 + 42 * 60 + 18) * 1000} size={big ? "lg" : "md"} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        <Countdown variant="minimal" size="sm" hideDays target={now + (5 * 3600 + 13 * 60 + 9) * 1000} />
        <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm shadow-xs">
          <Clock className="size-4 text-warning" />
          Trial ends in <Countdown variant="inline" target={now + (2 * 86400 + 4 * 3600 + 30 * 60) * 1000} className="font-semibold" />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};