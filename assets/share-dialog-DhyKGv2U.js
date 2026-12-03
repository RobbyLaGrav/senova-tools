var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { DialogTrigger } from "react-aria-components"
import { Building2, Check, Globe, Link2, Lock, Trash2, UserPlus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, type DialogContentProps } from "@/components/ui/dialog"
import { Select, SelectItem } from "@/components/ui/select"
import { TagField } from "@/components/ui/tag-field"

/** Wraps the Share button and the ShareDialog. */
export { DialogTrigger as ShareDialogTrigger }

export type ShareRole = "owner" | "edit" | "comment" | "view"
/** Roles that can be granted to invitees and to general access (ownership is transferred, never granted). */
export type ShareGrantRole = Exclude<ShareRole, "owner">
export type ShareScope = "restricted" | "org" | "link"

export interface SharePerson {
  email: string
  name?: string
  role: ShareRole
  /** Invited but has not opened it yet. */
  pending?: boolean
}

export interface ShareAccess {
  scope: ShareScope
  role: ShareGrantRole
}

export interface ShareValue {
  people: SharePerson[]
  access: ShareAccess
}

export const SHARE_ROLE_LABELS: Record<ShareRole, string> = { owner: "Owner", edit: "Can edit", comment: "Can comment", view: "Can view" }
const GRANT_ROLES: ShareGrantRole[] = ["edit", "comment", "view"]
const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/

const scopeIcon = { restricted: Lock, org: Building2, link: Globe }

export const shareScopeIconVariants = cva("flex size-9 shrink-0 items-center justify-center rounded-full transition-colors [&_svg]:size-4", {
  variants: {
    scope: {
      restricted: "bg-muted text-muted-foreground",
      org: "bg-info/12 text-info",
      link: "bg-success/12 text-success",
    },
  },
  defaultVariants: { scope: "restricted" },
})

const nameOf = (p: SharePerson) => p.name ?? p.email.split("@")[0]!

