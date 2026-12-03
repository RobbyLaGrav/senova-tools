var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Check, Globe, LoaderCircle, AlertTriangle as TriangleAlert, X } from "@/components/ui/icons"
import { Form, FormSection, FormGrid, FormActions } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"
import { InputGroup, InputAddon } from "@/components/ui/input-group"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { Select, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: workspace general and danger zone",
  description: "Workspace settings with name, URL slug with live availability check, logo upload, locale defaults, and a danger zone with transfer ownership and a type-the-name-to-confirm delete dialog.",
  category: "Settings",
  tags: ["settings", "workspace", "organization", "slug", "logo", "danger zone", "delete"],
  agent: "Use at /settings/workspace (admins only). Replace the slug check with an API call (it's debounced here) and wire save, transfer and delete handlers. Delete stays disabled until the exact workspace name is typed.",
  height: 960,
} satisfies Meta

const TAKEN = ["acme", "northwind", "linear", "vercel", "stripe"]
const WORKSPACE = "Halcyon Labs"

export default function SettingsWorkspace() {
  const [name, setName] = React.useState(WORKSPACE)
  const [slug, setSlug] = React.useState("halcyon")
  const [check, setCheck] = React.useState<"idle" | "checking" | "ok" | "taken" | "invalid">("ok")
  const [confirm, setConfirm] = React.useState("")
  const [deleted, setDeleted] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [owner, setOwner] = React.useState("Priya Raman")
  const [nextOwner, setNextOwner] = React.useState("Marcus Bell")
  const [archived, setArchived] = React.useState(false)

  React.useEffect(() => {
    if (!/^[a-z0-9-]{3,32}$/.test(slug)) {
      setCheck("invalid")
      return
    }
    setCheck("checking")
    const t = setTimeout(() => setCheck(TAKEN.includes(slug) ? "taken" : "ok"), 500)
    return () => clearTimeout(t)
  }, [slug])

  const status =
    check === "checking" ? <span className="flex items-center gap-1 text-muted-foreground"><LoaderCircle className="size-3 animate-spin" /> Checking…</span>
    : check === "ok" ? <span className="flex items-center gap-1 text-success"><Check className="size-3" /> halcyon.app/{slug} is available</span>
    : check === "taken" ? <span className="flex items-center gap-1 text-destructive"><X className="size-3" /> That URL is taken</span>
    : <span className="text-muted-foreground">3–32 lowercase letters, numbers or dashes</span>

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-4xl flex-col gap-10 p-4 sm:p-8">
        <header className="border-b pb-6">
          <p className="text-sm text-muted-foreground">Workspace settings</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">General</h1>
        </header>

        {deleted ? (
          <div role="status" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm">
            <p className="font-semibold text-destructive">{WORKSPACE} is scheduled for deletion.</p>
            <p className="mt-1 text-muted-foreground">Everything will be permanently removed in 14 days. Changed your mind?</p>
            <Button className="mt-4" size="sm" variant="outline" onPress={() => { setDeleted(false); setConfirm("") }}>Restore workspace</Button>
          </div>
        ) : null}

        <Form
          className="flex flex-col gap-8"
          onSubmit={(e) => {
            e.preventDefault()
            setSaved(true)
          }}
        >
          <FormSection title="Identity" description="How your workspace appears to members and in invite emails.">
            <AvatarUpload name={name || "Workspace"} shape="square" description="Square SVG or PNG, at least 256×256." onChange={(f) => toast.success(f ? "Workspace logo updated" : "Workspace logo removed")} />
            <TextField label="Workspace name" value={name} onChange={(v) => { setName(v); setSaved(false) }} isRequired />
            <InputGroup
              label="Workspace URL"
              value={slug}
              onChange={(v) => { setSlug(v.toLowerCase().replace(/\\s+/g, "-")); setSaved(false) }}
              leading={<InputAddon variant="text">halcyon.app/</InputAddon>}
              isInvalid={check === "taken"}
              description={<span className="text-xs">{status}</span>}
            />
          </FormSection>
          <FormSection title="Defaults" description="Applied to new members. People can override them in their own preferences.">
            <FormGrid>
              <Select label="Language" defaultSelectedKey="en-US">
                <SelectItem id="en-US">English (US)</SelectItem>
                <SelectItem id="en-GB">English (UK)</SelectItem>
                <SelectItem id="de">Deutsch</SelectItem>
                <SelectItem id="fr">Français</SelectItem>
                <SelectItem id="ja">日本語</SelectItem>
              </Select>
              <Select label="Time zone" defaultSelectedKey="pt">
                <SelectItem id="pt">Pacific Time (UTC−08:00)</SelectItem>
                <SelectItem id="et">Eastern Time (UTC−05:00)</SelectItem>
                <SelectItem id="gmt">London (UTC+00:00)</SelectItem>
                <SelectItem id="cet">Berlin (UTC+01:00)</SelectItem>
              </Select>
              <Select label="Week starts on" defaultSelectedKey="mon">
                <SelectItem id="mon">Monday</SelectItem>
                <SelectItem id="sun">Sunday</SelectItem>
              </Select>
              <Select label="Currency" defaultSelectedKey="usd">
                <SelectItem id="usd">USD $</SelectItem>
                <SelectItem id="eur">EUR €</SelectItem>
                <SelectItem id="gbp">GBP £</SelectItem>
              </Select>
            </FormGrid>
          </FormSection>
          <FormActions>
            {saved ? <span role="status" className="mr-auto flex items-center gap-1.5 text-sm text-success"><Check className="size-4" /> Saved</span> : null}
            <Button variant="outline" type="reset" onPress={() => { setName(WORKSPACE); setSlug("halcyon") }}>Cancel</Button>
            <Button type="submit" isDisabled={check !== "ok" || !name.trim()}>Save changes</Button>
          </FormActions>
        </Form>

        <section aria-labelledby="danger" className="rounded-2xl border border-destructive/30">
          <h2 id="danger" className="flex items-center gap-2 border-b border-destructive/20 bg-destructive/[0.04] px-5 py-3 text-sm font-semibold text-destructive"><TriangleAlert className="size-4" /> Danger zone</h2>
          <div className="divide-y divide-destructive/15">
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Transfer ownership</p>
                <p className="text-sm text-muted-foreground">Give another admin full control, including billing. Current owner: {owner}.</p>
              </div>
              <Dialog>
                <Button variant="outline" size="sm">Transfer</Button>
                <DialogContent role="alertdialog" size="sm">
                  {({ close }) => (
                    <>
                      <DialogHeader>
                        <DialogTitle>Transfer ownership?</DialogTitle>
                        <DialogDescription>The new owner gets full control, including billing. You'll stay on as an admin.</DialogDescription>
                      </DialogHeader>
                      <Select label="New owner" selectedKey={nextOwner} onSelectionChange={(k) => setNextOwner(String(k))}>
                        {["Marcus Bell", "Elena Duarte", "Priya Raman"].filter((n) => n !== owner).map((n) => <SelectItem key={n} id={n}>{n}</SelectItem>)}
                      </Select>
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button variant="destructive" isDisabled={nextOwner === owner} onPress={() => { setOwner(nextOwner); close(); toast.success(\`\${nextOwner} now owns \${name || WORKSPACE}\`, { description: "We emailed them and the other admins." }) }}>Transfer ownership</Button>
                      </DialogFooter>
                    </>
                  )}
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Archive workspace</p>
                <p className="text-sm text-muted-foreground">{archived ? "Archived: members can read but not edit." : "Make it read-only. You can unarchive at any time."}</p>
              </div>
              {archived ? (
                <Button variant="outline" size="sm" onPress={() => { setArchived(false); toast.success(\`\${name || WORKSPACE} unarchived\`) }}><Globe /> Unarchive</Button>
              ) : (
                <AlertDialogTrigger>
                  <Button variant="outline" size="sm"><Globe /> Archive</Button>
                  <AlertDialog
                    variant="default"
                    title={\`Archive \${name || WORKSPACE}?\`}
                    description="Everyone keeps read access, but nobody can edit docs, comment or run automations until it's unarchived."
                    confirmLabel="Archive workspace"
                    onConfirm={() => { setArchived(true); toast(\`\${name || WORKSPACE} archived\`, { description: "It's now read-only.", action: { label: "Undo", onAction: () => setArchived(false) } }) }}
                  />
                </AlertDialogTrigger>
              )}
            </div>
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Delete workspace</p>
                <p className="text-sm text-muted-foreground">Permanently delete {WORKSPACE}, its 1,284 docs and 42 members' access.</p>
              </div>
              <Dialog onOpenChange={(o) => !o && setConfirm("")}>
                <Button variant="destructive" size="sm" isDisabled={deleted}>Delete workspace</Button>
                <DialogContent role="alertdialog">
                  {({ close }) => (
                    <>
                      <DialogHeader>
                        <DialogTitle>Delete {WORKSPACE}?</DialogTitle>
                        <DialogDescription>This removes every doc, file and integration for all members after a 14-day grace period. Exports you've downloaded are not affected.</DialogDescription>
                      </DialogHeader>
                      <TextField
                        label={<>Type <span className="font-mono font-semibold">{WORKSPACE}</span> to confirm</>}
                        value={confirm}
                        onChange={setConfirm}
                        autoFocus
                        autoComplete="off"
                      />
                      <DialogFooter>
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button variant="destructive" isDisabled={confirm !== WORKSPACE} onPress={() => { setDeleted(true); close() }}>Delete forever</Button>
                      </DialogFooter>
                    </>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </section>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};