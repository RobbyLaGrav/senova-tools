var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, Clock, Home, Wrench } from "@/components/ui/icons"
import { CarDisplay } from "@/components/ui/car-display"
import { DriveList, type DriveListItem } from "@/components/ui/drive-list"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Drive List",
  description: "A list for screens read at a glance (in-car, kiosks, gloved hands): tall rows with one line of detail and a glanceable value, a fixed number of rows per page and big page buttons instead of scrolling, so a quick look never lands mid-list.",
  category: "Mobile",
  tags: ["mobile", "car", "drive mode", "list", "paged", "glanceable", "kiosk", "large targets", "jobs", "stops", "automotive"],
  agent: "Use on drive-mode, kiosk or field screens: \`<DriveList aria-label=\\"Today's jobs\\" items={[{ id, title, detail, icon, trailing, tone }]} pageSize={4} onAction={(id) => …} />\`. Keep titles to a few words and one detail line; rows truncate rather than wrap. Pages, never scrolls. Fills its parent, so give it a sized box (CarDisplay's screen works).",
} satisfies Meta

const JOBS: DriveListItem[] = [
  { id: "1", title: "Oakridge Apartments", detail: "Unit 4B · Leak under sink", icon: <Check />, tone: "success", trailing: "Done" },
  { id: "2", title: "Harper residence", detail: "Water heater service", icon: <Wrench />, tone: "primary", trailing: "9:30" },
  { id: "3", title: "Lumen Clinic", detail: "Quarterly HVAC check", icon: <Home />, trailing: "11:00" },
  { id: "4", title: "Fieldwork Studio", detail: "Quote: new fixtures", icon: <Home />, trailing: "1:15" },
  { id: "5", title: "Brightline Lofts", detail: "Walkthrough with manager", icon: <Clock />, tone: "warning", trailing: "3:00" },
  { id: "6", title: "Kim residence", detail: "Disposal replacement", icon: <Home />, trailing: "4:30" },
]

export default function Example() {
  const [opened, setOpened] = React.useState<string | null>(null)
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <CarDisplay title="Today's jobs" time="8:12" width={640}>
        <DriveList aria-label="Today's jobs" items={JOBS} onAction={setOpened} />
      </CarDisplay>
      <p aria-live="polite" className="text-sm text-muted-foreground">{opened ? \`Opened \${JOBS.find((j) => j.id === opened)?.title}\` : "Press a job, or page with the arrows."}</p>
    </div>
  )
}
`;export{e as default};