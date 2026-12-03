var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check } from "@/components/ui/icons"
import { Annotation } from "@/components/ui/annotation"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Annotation",
  description: "A handwritten note with a hand-drawn arrow that draws itself toward the element it wraps.",
  category: "Signature",
  tags: ["handwritten", "arrow", "callout", "sketch", "note", "pointer", "onboarding", "marketing"],
  agent: "Wrap the target element; the note sits outside it. Props: label, placement (top, top-start, top-end, bottom, bottom-start, bottom-end, left, right), color, flip (bow direction), animate ('view' | 'mount' | false). Keep to one or two per view, for friendly asides on marketing pages. For real UI guidance use Tooltip or Tour.",
} satisfies Meta

// Notes sit outside the card; in a narrow preview they would hang off the edge, so they show from @xl up.
const SIDE_NOTE = "[&>span:last-child]:hidden @xl:[&>span:last-child]:flex"

export default function Example() {
  const [cycle, setCycle] = React.useState("yearly")
  const price = cycle === "yearly" ? 16 : 20
  return (
    <div className="flex w-full min-w-0 max-w-[860px] items-center justify-center px-2 py-16 @xl:px-40 @xl:py-20">
      <div className="w-80 max-w-full rounded-2xl border bg-card p-6 shadow-md">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium">Lumen Pro</div>
          <Annotation label="that's us!" placement="right" offset={6} color="var(--chart-2)" tilt={4} flip className={SIDE_NOTE}>
            <Avatar name="Maya Chen" size="sm" />
          </Annotation>
        </div>
        <div className="mt-4 flex items-end gap-1">
          <span className="text-4xl font-semibold tracking-tight tabular-nums">\${price}</span>
          <span className="pb-1 text-sm text-muted-foreground">/ seat / month</span>
        </div>
        <div className="mt-4">
          <Annotation label={<>yearly saves<br />20%</>} placement="left" offset={8} tilt={-6} className={SIDE_NOTE}>
            <SegmentedControl aria-label="Billing" value={cycle} onChange={setCycle} size="sm">
              <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
              <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
            </SegmentedControl>
          </Annotation>
        </div>
        <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
          {["Unlimited projects", "Shared component library", "Priority support"].map((f) => (
            <li key={f} className="flex items-center gap-2"><Check className="size-4 text-success" /> {f}</li>
          ))}
        </ul>
        <Annotation label="takes 30 seconds" placement="bottom-end" className={\`mt-6 block \${SIDE_NOTE}\`} tilt={-2} delay={0.6}>
          <Button variant="gradient" className="w-full" onPress={() => toast.success("Welcome to Lumen Pro", { description: \`Billed \${cycle}, $\${price} per seat.\` })}>Upgrade now</Button>
        </Annotation>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};