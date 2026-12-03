var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dialog",
  description: "Modal window with focus trapping, scroll locking, focus restore and animated enter/exit.",
  category: "Overlays",
  tags: ["modal", "popup", "window"],
  agent: "Wrap <Button> and <DialogContent> in <Dialog>. Children can be ({ close }) => ... for a cancel button. Use AlertDialog for destructive confirmation, Sheet for side panels.",
} satisfies Meta

export default function Example() {
  const [profile, setProfile] = React.useState({ name: "Ada Lovelace", handle: "@ada" })
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border bg-card p-4 shadow-xs">
      <Avatar name={profile.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{profile.name}</p>
        <p className="truncate text-xs text-muted-foreground">{profile.handle} · Product design</p>
      </div>
      <Dialog>
        <Button variant="outline" size="sm">Edit profile</Button>
        <DialogContent>
          {({ close }) => (
            <form
              className="flex min-h-0 flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                setProfile({ name: String(data.get("name") || profile.name), handle: String(data.get("handle") || profile.handle) })
                close()
              }}
            >
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>Changes are saved to your workspace.</DialogDescription>
              </DialogHeader>
              <DialogBody className="grid gap-4">
                <TextField label="Name" name="name" defaultValue={profile.name} autoFocus />
                <TextField label="Handle" name="handle" defaultValue={profile.handle} />
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onPress={close}>Cancel</Button>
                <Button type="submit">Save changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
`;export{e as default};