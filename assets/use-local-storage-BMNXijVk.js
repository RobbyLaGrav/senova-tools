var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Minus, Plus, RotateCcw } from "@/components/ui/icons"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useLocalStorage",
  description: "useState that persists to localStorage, SSR-safe and synced across components and browser tabs.",
  category: "Hooks",
  tags: ["persist", "storage", "state", "preferences", "draft", "hook"],
  agent: "const [value, setValue, remove] = useLocalStorage('key', initial). Values are JSON. Every hook with the same key stays in sync, including other tabs. Use for preferences and drafts, not secrets.",
} satisfies Meta

function Mirror() {
  const [name] = useLocalStorage("senova-demo-name", "Ada")
  const [count] = useLocalStorage("senova-demo-count", 3)
  return (
    <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
      Another component reading the same keys: <span className="font-medium text-foreground">{name || "—"}</span> has{" "}
      <span className="font-medium tabular-nums text-foreground">{count}</span> seats.
    </p>
  )
}

export default function Example() {
  const [name, setName, removeName] = useLocalStorage("senova-demo-name", "Ada")
  const [count, setCount, removeCount] = useLocalStorage("senova-demo-count", 3)
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
      <TextField label="Workspace owner" value={name} onChange={setName} description="Reload the page: it's still here." />
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Seats</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" aria-label="Remove seat" onPress={() => setCount((c) => Math.max(1, c - 1))}><Minus /></Button>
          <span className="w-8 text-center text-lg font-semibold tabular-nums">{count}</span>
          <Button variant="outline" size="icon-sm" aria-label="Add seat" onPress={() => setCount((c) => c + 1)}><Plus /></Button>
        </div>
      </div>
      <Mirror />
      <Button variant="ghost" size="sm" className="self-start" onPress={() => { removeName(); removeCount(); toast.success("Saved values cleared", { description: "Back to the defaults: Ada with 3 seats." }) }}><RotateCcw /> Reset</Button>
      <Toaster />
    </div>
  )
}
`;export{e as default};