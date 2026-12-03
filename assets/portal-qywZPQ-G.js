var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CheckCircle2, X } from "@/components/ui/icons"
import { Button as AriaButton } from "react-aria-components"
import { Portal } from "@/components/ui/portal"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Portal",
  description: "Render children into document.body (or any container) after mount, escaping overflow and z-index traps.",
  category: "Utilities",
  tags: ["portal", "createPortal", "overlay", "layer", "z-index", "teleport"],
  agent: "Wrap floating UI that must escape a clipped or transformed parent: <Portal>{toast}</Portal>. container accepts an element, ref or function; disabled renders inline. React Aria overlays (Dialog, Popover, Menu) already portal, so you rarely need this for them.",
} satisfies Meta

export default function Example() {
  const [toasts, setToasts] = React.useState<number[]>([])
  const add = () => {
    const id = Date.now()
    setToasts((t) => [...t, id].slice(-3))
    setTimeout(() => setToasts((t) => t.filter((x) => x !== id)), 3500)
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-40 w-80 overflow-hidden rounded-xl border bg-card p-4 shadow-xs">
        <p className="text-sm font-medium">A clipped container</p>
        <p className="mt-1 text-sm text-muted-foreground">It has overflow: hidden, but the toast escapes to the bottom of the page.</p>
        <Button className="mt-4" size="sm" onPress={add}>Save changes</Button>
      </div>
      <Portal>
        <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {toasts.map((id) => (
            <div key={id} role="status" className="pointer-events-auto flex w-72 animate-slide-in-bottom items-center gap-3 rounded-xl border bg-popover p-3 text-sm text-popover-foreground shadow-lg">
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              <span className="flex-1">Changes saved to “Launch plan”</span>
              <AriaButton aria-label="Dismiss" onPress={() => setToasts((t) => t.filter((x) => x !== id))} className="rounded p-0.5 text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <X className="size-3.5" />
              </AriaButton>
            </div>
          ))}
        </div>
      </Portal>
    </div>
  )
}
`;export{e as default};