/** Plain-language summary of who can open the item, e.g. "Anyone at Northwind can comment". */
export function describeShareAccess(access: ShareAccess, orgName = "your organization") {
  const verb = SHARE_ROLE_LABELS[access.role].replace("Can ", "can ")
  if (access.scope === "restricted") return "Only people with access can open"
  if (access.scope === "org") return \`Anyone at \${orgName} \${verb}\`
  return \`Anyone with the link \${verb}\`
}

export interface ShareDialogProps extends Omit<DialogContentProps, "children" | "role" | "size"> {
  /** Name of the record or document being shared, shown in the title. */
  itemName: string
  /** Controlled sharing state. */
  value?: ShareValue
  defaultValue?: ShareValue
  /** Called after every change (invite, role change, removal, general access). */
  onChange?: (value: ShareValue) => void
  /** Your organization's name for the "Anyone at …" option. */
  orgName?: string
  /** The link copied by "Copy link". */
  link: string
  /** Email of the signed-in person, marked "(you)" and not removable. */
  currentUserEmail?: string
  /** Known people, so an invited email shows a name. */
  directory?: { email: string; name: string }[]
}

/**
 * A modal for sharing a record or document: invite by email (chips, validated, duplicates refused), a role per person
 * with remove, general access (Restricted, organization or anyone with the link) and copy link. Every change is
 * announced to screen readers. Place it in a ShareDialogTrigger next to a Button.
 */
export function ShareDialog({ itemName, value, defaultValue, onChange, orgName = "your organization", link, currentUserEmail, directory = [], className, ...props }: ShareDialogProps) {
  const [internal, setInternal] = React.useState<ShareValue>(defaultValue ?? { people: [], access: { scope: "restricted", role: "view" } })
  const state = value ?? internal
  const [invites, setInvites] = React.useState<string[]>([])
  const [inviteRole, setInviteRole] = React.useState<ShareGrantRole>("edit")
  const [copied, setCopied] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const uid = React.useId()
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(copyTimer.current), [])

  const update = (next: ShareValue, message: string) => {
    if (value === undefined) setInternal(next)
    onChange?.(next)
    setAnnouncement(message)
  }

  const lookup = (email: string) => directory.find((d) => d.email.toLowerCase() === email.toLowerCase())?.name

  const validate = (tag: string) => {
    if (!EMAIL.test(tag)) return \`“\${tag}” isn't a valid email address\`
    const existing = state.people.find((p) => p.email.toLowerCase() === tag.toLowerCase())
    if (existing) return \`\${nameOf(existing)} already has access\`
    return null
  }

  const sendInvites = () => {
    if (!invites.length) return
    const added: SharePerson[] = invites.map((email) => ({ email, name: lookup(email), role: inviteRole, pending: true }))
    const who = added.length === 1 ? nameOf(added[0]!) : \`\${added.length} people\`
    update({ ...state, people: [...state.people, ...added] }, \`Invited \${who}. \${SHARE_ROLE_LABELS[inviteRole]}.\`)
    setInvites([])
  }

  const setRole = (email: string, role: ShareGrantRole) => {
    const person = state.people.find((p) => p.email === email)
    if (!person || person.role === role) return
    update({ ...state, people: state.people.map((p) => (p.email === email ? { ...p, role } : p)) }, \`\${nameOf(person)} \${SHARE_ROLE_LABELS[role].toLowerCase()}.\`)
  }

  const remove = (email: string) => {
    const person = state.people.find((p) => p.email === email)
    if (!person) return
    update({ ...state, people: state.people.filter((p) => p.email !== email) }, \`Removed \${nameOf(person)}.\`)
  }

  const setAccess = (access: ShareAccess) => update({ ...state, access }, \`General access: \${describeShareAccess(access, orgName)}.\`)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      /* Clipboard can be blocked in frames; still confirm so the user knows what the link is. */
    }
    setCopied(true)
    setAnnouncement("Link copied to clipboard.")
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 2000)
  }

  const ScopeIcon = scopeIcon[state.access.scope]
  const scopeHint = {
    restricted: "Only the people above can open it.",
    org: \`Anyone signed in at \${orgName} can find and open it.\`,
    link: "Anyone on the internet with the link can open it.",
  }[state.access.scope]

  return (
    <DialogContent size="md" className={cn("max-w-[34rem]", className)} {...props}>
      {({ close }) => (
        <>
          <DialogHeader>
            <DialogTitle className="truncate">Share “{itemName}”</DialogTitle>
            <DialogDescription>Invite people by email and choose what they can do.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <TagField
              aria-label="Invite by email"
              placeholder={invites.length ? "Add another…" : "Add emails, then press Enter"}
              value={invites}
              onChange={setInvites}
              validateTag={validate}
              transform={(t) => t.trim().toLowerCase()}
              delimiters={[",", " ", ";"]}
              className="min-w-0 flex-1"
            />
            {invites.length ? (
              <div className="flex shrink-0 gap-2 animate-fade-in">
                <Select aria-label="Role for new people" selectedKey={inviteRole} onSelectionChange={(k) => setInviteRole(k as ShareGrantRole)} className="w-36">
                  {GRANT_ROLES.map((r) => <SelectItem key={r} id={r}>{SHARE_ROLE_LABELS[r]}</SelectItem>)}
                </Select>
                <Button onPress={sendInvites}>
                  <UserPlus aria-hidden />Invite
                </Button>
              </div>
            ) : null}
          </div>

          <section aria-labelledby={\`\${uid}-people\`} className="flex flex-col gap-1">
            <h3 id={\`\${uid}-people\`} className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              People with access <span className="tabular-nums">· {state.people.length}</span>
            </h3>
            <ul className="-mx-2 flex max-h-64 flex-col overflow-y-auto">
              {state.people.map((p) => {
                const you = currentUserEmail && p.email.toLowerCase() === currentUserEmail.toLowerCase()
                return (
                  <li key={p.email} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg px-2 py-1.5 animate-fade-in hover:bg-muted/50 sm:flex-nowrap">
                    <Avatar name={p.name ?? p.email} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {nameOf(p)}
                        {you ? <span className="font-normal text-muted-foreground"> (you)</span> : null}
                        {p.pending ? <span className="ml-1.5 rounded-full bg-warning/15 px-1.5 py-0.5 align-middle text-[10.5px] font-medium text-warning-foreground dark:text-warning">Invited</span> : null}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{p.email}</p>
                    </div>
                    {p.role === "owner" ? (
                      <span className="shrink-0 text-sm text-muted-foreground sm:w-[11.25rem] sm:pl-3">Owner</span>
                    ) : (
                      <div className="flex shrink-0 basis-full items-center gap-1 pl-11 sm:basis-auto sm:pl-0">
                        <Select aria-label={\`Role for \${nameOf(p)}\`} selectedKey={p.role} onSelectionChange={(k) => setRole(p.email, k as ShareGrantRole)} className="w-36">
                          {GRANT_ROLES.map((r) => <SelectItem key={r} id={r}>{SHARE_ROLE_LABELS[r]}</SelectItem>)}
                        </Select>
                        {you ? (
                          <span className="size-8" aria-hidden />
                        ) : (
                          <ConfirmPopover
                            title={\`Remove \${nameOf(p)}?\`}
                            description={\`They lose access to “\${itemName}” right away.\`}
                            confirmLabel="Remove"
                            onConfirm={() => remove(p.email)}
                          >
                            <Button variant="ghost" size="icon-sm" aria-label={\`Remove \${nameOf(p)}\`} className="text-muted-foreground">
                              <Trash2 aria-hidden />
                            </Button>
                          </ConfirmPopover>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          <section aria-labelledby={\`\${uid}-general\`} className="flex flex-col gap-2 border-t pt-4">
            <h3 id={\`\${uid}-general\`} className="text-xs font-medium uppercase tracking-wide text-muted-foreground">General access</h3>
            <div className="flex flex-wrap items-center gap-3">
              <span aria-hidden className={shareScopeIconVariants({ scope: state.access.scope })}>
                <ScopeIcon />
              </span>
              <div className="flex min-w-[12rem] flex-1 flex-col gap-1">
                <Select
                  aria-label="Who can open it"
                  selectedKey={state.access.scope}
                  onSelectionChange={(k) => setAccess({ ...state.access, scope: k as ShareScope })}
                  className="w-full max-w-60 [&_button]:h-7 [&_button]:border-transparent [&_button]:bg-transparent [&_button]:px-1.5 [&_button]:font-medium [&_button]:shadow-none [&_button[data-hovered]]:bg-accent"
                >
                  <SelectItem id="restricted">Restricted</SelectItem>
                  <SelectItem id="org">Anyone at {orgName}</SelectItem>
                  <SelectItem id="link">Anyone with the link</SelectItem>
                </Select>
                <p className="px-1.5 text-xs text-muted-foreground">{scopeHint}</p>
              </div>
              {state.access.scope !== "restricted" ? (
                <Select aria-label="Role for general access" selectedKey={state.access.role} onSelectionChange={(k) => setAccess({ ...state.access, role: k as ShareGrantRole })} className="ml-auto w-36 animate-fade-in">
                  {GRANT_ROLES.map((r) => <SelectItem key={r} id={r}>{SHARE_ROLE_LABELS[r]}</SelectItem>)}
                </Select>
              ) : null}
            </div>
          </section>

          <DialogFooter className="items-stretch border-t pt-4 sm:items-center sm:justify-between">
            <Button variant="outline" onPress={() => void copy()} aria-label={copied ? "Link copied" : "Copy link"}>
              {copied ? <Check aria-hidden className="text-success" /> : <Link2 aria-hidden />}
              {copied ? "Copied" : "Copy link"}
            </Button>
            <Button onPress={close}>Done</Button>
          </DialogFooter>
          <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
        </>
      )}
    </DialogContent>
  )
}

export interface ShareSummaryProps extends React.ComponentProps<"div"> {
  value: ShareValue
  orgName?: string
}

/** A compact read-out of a ShareValue (avatars, count and general access) to show beside a Share button or after closing the dialog. */
export function ShareSummary({ value, orgName, className, ...props }: ShareSummaryProps) {
  const Icon = scopeIcon[value.access.scope]
  const pending = value.people.filter((p) => p.pending).length
  return (
    <div data-slot="share-summary" className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 text-sm", className)} {...props}>
      <AvatarGroup people={value.people.map((p) => ({ name: p.name ?? p.email }))} max={4} size="xs" />
      <span className="text-muted-foreground">
        <span className="font-medium text-foreground tabular-nums">{value.people.length}</span> {value.people.length === 1 ? "person" : "people"}
        {pending ? <> · {pending} invited</> : null}
      </span>
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <Icon aria-hidden className="size-3.5" />
        {describeShareAccess(value.access, orgName)}
      </span>
    </div>
  )
}
`;export{e as default};