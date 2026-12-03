var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { getLocalTimeZone, today } from "@internationalized/date"
import type { DateRange } from "react-aria-components"
import { useLocale } from "react-aria-components"
import { RangeCalendar } from "@/components/ui/range-calendar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Range Calendar",
  description: "Pick a start and end date across two side-by-side months, with a soft range band and solid end caps.",
  category: "Pickers",
  tags: ["date range", "booking", "period", "from to", "nights"],
  agent: "Use inline for booking or reporting periods. In a form field use DateRangePicker. Key props: value/onChange ({ start, end }), visibleMonths (1 or 2), minValue, isDateUnavailable.",
} satisfies Meta

export default function Example() {
  const now = today(getLocalTimeZone())
  const { locale } = useLocale()
  // Two months side by side where the box fits them (2 × 17.5rem + gap + padding), one otherwise.
  const boxRef = React.useRef<HTMLDivElement>(null)
  const [twoUp, setTwoUp] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setTwoUp(e!.contentRect.width >= 624))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [range, setRange] = React.useState<DateRange | null>({ start: now.add({ days: 4 }), end: now.add({ days: 9 }) })
  const fmt = (d: DateRange["start"]) => d.toDate(getLocalTimeZone()).toLocaleDateString(locale, { month: "short", day: "numeric" })
  const nights = range ? range.end.compare(range.start) : 0

  return (
    <div ref={boxRef} className="flex w-full flex-col items-center gap-4">
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <RangeCalendar aria-label="Stay dates" visibleMonths={twoUp ? 2 : 1} value={range} onChange={setRange} minValue={now} />
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {range ? (
          <>
            <span className="font-medium text-foreground">{fmt(range.start)} – {fmt(range.end)}</span> · {nights} {nights === 1 ? "night" : "nights"}
          </>
        ) : (
          "Choose check-in and check-out"
        )}
      </p>
    </div>
  )
}
`;export{e as default};