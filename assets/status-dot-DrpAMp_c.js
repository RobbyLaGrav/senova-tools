var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { StatusDot } from "@/components/ui/status-dot"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Status Dot",
  description: "Pulsing live indicator with tones, sizes and an optional label or pill, for service health, presence and deploy state.",
  category: "Feedback",
  tags: ["status", "indicator", "live", "online", "health", "presence", "pulse"],
  agent: "Use to show state at a glance (online, degraded, live). \`tone\` sets the colour, \`pulse\` animates live states, \`label\` adds text (always give a label or aria-label). For a person's presence on an avatar use Avatar's \`status\` instead.",
} satisfies Meta

const SERVICES = [
  { name: "API", status: "Operational", tone: "success" as const, latency: "84ms" },
  { name: "Webhooks", status: "Degraded", tone: "warning" as const, latency: "1.2s" },
  { name: "Dashboard", status: "Operational", tone: "success" as const, latency: "132ms" },
  { name: "Search index", status: "Outage", tone: "destructive" as const, latency: "—" },
  { name: "Email delivery", status: "Maintenance", tone: "info" as const, latency: "—" },
]

export default function Example() {
  return (
    <div className="grid w-[720px] max-w-full grid-cols-1 gap-6 @xl:grid-cols-[1.3fr_1fr]">
      <div className="rounded-xl border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-semibold tracking-tight">System status</span>
          <StatusDot tone="warning" pulse label="Partial degradation" pill />
        </div>
        <ul className="divide-y">
          {SERVICES.map((s) => (
            <li key={s.name} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <StatusDot tone={s.tone} pulse={s.tone !== "success" && s.tone !== "info"} aria-label={s.status} />
              <span className="font-medium">{s.name}</span>
              <span className="ml-auto text-muted-foreground">{s.status}</span>
              <span className="w-14 text-right font-mono text-xs text-muted-foreground">{s.latency}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-4 shadow-xs">
        <span className="text-xs font-medium text-muted-foreground">With labels</span>
        <StatusDot tone="destructive" pulse label="Recording" pill />
        <StatusDot tone="success" pulse label="Live · 1,284 viewers" />
        <StatusDot tone="primary" pulse label="Deploying build #4821" />
        <StatusDot tone="neutral" label="Offline since 09:42" />
        <div className="mt-auto flex w-full items-center gap-3 border-t pt-3 text-xs text-muted-foreground">
          <span className="mr-auto font-medium">Sizes</span>
          <StatusDot size="sm" tone="info" aria-label="Small" /> sm
          <StatusDot size="md" tone="info" aria-label="Medium" /> md
          <StatusDot size="lg" tone="info" aria-label="Large" /> lg
        </div>
      </div>
    </div>
  )
}
`;export{e as default};