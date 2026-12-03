var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bell, Mail, MessageSquare, Moon, Smartphone } from "@/components/ui/icons"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Select, SelectItem } from "@/components/ui/select"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: notification matrix",
  description: "Notification preferences as a matrix of events × channels (email, push, Slack, in-app) with per-column toggles, grouped event categories, digest frequency and quiet hours.",
  category: "Settings",
  tags: ["settings", "notifications", "preferences", "email", "push", "matrix", "slack"],
  agent: "Use at /settings/notifications. Replace CHANNELS and GROUPS with your event catalogue and persist \`prefs\` (a map of \`event:channel\` → boolean). Column header checkboxes toggle a whole channel.",
  height: 920,
} satisfies Meta

const CHANNELS = [
  { id: "email", label: "Email", icon: <Mail /> },
  { id: "push", label: "Push", icon: <Smartphone /> },
  { id: "slack", label: "Slack", icon: <MessageSquare /> },
  { id: "inapp", label: "In-app", icon: <Bell /> },
] as const
type ChannelId = (typeof CHANNELS)[number]["id"]

const GROUPS: { title: string; events: { id: string; label: string; hint: string; locked?: ChannelId[] }[] }[] = [
  {
    title: "Activity",
    events: [
      { id: "mention", label: "Mentions", hint: "Someone @mentions you in a doc or comment" },
      { id: "reply", label: "Replies", hint: "Replies to threads you started or follow" },
      { id: "assign", label: "Assigned to you", hint: "A task or review is assigned to you" },
      { id: "status", label: "Status changes", hint: "Items you follow change status" },
    ],
  },
  {
    title: "Workspace",
    events: [
      { id: "invite", label: "New members", hint: "Someone joins a workspace you admin" },
      { id: "integration", label: "Integration errors", hint: "A connected app stops syncing" },
      { id: "weekly", label: "Weekly summary", hint: "What changed across your spaces" },
    ],
  },
  {
    title: "Account",
    events: [
      { id: "security", label: "Security alerts", hint: "New sign-ins and password changes", locked: ["email"] },
      { id: "billing", label: "Billing", hint: "Receipts, failed payments and plan changes", locked: ["email"] },
    ],
  },
]

const DEFAULTS: Record<string, boolean> = {
  "mention:email": true, "mention:push": true, "mention:slack": true, "mention:inapp": true,
  "reply:push": true, "reply:inapp": true,
  "assign:email": true, "assign:push": true, "assign:slack": true, "assign:inapp": true,
  "status:inapp": true,
  "invite:email": true, "invite:inapp": true,
  "integration:email": true, "integration:slack": true, "integration:inapp": true,
  "weekly:email": true,
  "security:email": true, "security:push": true,
  "billing:email": true,
}

const ALL_EVENTS = GROUPS.flatMap((g) => g.events)

export default function SettingsNotifications() {
  const [prefs, setPrefs] = React.useState<Record<string, boolean>>(DEFAULTS)
  const [digest, setDigest] = React.useState("daily")
  const [quiet, setQuiet] = React.useState(true)
  const isOn = (e: string, c: ChannelId) => !!prefs[\`\${e}:\${c}\`]
  const isLocked = (e: (typeof ALL_EVENTS)[number], c: ChannelId) => !!e.locked?.includes(c)
  const columnState = (c: ChannelId) => {
    const n = ALL_EVENTS.filter((e) => isOn(e.id, c)).length
    return { all: n === ALL_EVENTS.length, some: n > 0 && n < ALL_EVENTS.length }
  }
  const setColumn = (c: ChannelId, v: boolean) =>
    setPrefs((p) => {
      const next = { ...p }
      ALL_EVENTS.forEach((e) => { if (!isLocked(e, c)) next[\`\${e.id}:\${c}\`] = v })
      return next
    })

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
            <p className="mt-1 text-sm text-muted-foreground">Choose what reaches you, and where. Security and billing emails can't be turned off.</p>
          </div>
          <Button variant="outline" size="sm" onPress={() => { setPrefs(DEFAULTS); setDigest("daily"); setQuiet(true); toast.success("Notifications reset to defaults") }}>Reset to defaults</Button>
        </header>

        <section className="relative overflow-x-auto rounded-2xl border bg-card shadow-xs">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Event</th>
                {CHANNELS.map((c) => {
                  const st = columnState(c.id)
                  return (
                    <th key={c.id} className="w-24 px-2 py-3">
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-foreground [&_svg]:size-3.5 [&_svg]:text-muted-foreground">{c.icon}{c.label}</span>
                        <Checkbox size="sm" aria-label={\`All \${c.label} notifications\`} isSelected={st.all} isIndeterminate={st.some} onChange={(v) => setColumn(c.id, v)} />
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            {GROUPS.map((g) => (
              <tbody key={g.title} className="border-b last:border-b-0">
                <tr>
                  <th colSpan={5} className="px-5 pb-1 pt-4 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{g.title}</th>
                </tr>
                {g.events.map((e) => (
                  <tr key={e.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-5 py-3">
                      <p className="font-medium">{e.label}</p>
                      <p className="text-xs text-muted-foreground">{e.hint}</p>
                    </td>
                    {CHANNELS.map((c) => (
                      <td key={c.id} className="px-2 py-3">
                        <div className="flex justify-center">
                          <Switch
                            size="sm"
                            aria-label={\`\${e.label} via \${c.label}\`}
                            isSelected={isOn(e.id, c.id)}
                            isDisabled={isLocked(e, c.id)}
                            onChange={(v) => setPrefs((p) => ({ ...p, [\`\${e.id}:\${c.id}\`]: v }))}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <h2 className="font-semibold tracking-tight">Email digest</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Bundle non-urgent email into one message.</p>
            <SegmentedControl aria-label="Digest frequency" value={digest} onChange={setDigest} className="mt-4" fullWidth>
              <SegmentedControlItem value="off">Off</SegmentedControlItem>
              <SegmentedControlItem value="hourly">Hourly</SegmentedControlItem>
              <SegmentedControlItem value="daily">Daily</SegmentedControlItem>
              <SegmentedControlItem value="weekly">Weekly</SegmentedControlItem>
            </SegmentedControl>
            <p className="mt-3 text-xs text-muted-foreground">{digest === "off" ? "Each email is sent as it happens." : digest === "hourly" ? "At most one email per hour." : digest === "daily" ? "Sent every weekday at 8:00 AM your time." : "Sent Monday mornings."}</p>
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-semibold tracking-tight"><Moon className="size-4 text-chart-5" /> Quiet hours</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Pause push and Slack outside working hours.</p>
              </div>
              <Switch aria-label="Quiet hours" isSelected={quiet} onChange={setQuiet} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Select label="From" defaultSelectedKey="19" isDisabled={!quiet}>
                {["18", "19", "20", "21", "22"].map((h) => <SelectItem key={h} id={h}>{\`\${Number(h) - 12}:00 PM\`}</SelectItem>)}
              </Select>
              <Select label="Until" defaultSelectedKey="8" isDisabled={!quiet}>
                {["6", "7", "8", "9"].map((h) => <SelectItem key={h} id={h}>{\`\${h}:00 AM\`}</SelectItem>)}
              </Select>
            </div>
          </section>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};