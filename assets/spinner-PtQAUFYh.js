var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Spinner",
  description: "Small accessible loading indicator that inherits text colour.",
  category: "Feedback",
  tags: ["loading", "loader", "progress"],
  agent: "Use inline for short waits (<2s). For page or content loading prefer Skeleton.",
} satisfies Meta

export default function Example() {
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle")
  React.useEffect(() => {
    if (state === "idle") return
    const t = setTimeout(() => setState(state === "saving" ? "saved" : "idle"), state === "saving" ? 1600 : 1800)
    return () => clearTimeout(t)
  }, [state])
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-xs">
        <div className="min-w-0">
          <p className="text-sm font-medium">Invoice settings</p>
          <p className="text-xs text-muted-foreground" aria-live="polite">{state === "saved" ? "All changes saved" : "Net 30 · USD · auto-reminders on"}</p>
        </div>
        <Button size="sm" onPress={() => setState("saving")} isDisabled={state === "saving"}>
          {state === "saving" ? <><Spinner size={14} /> Saving…</> : state === "saved" ? "Saved" : "Save changes"}
        </Button>
      </div>
      <div className="flex items-center gap-2.5 rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground shadow-xs">
        <Spinner className="text-primary" />
        Syncing 12 invoices from QuickBooks…
      </div>
      <div className="flex items-end justify-center gap-8 pt-2">
        {[14, 16, 24, 32].map((s) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <Spinner size={s} className="text-muted-foreground" />
            <span className="font-mono text-[11px] text-muted-foreground">{s}px</span>
          </div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};