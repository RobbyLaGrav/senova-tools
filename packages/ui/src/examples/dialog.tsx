// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dialog",
  description: "Modal window with focus trapping, scroll locking, focus restore and animated enter/exit.",
  category: "Overlays",
  tags: ["modal", "popup", "window"],
  agent: "Wrap <Button> and <DialogContent> in <Dialog>. Children can be ({ close }) => ... for a cancel button. Use AlertDialog for destructive confirmation, Sheet for side panels.",
} satisfies Meta

export default function Example() {
  return (
    <Dialog>
      <Button variant="outline">Edit profile</Button>
      <DialogContent>
        {({ close }) => (
          <>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Changes are saved to your workspace.</DialogDescription>
            </DialogHeader>
            <DialogBody className="grid gap-4">
              <TextField label="Name" defaultValue="Ada Lovelace" autoFocus />
              <TextField label="Handle" defaultValue="@ada" />
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" onPress={close}>Cancel</Button>
              <Button onPress={close}>Save changes</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
