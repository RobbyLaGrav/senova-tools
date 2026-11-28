// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Progress } from "@/components/ui/progress"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Progress",
  description: "Accessible linear progress bar with label, value, description, indeterminate state, four sizes and seven tones.",
  category: "Feedback",
  tags: ["progress", "loading", "bar", "upload", "percent", "indeterminate"],
  agent: "Use to show how far a task has got (upload, import, onboarding). Pass `value` (0-100 by default, or minValue/maxValue), `label`, `tone` and `size`; `isIndeterminate` when duration is unknown. For a measurement like storage used, use Meter or UsageMeter.",
} satisfies Meta

export default function Example() {
  const [value, setValue] = React.useState(18)
  React.useEffect(() => {
    const t = window.setInterval(() => setValue((v) => (v >= 100 ? 8 : Math.min(100, v + 7))), 700)
    return () => window.clearInterval(t)
  }, [])
  return (
    <div className="grid w-[680px] max-w-full grid-cols-2 gap-x-10 gap-y-7">
      <Progress label="Importing contacts" value={value} description={`${Math.round(value * 124.8).toLocaleString()} of 12,480 rows`} />
      <Progress label="Syncing with Salesforce" isIndeterminate tone="info" description="Waiting for the remote API…" />
      <Progress label="Profile completeness" value={80} tone="success" size="lg" />
      <Progress label="Storage" value={92} tone="warning" valueLabel="9.2 of 10 GB" />
      <Progress label="Failed checks" value={3} maxValue={12} tone="destructive" valueLabel="3 of 12" size="sm" />
      <Progress label="Quarterly goal" value={64} tone="gradient" />
      <div className="col-span-2 grid grid-cols-4 gap-6">
        <Progress aria-label="Extra small" value={40} size="xs" />
        <Progress aria-label="Small" value={55} size="sm" />
        <Progress aria-label="Medium" value={70} size="md" />
        <Progress aria-label="Large" value={85} size="lg" tone="neutral" />
      </div>
    </div>
  )
}
