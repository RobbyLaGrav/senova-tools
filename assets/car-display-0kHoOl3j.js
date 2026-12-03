var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Briefcase, MapPin, Phone } from "@/components/ui/icons"
import { CarDisplay } from "@/components/ui/car-display"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Car Display",
  description: "A landscape in-car screen mockup for drive-mode designs: dark glass bezel, a slim status strip with clock and outside temperature, and a screen that sizes its type from its own width. Standard (16:9) or wide (dashboard strip), dark by default so it doesn't glare at night.",
  category: "Mobile",
  tags: ["mobile", "car", "in-car", "drive mode", "driving", "dashboard", "head unit", "mockup", "frame", "landscape", "automotive"],
  agent: "Wrap drive-mode screens to show them in context: \`<CarDisplay title=\\"Crew\\" time=\\"8:12\\" temperature=\\"18°\\" shape=\\"standard|wide\\" width={720}>…</CarDisplay>\`. The screen is a container named \`car\`; size type with cqw units (or use DriveList, TurnCard, VoicePrompt, which already do). This is a mockup frame only: real in-car apps for Apple CarPlay or Android Auto are native apps built from the platform's own templates, and need the platform's approval.",
} satisfies Meta

const TILES = [
  { icon: Briefcase, label: "Jobs", detail: "4 today" },
  { icon: MapPin, label: "Next stop", detail: "12 min" },
  { icon: Phone, label: "Calls", detail: "1 missed" },
]

export default function Example() {
  const [shape, setShape] = React.useState<"standard" | "wide">("standard")
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SegmentedControl aria-label="Screen shape" value={shape} onChange={(v) => setShape(v as "standard" | "wide")}>
        <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
        <SegmentedControlItem value="wide">Wide</SegmentedControlItem>
      </SegmentedControl>
      <CarDisplay shape={shape} title="Crew" time="8:12" temperature="18°" width={640}>
        <div className="grid size-full gap-[1.6cqw] p-[2cqw]" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          {TILES.map(({ icon: Icon, label, detail }) => (
            <div key={label} className="flex flex-col justify-between rounded-[1.8cqw] bg-card p-[2.4cqw] ring-1 ring-border">
              <Icon aria-hidden className="size-[max(20px,4cqw)] text-primary" />
              <div>
                <div className="text-[max(14px,3cqw)] font-semibold leading-tight">{label}</div>
                <div className="text-[max(12px,2.2cqw)] text-muted-foreground">{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </CarDisplay>
    </div>
  )
}
`;export{e as default};