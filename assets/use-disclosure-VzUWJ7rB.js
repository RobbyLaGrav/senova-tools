var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bell, ChevronDown, X } from "@/components/ui/icons"
import { useDisclosure } from "@/hooks/use-disclosure"
import { Button } from "@/components/ui/button"
import { DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useDisclosure",
  description: "Open, close and toggle state for dialogs, drawers and collapsible panels in one tidy object.",
  category: "Hooks",
  tags: ["open", "close", "toggle", "modal state", "boolean", "hook"],
  agent: "const d = useDisclosure(); pass d.isOpen and d.onOpenChange to a controlled overlay, call d.open/close/toggle anywhere. getTriggerProps()/getPanelProps() wire aria-expanded and aria-controls for custom panels. Supports controlled isOpen.",
} satisfies Meta

export default function Example() {
  const dialog = useDisclosure()
  const panel = useDisclosure({ defaultOpen: true })
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="rounded-xl border bg-card shadow-xs">
        <Button variant="ghost" className="h-12 w-full justify-between rounded-xl px-4" {...panel.getTriggerProps()}>
          <span className="flex items-center gap-2"><Bell /> Notification settings</span>
          <ChevronDown className={cn("transition-transform duration-300", panel.isOpen && "rotate-180")} />
        </Button>
        <div {...panel.getPanelProps()} className="border-t px-4 py-3 text-sm text-muted-foreground">
          Email digests go out every Monday at 9:00. Mentions and assignments notify you immediately.
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="outline" onPress={dialog.open}>Change schedule</Button>
            <Button size="sm" variant="ghost" onPress={panel.close}><X /> Hide</Button>
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">Panel is {panel.isOpen ? "open" : "closed"} · dialog is {dialog.isOpen ? "open" : "closed"}</p>
      <DialogContent isOpen={dialog.isOpen} onOpenChange={dialog.onOpenChange}>
          <DialogHeader>
            <DialogTitle>Digest schedule</DialogTitle>
            <DialogDescription>Opened and closed through useDisclosure.</DialogDescription>
          </DialogHeader>
          <DialogBody className="text-sm text-muted-foreground">Weekly digests summarise everything you missed, grouped by project.</DialogBody>
          <DialogFooter>
            <Button variant="outline" onPress={dialog.close}>Cancel</Button>
            <Button onPress={dialog.close}>Save</Button>
          </DialogFooter>
      </DialogContent>
    </div>
  )
}
`;export{e as default};