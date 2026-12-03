var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Meter } from "@/components/ui/meter"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Meter",
  description: "Accessible gauge for a value within a range, coloured by thresholds, with optional segments and threshold ticks.",
  category: "Feedback",
  tags: ["meter", "gauge", "quota", "storage", "strength", "threshold", "capacity"],
  agent: "Use for measurements in a known range (disk, CPU, quota, password strength). \`thresholds\` [{from, tone}] colour the fill (default green <70, amber <90, red); \`tone\` forces one colour; \`segments\` gives a stepped look. Use Progress for task completion, UsageMeter for plan limits.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[680px] max-w-full grid-cols-1 gap-x-10 gap-y-7 @md:grid-cols-2">
      <Meter label="CPU" value={34} showThresholds description="8 vCPU · us-east-1" />
      <Meter label="Memory" value={78} showThresholds description="12.5 of 16 GB" />
      <Meter label="Disk" value={96} showThresholds description="Cleanup recommended" />
      <Meter label="Database connections" value={142} maxValue={200} valueLabel="142 / 200" />
      <Meter
        label="Password strength"
        value={3}
        maxValue={4}
        segments={4}
        valueLabel="Strong"
        thresholds={[
          { from: 0, tone: "destructive" },
          { from: 50, tone: "warning" },
          { from: 75, tone: "success" },
        ]}
      />
      <Meter label="Lead score" value={68} tone="info" segments={10} size="sm" valueLabel="68 / 100" />
    </div>
  )
}
`;export{e as default};