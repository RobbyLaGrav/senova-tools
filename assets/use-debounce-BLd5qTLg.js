var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Search } from "@/components/ui/icons"
import { SearchField, Input } from "react-aria-components"
import { useDebounce } from "@/hooks/use-debounce"
import { inputStyles } from "@/components/ui/field"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useDebounce",
  description: "Delay a fast-changing value until it settles, so search and autosave fire once instead of on every keystroke.",
  category: "Hooks",
  tags: ["debounce", "throttle", "search", "autosave", "performance", "hook"],
  agent: "const debounced = useDebounce(value, 300) for values; useDebouncedCallback(fn, 300) for handlers (has cancel and flush). Use for search-as-you-type, autosave and resize work.",
} satisfies Meta

const PEOPLE = ["Ada Nwosu", "Amara Chen", "Daniel Brooks", "Grace Kim", "Hana Sato", "Ines Duarte", "Kenji Watanabe", "Leo Martins", "Marcus Lee", "Maya Okafor", "Priya Raman", "Sofia Novak", "Tomás Rivera"]

export default function Example() {
  const [query, setQuery] = React.useState("")
  const debounced = useDebounce(query, 400)
  const [requests, setRequests] = React.useState(0)
  const [keystrokes, setKeystrokes] = React.useState(0)
  React.useEffect(() => { if (debounced) setRequests((r) => r + 1) }, [debounced])
  const results = PEOPLE.filter((p) => p.toLowerCase().includes(debounced.toLowerCase()))
  const pending = query !== debounced
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchField aria-label="Search people" value={query} onChange={(v) => { setQuery(v); setKeystrokes((k) => k + 1) }} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search teammates…" className={cn(inputStyles, "h-9 pl-9")} />
      </SearchField>
      <div className="flex gap-4 text-xs text-muted-foreground">
        <span>Keystrokes <b className="tabular-nums text-foreground">{keystrokes}</b></span>
        <span>Searches <b className="tabular-nums text-foreground">{requests}</b></span>
        <span className={cn("ml-auto transition-opacity", pending ? "opacity-100" : "opacity-0")}>waiting…</span>
      </div>
      <ul className={cn("h-56 divide-y overflow-auto rounded-xl border bg-card text-sm shadow-xs transition-opacity", pending && "opacity-60")}>
        {results.map((p) => <li key={p} className="px-3 py-2">{p}</li>)}
        {!results.length ? <li className="px-3 py-6 text-center text-muted-foreground">No one matches “{debounced}”</li> : null}
      </ul>
    </div>
  )
}
`;export{e as default};