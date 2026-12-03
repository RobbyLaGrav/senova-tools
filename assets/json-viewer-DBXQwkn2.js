var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { JsonViewer } from "@/components/ui/json-viewer"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "JSON Viewer",
  description: "Collapsible, keyboard-navigable JSON tree with syntax colours, item counts and copy-path buttons on every row.",
  category: "Data Display",
  tags: ["json", "tree", "inspector", "payload", "webhook", "debug", "api response"],
  agent: "Use to inspect structured data (webhook payloads, API responses, event logs). Pass \`data\`, \`defaultExpandDepth\`, \`rootName\`; \`onCopyPath(path)\` fires when a row's path is copied. For plain highlighted JSON text use CodeBlock language='json'.",
} satisfies Meta

const EVENT = {
  id: "evt_1Q9xLmA7",
  type: "deal.stage_changed",
  created: "2026-11-28T10:24:11Z",
  livemode: true,
  data: {
    deal: { id: "deal_48k_nw", name: "Northwind renewal", amount: 48000, currency: "USD", stage: { from: "proposal", to: "won" } },
    owner: { id: "usr_maya", name: "Maya Chen", email: "maya@lumen.io" },
    tags: ["enterprise", "renewal", "emea"],
    custom_fields: { seats: 40, sso: true, legal_review: null },
  },
  request: { id: "req_8Hk2", idempotency_key: "c5f1-77ab" },
}

export default function Example() {
  const [copied, setCopied] = React.useState<string | null>(null)
  return (
    <div className="flex w-[640px] max-w-full flex-col gap-2">
      <JsonViewer data={EVENT} rootName="event" defaultExpandDepth={2} maxHeight={360} onCopyPath={setCopied} />
      <p className="h-5 text-xs text-muted-foreground">
        {copied ? <>Copied <code className="rounded bg-muted px-1 font-mono text-foreground">{copied}</code></> : "Hover a row to copy its path."}
      </p>
    </div>
  )
}
`;export{e as default};