var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { FileText, Share2 } from "@/components/ui/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ShareDialog, ShareDialogTrigger, ShareSummary, SHARE_ROLE_LABELS, type ShareValue } from "@/components/ui/share-dialog"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Share Dialog",
  description: "Share a record or document: invite by email as chips, a role per person, general access for your organization or anyone with the link, and copy link.",
  category: "Collaboration",
  tags: ["share", "sharing", "permissions", "invite", "access", "roles", "link", "collaborators"],
  agent: "Put <ShareDialog> inside <ShareDialogTrigger> next to a Share button. Pass \`itemName\`, \`link\`, \`orgName\`, \`currentUserEmail\`, \`directory\` (to show names for typed emails) and \`value\`/\`onChange\` (people with roles plus general access). Show the result with <ShareSummary value>. For inviting people to a whole workspace, use a members settings page instead.",
} satisfies Meta

const DIRECTORY = [
  { email: "rosa@northwind.co", name: "Rosa Delgado" },
  { email: "theo@northwind.co", name: "Theo Park" },
  { email: "amara@northwind.co", name: "Amara Okafor" },
  { email: "jonah@northwind.co", name: "Jonah Okafor" },
]

const INITIAL: ShareValue = {
  people: [
    { email: "amara@northwind.co", name: "Amara Okafor", role: "owner" },
    { email: "rosa@northwind.co", name: "Rosa Delgado", role: "edit" },
    { email: "theo@northwind.co", name: "Theo Park", role: "comment" },
    { email: "dana@harborviewdental.com", name: "Dana Whitfield", role: "view", pending: true },
  ],
  access: { scope: "org", role: "view" },
}

export default function Example() {
  const [value, setValue] = React.useState<ShareValue>(INITIAL)
  const [open, setOpen] = React.useState(false)
  const [changes, setChanges] = React.useState(0)
  const [justSaved, setJustSaved] = React.useState(false)

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
      <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-5">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileText className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-sm font-semibold tracking-tight">Harbor View Dental: cleaning proposal</h2>
          <p className="truncate text-xs text-muted-foreground">Proposals · Edited 12 min ago by Rosa Delgado</p>
        </div>
        <ShareDialogTrigger
          isOpen={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (o) setChanges(0)
            else if (changes) setJustSaved(true)
          }}
        >
          <Button size="sm">
            <Share2 aria-hidden />Share
          </Button>
          <ShareDialog
            itemName="Harbor View Dental: cleaning proposal"
            orgName="Northwind"
            link="https://app.northwind.co/d/harbor-view-proposal"
            currentUserEmail="amara@northwind.co"
            directory={DIRECTORY}
            value={value}
            onChange={(v) => {
              setValue(v)
              setChanges((c) => c + 1)
              setJustSaved(false)
            }}
          />
        </ShareDialogTrigger>
      </header>

      <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ShareSummary value={value} orgName="Northwind" />
          {justSaved ? (
            <Badge variant="success" dot className="animate-fade-in" role="status">
              {changes} {changes === 1 ? "change" : "changes"} saved
            </Badge>
          ) : null}
        </div>
        <ul aria-label="Access by person" className="grid gap-2 @lg:grid-cols-2">
          {value.people.map((p) => (
            <li key={p.email} className="flex items-center justify-between gap-3 rounded-lg border bg-background px-3 py-2 text-sm">
              <span className="min-w-0 truncate">{p.name ?? p.email}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{p.pending ? "Invited · " : ""}{SHARE_ROLE_LABELS[p.role]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
`;export{e as default};