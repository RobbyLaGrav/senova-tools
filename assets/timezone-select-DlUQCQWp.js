var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { TimeZoneSelect } from "@/components/ui/timezone-select"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Time Zone Select",
  description: "Searchable IANA time zone picker grouped by region, with live DST-aware UTC offsets and local times computed via Intl.",
  category: "Pickers",
  tags: ["timezone", "time zone", "utc", "offset", "locale", "scheduling"],
  agent: "Use in profile and scheduling settings. Keys are IANA ids (\\"Europe/Berlin\\"). Props: selectedKey/onSelectionChange, showLocalTime. The list is built on the client from Intl.supportedValuesOf; use getTimeZones() for the raw data.",
} satisfies Meta

export default function Example() {
  const [zone, setZone] = React.useState<Key | null>("Europe/Berlin")
  React.useEffect(() => {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone
    setZone(detected === "Etc/UTC" ? "UTC" : detected)
  }, [])
  return (
    <div className="grid w-full max-w-2xl gap-6 @md:grid-cols-2">
      <TimeZoneSelect label="Your time zone" selectedKey={zone} onSelectionChange={setZone} description="Detected from your browser. Meetings are shown in this zone." />
      <TimeZoneSelect label="Team default" defaultSelectedKey="America/New_York" showLocalTime={false} description="Used for digests and reminders." />
    </div>
  )
}
`;export{e as default};