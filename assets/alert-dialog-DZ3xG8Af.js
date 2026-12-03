var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { LogOut, Trash2 } from "@/components/ui/icons"
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Alert Dialog",
  description: "Confirmation modal with role=alertdialog that can't be dismissed by an outside click, with async pending and a type-to-confirm variant.",
  category: "Overlays",
  tags: ["confirm", "delete", "destructive", "are you sure", "modal"],
  agent: "Use before destructive or irreversible actions. Wrap a Button and <AlertDialog title description onConfirm/> in AlertDialogTrigger. Return a promise from onConfirm for a pending state. Use confirmText for type-to-confirm (deleting a project). For a light inline check use ConfirmPopover.",
} satisfies Meta

export default function Example() {
  const [log, setLog] = React.useState<string | null>(null)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <AlertDialogTrigger>
          <Button variant="outline"><LogOut /> Sign out everywhere</Button>
          <AlertDialog
            variant="default"
            title="Sign out of all devices?"
            description="You'll be signed out on 4 devices, including this one. Active uploads will be paused."
            confirmLabel="Sign out"
            onConfirm={() => setLog("Signed out of 4 devices")}
          />
        </AlertDialogTrigger>
        <AlertDialogTrigger>
          <Button variant="destructive"><Trash2 /> Delete project</Button>
          <AlertDialog
            title="Delete “northwind-web”?"
            description="This permanently deletes the project, its 312 deployments and all environment variables. This can't be undone."
            confirmLabel="Delete project"
            confirmText="northwind-web"
            onConfirm={() => new Promise((r) => setTimeout(r, 900)).then(() => setLog("Deleted northwind-web"))}
          >
            <ul className="rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
              <li className="flex justify-between py-0.5"><span>Deployments</span><span className="tabular-nums text-foreground">312</span></li>
              <li className="flex justify-between py-0.5"><span>Domains</span><span className="tabular-nums text-foreground">3</span></li>
              <li className="flex justify-between py-0.5"><span>Team members with access</span><span className="tabular-nums text-foreground">9</span></li>
            </ul>
          </AlertDialog>
        </AlertDialogTrigger>
      </div>
      <p className="h-5 text-sm text-muted-foreground" aria-live="polite">{log}</p>
    </div>
  )
}
`;export{e as default};