var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { DollarSign, Timer, Users, Zap } from "@/components/ui/icons"
import { Stat, StatGroup, Sparkline } from "@/components/ui/stat"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Stat",
  description: "KPI tile with a big value, colour-coded delta, icon, sparkline slot and footnote, in five surface variants plus a divided group.",
  category: "Data Display",
  tags: ["kpi", "metric", "statistic", "number", "dashboard", "trend", "sparkline"],
  agent: "Use for headline metrics on dashboards. Pass \`label\`, \`value\` (preformatted), numeric \`delta\` (percent, trend inferred) and \`invertTrend\` when lower is better (churn, latency). Put <Sparkline data={[]} tone='text-success' /> in \`sparkline\`. Use StatGroup with variant='plain' for a compact row.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[880px] max-w-full gap-4">
      <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2">
        <Stat
          label="Monthly recurring revenue"
          value="$184,320"
          delta={12.4}
          deltaLabel="vs October"
          icon={<DollarSign />}
          sparkline={<Sparkline data={[112, 118, 121, 119, 134, 141, 139, 152, 160, 158, 171, 184]} tone="text-success" />}
        />
        <Stat
          label="p95 API latency"
          value="214ms"
          delta={-8.2}
          invertTrend
          deltaLabel="faster"
          icon={<Timer />}
          sparkline={<Sparkline data={[260, 248, 255, 241, 236, 229, 233, 221, 218, 220, 216, 214]} tone="text-chart-2" />}
        />
        <Stat
          variant="gradient"
          label="Active workspaces"
          value="2,931"
          delta={4.1}
          icon={<Users />}
          footnote="182 created this week · 23 upgraded to Scale"
        />
        <Stat variant="accent" label="Credits used" value="8.2M" delta="+1.1M" trend="up" deltaLabel="today" icon={<Zap />} footnote="Resets Dec 1 · 61% of the monthly pool" />
      </div>
      {/* StatGroup goes from a stack to a row at the sm screen width; here it follows the frame's width instead. */}
      <StatGroup className="sm:grid-flow-row sm:divide-x-0 sm:divide-y @xl:grid-flow-col @xl:divide-x @xl:divide-y-0">
        <Stat variant="plain" label="Net revenue retention" value="118%" delta={2.3} />
        <Stat variant="plain" label="Logo churn" value="1.9%" delta={0.4} invertTrend />
        <Stat variant="plain" label="Avg. deal size" value="$14.2k" delta={0} footnote="Flat month over month" />
      </StatGroup>
    </div>
  )
}
`;export{e as default};