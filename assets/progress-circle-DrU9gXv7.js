var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ProgressCircle } from "@/components/ui/progress-circle"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Progress Circle",
  description: "Circular progress ring with the value or custom content in the centre, five sizes, tones and an indeterminate spinner.",
  category: "Feedback",
  tags: ["progress", "ring", "radial", "donut", "gauge", "goal", "spinner"],
  agent: "Use for goals, scores and compact progress where a bar does not fit. Pass \`value\`, \`size\` (xs-xl or px), \`tone\`, and \`children\` to replace the centre text. Needs an accessible name: \`label\` or aria-label.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-[760px] max-w-full flex-col items-center gap-10">
      <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-6">
        <ProgressCircle aria-label="Quota attainment" value={72} size="xl" label="Quota attainment">
          <span className="text-2xl font-semibold tabular-nums tracking-tight">72%</span>
          <span className="text-[11px] text-muted-foreground">$1.44M of $2M</span>
        </ProgressCircle>
        <ProgressCircle aria-label="Onboarding" value={4} maxValue={6} size="lg" tone="success" label="Onboarding" formatOptions={{ style: "decimal" }}>
          <span className="text-lg font-semibold tabular-nums">4/6</span>
        </ProgressCircle>
        <ProgressCircle aria-label="Seats used" value={93} size="lg" tone="warning" label="Seats used" />
        <ProgressCircle aria-label="Error budget burned" value={38} size="md" tone="destructive" label="Error budget" />
        <ProgressCircle aria-label="Loading" isIndeterminate size="md" tone="info" label="Loading" />
      </div>
      <div className="flex flex-col gap-3 rounded-xl border bg-card px-5 py-3 shadow-xs @2xl:flex-row @2xl:items-center @2xl:gap-6">
        <div className="flex items-center gap-2 text-sm">
          <ProgressCircle aria-label="Upload progress" value={64} size="xs" /> Uploading Q4-board-deck.pdf
        </div>
        <div className="flex items-center gap-2 text-sm">
          <ProgressCircle aria-label="Indexing" isIndeterminate size="xs" tone="neutral" /> Indexing 2,480 documents
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ProgressCircle aria-label="Sprint progress" value={9} maxValue={14} size="sm" tone="success" /> 9 of 14 issues done
        </div>
      </div>
    </div>
  )
}
`;export{e as default};