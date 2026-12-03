var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarDate } from "@internationalized/date"
import { Button } from "@/components/ui/button"
import { RecurrencePicker, describeRecurrence, type RecurrenceRule } from "@/components/ui/recurrence-picker"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Recurrence Picker",
  description: "A schedule builder for repeating events with weekday chips, monthly “2nd Tuesday” rules, end conditions, a plain-English summary and an RRULE.",
  category: "Inputs",
  tags: ["recurrence", "repeat", "rrule", "schedule", "calendar", "cron", "recurring event"],
  agent: "Use for recurring events, reminders and reports. Control with \`value\` / \`onChange\` (a RecurrenceRule) and set \`startDate\` (CalendarDate). Helpers: describeRecurrence, recurrenceToRRule, nextOccurrences. For a single date use DatePicker; for cron-level control build a custom form.",
} satisfies Meta

const START = new CalendarDate(2026, 12, 1)
const INITIAL: RecurrenceRule = { freq: "weekly", interval: 2, byDay: ["TU", "TH"], monthlyMode: "weekday", monthDay: 1, setPos: 2, setPosDay: "TU", ends: "after", count: 12 }

export default function Example() {
  const [rule, setRule] = React.useState<RecurrenceRule>(INITIAL)
  const [saved, setSaved] = React.useState<RecurrenceRule>(INITIAL)
  const dirty = JSON.stringify(rule) !== JSON.stringify(saved)
  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-5">
        <h3 className="text-sm font-semibold tracking-tight">Design review</h3>
        <p className="text-xs text-muted-foreground">Starts Tuesday, December 1, 2026 · 10:00 – 10:45</p>
      </div>
      <RecurrencePicker startDate={START} value={rule} onChange={setRule} />
      <div className="mt-5 flex justify-end gap-2 border-t pt-4">
        <Button variant="ghost" size="sm" isDisabled={!dirty} onPress={() => setRule(saved)}>
          Revert
        </Button>
        <Button
          size="sm"
          isDisabled={!dirty}
          onPress={() => {
            setSaved(rule)
            toast.success("Schedule updated", { description: describeRecurrence(rule, START) })
          }}
        >
          Save schedule
        </Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};