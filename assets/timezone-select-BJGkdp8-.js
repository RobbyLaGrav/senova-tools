var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { useLocale } from "react-aria-components"
import { Earth } from "@/components/ui/icons"
import { ComboBox, ComboBoxHeader, ComboBoxItem, ComboBoxSection, type ComboBoxProps } from "@/components/ui/combobox"

export interface TimeZoneOption {
  /** IANA id, e.g. "Europe/Berlin". */
  id: string
  /** Display name, e.g. "Berlin". */
  city: string
  /** Region (continent / ocean), e.g. "Europe". */
  region: string
  /** Offset from UTC in minutes right now (DST aware). */
  offsetMinutes: number
  /** "UTC+01:00" */
  offsetLabel: string
}

const REGIONS = ["UTC", "America", "Europe", "Asia", "Africa", "Australia", "Pacific", "Atlantic", "Indian", "Antarctica"]

const FALLBACK_ZONES = [
  "America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York", "America/Toronto", "America/Mexico_City", "America/Sao_Paulo", "America/Buenos_Aires",
  "Europe/London", "Europe/Dublin", "Europe/Lisbon", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome", "Europe/Stockholm", "Europe/Athens", "Europe/Istanbul", "Europe/Moscow",
  "Africa/Lagos", "Africa/Cairo", "Africa/Nairobi", "Africa/Johannesburg",
  "Asia/Dubai", "Asia/Karachi", "Asia/Kolkata", "Asia/Bangkok", "Asia/Singapore", "Asia/Shanghai", "Asia/Hong_Kong", "Asia/Seoul", "Asia/Tokyo",
  "Australia/Perth", "Australia/Sydney", "Pacific/Auckland", "Pacific/Honolulu",
]

function offsetOf(timeZone: string, at: Date) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT"
  const m = /GMT([+-])(\\d{2}):?(\\d{2})?/.exec(part)
  const minutes = m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 0
  const sign = minutes < 0 ? "−" : "+"
  const abs = Math.abs(minutes)
  return { minutes, label: \`UTC\${sign}\${String(Math.floor(abs / 60)).padStart(2, "0")}:\${String(abs % 60).padStart(2, "0")}\` }
}

/** Build the grouped, offset-sorted list of time zones from the browser's Intl data. Call on the client. */
export function getTimeZones(at = new Date()): TimeZoneOption[] {
  const ids = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : FALLBACK_ZONES
  const utc: TimeZoneOption = { id: "UTC", region: "UTC", city: "Universal Time", offsetMinutes: 0, offsetLabel: "UTC+00:00" }
  return [
    utc,
    ...ids
      .filter((id) => REGIONS.includes(id.split("/")[0]!) && id.split("/").length >= 2)
      .map((id) => {
        const { minutes, label } = offsetOf(id, at)
        return { id, region: id.split("/")[0]!, city: id.split("/").slice(-1)[0]!.replace(/_/g, " "), offsetMinutes: minutes, offsetLabel: label }
      }),
  ]
    .sort((a, b) => a.offsetMinutes - b.offsetMinutes || a.city.localeCompare(b.city))
}

export interface TimeZoneSelectProps extends Omit<ComboBoxProps<TimeZoneOption>, "children" | "items"> {
  /** Show the current local time in each zone. */
  showLocalTime?: boolean
}

/**
 * Searchable IANA time zone picker grouped by region, with live UTC offsets (DST aware) computed via Intl.
 * Keys are IANA ids ("Europe/Berlin"). Search matches city names and offsets like "UTC+05:30".
 */
export function TimeZoneSelect({ showLocalTime = true, placeholder = "Search city or UTC offset…", ...props }: TimeZoneSelectProps) {
  const { locale } = useLocale()
  const [zones, setZones] = React.useState<TimeZoneOption[]>([])
  // Intl data and the current time differ between server and client, so build the list after mount.
  React.useEffect(() => setZones(getTimeZones()), [])
  const groups = React.useMemo(() => REGIONS.map((r) => ({ region: r, zones: zones.filter((z) => z.region === r) })).filter((g) => g.zones.length), [zones])
  const timeFmt = React.useCallback((tz: string) => new Intl.DateTimeFormat(locale, { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(new Date()), [locale])

  return (
    <ComboBox placeholder={placeholder} icon={<Earth />} popoverClassName="min-w-80" {...props}>
      {groups.map((g) => (
        <ComboBoxSection key={g.region} id={\`region-\${g.region}\`}>
          <ComboBoxHeader className="sticky top-0 z-10 bg-popover/95 backdrop-blur-sm">{g.region}</ComboBoxHeader>
          {g.zones.map((z) => (
            <ComboBoxItem
              key={z.id}
              id={z.id}
              textValue={\`\${z.city} (\${z.offsetLabel})\`}
              description={showLocalTime ? \`\${z.id.replace(/_/g, " ")} · \${timeFmt(z.id)}\` : z.id.replace(/_/g, " ")}
              detail={<span className="font-mono text-[11px]">{z.offsetLabel}</span>}
            >
              {z.city}
            </ComboBoxItem>
          ))}
        </ComboBoxSection>
      ))}
    </ComboBox>
  )
}
`;export{e as default};