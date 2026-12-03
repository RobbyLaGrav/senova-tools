var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Selection } from "react-aria-components"
import { VirtualList } from "@/components/ui/virtual-list"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Virtual List",
  description: "Windowed list that renders 10,000 contacts smoothly with keyboard navigation, typeahead and multi-selection.",
  category: "Data Display",
  tags: ["virtualized", "virtual scroll", "windowing", "large list", "performance", "infinite"],
  agent: "Use for lists with thousands of rows (contacts, logs, events). Pass \`items\` (with id), a row render function, \`getTextValue\`, fixed \`rowHeight\` and \`height\`. Supports selectionMode and onAction. For small lists use List or GridList.",
} satisfies Meta

const FIRST = ["Maya", "Jonah", "Priya", "Lucas", "Amara", "Theo", "Sofia", "Kenji", "Elena", "Marcus", "Noor", "Owen", "Isla", "Diego", "Hana", "Felix", "Zara", "Ravi"]
const LAST = ["Chen", "Okafor", "Patel", "Moreau", "Lindqvist", "Garcia", "Nakamura", "Rossi", "Haddad", "Novak", "Bennett", "Silva", "Fischer", "Reyes"]
const COS = ["Northwind", "Lumen", "Halcyon", "Orbit", "Fieldnote", "Acme", "Brightline", "Kestrel", "Mosaic", "Vantage"]
const ROLES = ["VP Sales", "Head of Ops", "CTO", "Founder", "Procurement", "RevOps Lead", "Engineer", "CFO"]

const CONTACTS = Array.from({ length: 10_000 }, (_, i) => {
  const name = \`\${FIRST[(i * 7) % FIRST.length]} \${LAST[(i * 11 + 3) % LAST.length]}\`
  const co = COS[(i * 3) % COS.length]
  return { id: i + 1, name, email: \`\${name.split(" ")[0].toLowerCase()}.\${i + 1}@\${co.toLowerCase()}.com\`, co, role: ROLES[(i * 5) % ROLES.length] }
})

export default function Example() {
  const [selected, setSelected] = React.useState<Selection>(new Set([3, 4]))
  const count = selected === "all" ? CONTACTS.length : selected.size
  return (
    <div className="flex w-[560px] max-w-full flex-col gap-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">All contacts <span className="font-normal text-muted-foreground">· {CONTACTS.length.toLocaleString()}</span></span>
        <span className="text-muted-foreground">{count} selected</span>
      </div>
      <VirtualList
        aria-label="Contacts"
        items={CONTACTS}
        height={340}
        rowHeight={52}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        getTextValue={(c) => c.name}
      >
        {(c) => (
          <>
            <span className="w-12 shrink-0 text-right font-mono text-[11px] tabular-nums text-muted-foreground">#{c.id}</span>
            <Avatar name={c.name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{c.name}</div>
              <div className="truncate text-xs text-muted-foreground">{c.email}</div>
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              <div className="text-xs font-medium">{c.co}</div>
              <div className="text-xs text-muted-foreground">{c.role}</div>
            </div>
          </>
        )}
      </VirtualList>
    </div>
  )
}
`;export{e as default};