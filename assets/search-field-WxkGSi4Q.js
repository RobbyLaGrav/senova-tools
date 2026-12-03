var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useMemo, useState } from "react"
import { SearchField } from "@/components/ui/search-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Search Field",
  description: "Search input with clear button, Escape to clear, pending spinner and a working ⌘K focus shortcut.",
  category: "Inputs",
  tags: ["search", "filter", "query", "command k", "shortcut"],
  agent: "Use for filtering lists or site search. Props: value/onChange for live filtering, onSubmit for Enter, shortcut ('mod+k' or '/') to focus from anywhere, isPending, size, pill. For search with suggestions use a ComboBox or Command palette.",
} satisfies Meta

const PEOPLE = ["Ava Thompson", "Bilal Rahman", "Chloé Martin", "Diego Alvarez", "Elena Petrova", "Farah Haddad", "Grace Kim", "Hiro Tanaka"]

export default function Example() {
  const [q, setQ] = useState("")
  const results = useMemo(() => PEOPLE.filter((p) => p.toLowerCase().includes(q.toLowerCase())), [q])
  return (
    <div className="grid w-full max-w-2xl gap-8 @xl:grid-cols-2 @xl:gap-10">
      <div className="flex flex-col gap-3">
        <SearchField label="Team members" placeholder="Filter by name" value={q} onChange={setQ} shortcut="mod+k" />
        <ul className="flex flex-col divide-y rounded-lg border bg-card text-sm">
          {results.slice(0, 5).map((p) => <li key={p} className="px-3 py-2">{p}</li>)}
          {results.length === 0 ? <li className="px-3 py-6 text-center text-muted-foreground">No one matches “{q}”</li> : null}
        </ul>
      </div>
      <div className="flex flex-col gap-6">
        <SearchField aria-label="Search docs" placeholder="Search documentation…" pill shortcut="/" />
        <SearchField aria-label="Search orders" placeholder="Order number or email" defaultValue="ORD-4821" isPending size="sm" />
        <SearchField aria-label="Search the store" placeholder="Search 12,000 products" size="lg" />
        <SearchField aria-label="Search archive" placeholder="Archive is read-only" isDisabled />
      </div>
    </div>
  )
}
`;export{e as default};