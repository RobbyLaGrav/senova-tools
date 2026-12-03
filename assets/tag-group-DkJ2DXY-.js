var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Selection } from "react-aria-components"
import { TagGroup, Tag } from "@/components/ui/tag-group"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tag Group",
  description: "Accessible tag list with keyboard navigation, removable tags, single or multiple selection and seven tones.",
  category: "Data Display",
  tags: ["tags", "chips", "labels", "filter", "removable", "pills", "taggroup"],
  agent: "Use for labels on a record (removable via \`onRemove(keys)\`) or filter chips (\`selectionMode\`). Tag \`tone\` and \`icon\`. Pass \`items\` + render function for dynamic lists. For a single status label use Badge.",
} satisfies Meta

const INITIAL = [
  { id: "enterprise", name: "Enterprise", tone: "primary" as const },
  { id: "renewal", name: "Renewal Q1", tone: "warning" as const },
  { id: "champion", name: "Has champion", tone: "success" as const },
  { id: "security", name: "Security review", tone: "info" as const },
  { id: "emea", name: "EMEA", tone: "neutral" as const },
]

export default function Example() {
  const [labels, setLabels] = React.useState(INITIAL)
  const [stages, setStages] = React.useState<Selection>(new Set(["qualified", "proposal"]))
  return (
    <div className="flex w-[560px] max-w-full flex-col gap-8">
      <TagGroup
        label="Account labels"
        description={labels.length ? "Press Backspace on a focused tag to remove it." : undefined}
        items={labels}
        onRemove={(keys) => setLabels((l) => l.filter((x) => !keys.has(x.id)))}
        renderEmptyState={() => (
          <Button variant="link" size="sm" onPress={() => setLabels(INITIAL)}>
            All labels removed. Restore
          </Button>
        )}
      >
        {(item) => <Tag tone={item.tone}>{item.name}</Tag>}
      </TagGroup>
      <TagGroup label="Filter by stage" selectionMode="multiple" selectedKeys={stages} onSelectionChange={setStages}>
        <Tag id="lead" tone="outline">Lead</Tag>
        <Tag id="qualified" tone="outline">Qualified</Tag>
        <Tag id="proposal" tone="outline">Proposal</Tag>
        <Tag id="negotiation" tone="outline">Negotiation</Tag>
        <Tag id="won" tone="outline">Won</Tag>
        <Tag id="lost" tone="outline" isDisabled>Lost</Tag>
      </TagGroup>
      <TagGroup label="Tech stack" aria-label="Tech stack">
        <Tag icon={<span className="size-2 rounded-full bg-info" />} tone="outline">React</Tag>
        <Tag icon={<span className="size-2 rounded-full bg-success" />} tone="outline">Postgres</Tag>
        <Tag icon={<span className="size-2 rounded-full bg-warning" />} tone="outline">Snowflake</Tag>
        <Tag icon={<span className="size-2 rounded-full bg-chart-5" />} tone="outline">Segment</Tag>
      </TagGroup>
    </div>
  )
}
`;export{e as default};