var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Progress } from "@/components/ui/progress"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Progress",
  description: "Accessible linear progress bar with label, value, description, indeterminate state, four sizes and seven tones.",
  category: "Feedback",
  tags: ["progress", "loading", "bar", "upload", "percent", "indeterminate"],
  agent: "Use to show how far a task has got (upload, import, onboarding). Pass \`value\` (0-100 by default, or minValue/maxValue), \`label\`, \`tone\` and \`size\`; \`isIndeterminate\` when duration is unknown. For a measurement like storage used, use Meter or UsageMeter.",
} satisfies Meta

export default function Example() {
  const [value, setValue] = React.useState(18)
  React.useEffect(() => {
    const t = window.setInterval(() => setValue((v) => (v >= 100 ? 8 : Math.min(100, v + 7))), 700)
    return () => window.clearInterval(t)
  }, [])
  return (
    <div className="grid w-[680px] max-w-full grid-cols-1 gap-x-10 gap-y-6 @xl:grid-cols-2 @xl:gap-y-7">
      <Progress label="Importing contacts" value={value} description={\`\${Math.round(value * 124.8).toLocaleString()} of 12,480 rows\`} />
      <Progress label="Syncing with Salesforce" isIndeterminate tone="info" description="Waiting for the remote API…" />
      <Progress label="Profile completeness" value={80} tone="success" size="lg" />
      <Progress label="Storage" value={92} tone="warning" valueLabel="9.2 of 10 GB" />
      <Progress label="Failed checks" value={3} maxValue={12} tone="destructive" valueLabel="3 of 12" size="sm" />
      <Progress label="Quarterly goal" value={64} tone="gradient" />
      <div className="grid grid-cols-4 items-end gap-4 @xl:col-span-2 @xl:gap-6">
        {([["xs", 40], ["sm", 55], ["md", 70], ["lg", 85]] as const).map(([size, v]) => (
          <div key={size} className="flex flex-col gap-1.5">
            <Progress aria-label={\`Size \${size}\`} value={v} size={size} tone={size === "lg" ? "neutral" : undefined} />
            <span className="font-mono text-[11px] text-muted-foreground">{size}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};