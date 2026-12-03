var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { Avatar } from "@/components/ui/avatar"
import { MultiSelect, MultiSelectItem } from "@/components/ui/multi-select"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Multi Select",
  description: "Searchable multi-select with removable chips inside the field, a list that stays open while picking, and an optional limit.",
  category: "Pickers",
  tags: ["tags", "chips", "multiple", "token", "labels", "assignees"],
  agent: "Use for choosing several values from a known list (labels, reviewers, skills). Items need an \`id\`; children render MultiSelectItem. Props: value/onChange (array of ids), getLabel, getChipIcon, maxSelections. For free-form tags use a TagField; for one value use ComboBox.",
} satisfies Meta

const labels = [
  { id: "bug", name: "Bug", color: "bg-destructive" },
  { id: "feature", name: "Feature", color: "bg-primary" },
  { id: "design", name: "Design", color: "bg-chart-4" },
  { id: "docs", name: "Documentation", color: "bg-info" },
  { id: "perf", name: "Performance", color: "bg-warning" },
  { id: "a11y", name: "Accessibility", color: "bg-success" },
  { id: "security", name: "Security", color: "bg-chart-5" },
  { id: "good-first", name: "Good first issue", color: "bg-chart-2" },
]

const reviewers = [
  { id: "maya", name: "Maya Chen", handle: "@maya" },
  { id: "omar", name: "Omar Haddad", handle: "@omar" },
  { id: "lena", name: "Lena Fischer", handle: "@lena" },
  { id: "tom", name: "Tomás Rivera", handle: "@tomas" },
  { id: "aiko", name: "Aiko Tanaka", handle: "@aiko" },
  { id: "sam", name: "Sam Okafor", handle: "@sam" },
]

export default function Example() {
  const [selected, setSelected] = React.useState<Key[]>(["bug", "a11y", "perf"])
  return (
    <div className="grid w-full max-w-2xl gap-6 @md:grid-cols-2">
      <MultiSelect
        label="Labels"
        items={labels}
        value={selected}
        onChange={setSelected}
        placeholder="Add labels…"
        getChipIcon={(l) => <span className={\`size-2 rounded-full \${l.color}\`} />}
        description={\`\${selected.length} selected\`}
      >
        {(l) => (
          <MultiSelectItem id={l.id} textValue={l.name} icon={<span className={\`size-2.5 rounded-full \${l.color}\`} />}>
            {l.name}
          </MultiSelectItem>
        )}
      </MultiSelect>
      <MultiSelect label="Reviewers" items={reviewers} defaultValue={["maya"]} maxSelections={3} placeholder="Find people…" description="Up to three reviewers." getChipIcon={(p) => <Avatar name={p.name} size="xs" className="-ml-1 scale-75" />}>
        {(p) => (
          <MultiSelectItem id={p.id} textValue={p.name} icon={<Avatar name={p.name} size="xs" />} detail={p.handle}>
            {p.name}
          </MultiSelectItem>
        )}
      </MultiSelect>
    </div>
  )
}
`;export{e as default};