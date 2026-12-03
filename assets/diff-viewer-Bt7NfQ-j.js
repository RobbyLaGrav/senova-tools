var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { DiffViewer } from "@/components/ui/diff-viewer"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Diff Viewer",
  description: "Unified or split line diff of two strings with add/remove colouring, change counts, folded context and syntax colours.",
  category: "Data Display",
  tags: ["diff", "compare", "changes", "code review", "version history", "audit"],
  agent: "Use to show what changed between two versions (config, workflow JSON, contract text). Pass \`oldValue\`, \`newValue\`, \`filename\`, optional \`language\` for colours, \`defaultMode\` unified/split and \`context\` lines. diffLines() is exported for custom renderers.",
} satisfies Meta

const OLD = \`{
  "name": "Lead routing",
  "trigger": "contact.created",
  "conditions": [
    { "field": "country", "op": "in", "value": ["US", "CA"] },
    { "field": "employees", "op": ">=", "value": 50 }
  ],
  "assign": "round_robin",
  "team": "na-sales",
  "notify": ["#sales"],
  "sla_minutes": 60,
  "enabled": false
}\`

const NEW = \`{
  "name": "Lead routing",
  "trigger": "contact.created",
  "conditions": [
    { "field": "country", "op": "in", "value": ["US", "CA", "MX"] },
    { "field": "employees", "op": ">=", "value": 50 }
  ],
  "assign": "round_robin",
  "team": "na-sales",
  "notify": ["#sales", "#revops"],
  "sla_minutes": 15,
  "enabled": true
}\`

export default function Example() {
  // Side by side where the preview has room (measured from the box, not the viewport), unified when it is narrow.
  const box = React.useRef<HTMLDivElement>(null)
  const [wide, setWide] = React.useState<boolean | null>(null)
  React.useLayoutEffect(() => setWide((box.current?.clientWidth ?? 0) >= 680), [])
  return (
    <div ref={box} className="w-[860px] min-w-0 max-w-full">
      {wide === null ? null : <DiffViewer filename="workflows/lead-routing.json" language="json" oldValue={OLD} newValue={NEW} context={2} defaultMode={wide ? "split" : "unified"} />}
    </div>
  )
}
`;export{e as default};