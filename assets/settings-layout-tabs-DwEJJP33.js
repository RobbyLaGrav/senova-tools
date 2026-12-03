var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowLeft, Bell, CreditCard, KeyRound, Palette, Plug, ShieldCheck, User, Users } from "@/components/ui/icons"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Select, SelectItem, SelectSection, SelectHeader } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { UsageMeter } from "@/components/ui/usage-meter"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: sectioned layout with vertical tabs",
  description: "A complete settings area: grouped vertical tab navigation (Account / Workspace) beside the active panel, switching between profile, notifications, appearance, security, members, billing and API sections; a select replaces the nav on phones.",
  category: "Settings",
  tags: ["settings", "layout", "vertical tabs", "navigation", "preferences", "account"],
  agent: "Use as the /settings shell. Each Tab id maps to a TabPanel: replace panel contents with your real section components (or route each tab via href). On phones the nav collapses to a Select bound to the same key.",
  height: 820,
} satisfies Meta

const SECTIONS = [
  { group: "Account", items: [{ id: "profile", label: "Profile", icon: <User /> }, { id: "notifications", label: "Notifications", icon: <Bell /> }, { id: "appearance", label: "Appearance", icon: <Palette /> }, { id: "security", label: "Security", icon: <ShieldCheck /> }] },
  { group: "Workspace", items: [{ id: "members", label: "Members", icon: <Users /> }, { id: "billing", label: "Billing", icon: <CreditCard /> }, { id: "integrations", label: "Integrations", icon: <Plug /> }, { id: "api", label: "API keys", icon: <KeyRound /> }] },
]
const ALL = SECTIONS.flatMap((s) => s.items)

function Panel({ title, description, children, footer }: { title: string; description: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="border-b pb-5">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-6 py-6">{children}</div>
      {footer ? <div className="flex justify-end gap-2 border-t pt-5">{footer}</div> : null}
    </div>
  )
}

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export default function SettingsLayoutTabs() {
  const [tab, setTab] = React.useState<string>("profile")
  const INITIAL = { first: "Grace", last: "Moyo", email: "grace@mosaichealth.org", role: "Clinical operations lead" }
  const [saved, setSaved] = React.useState(INITIAL)
  const [profile, setProfile] = React.useState(INITIAL)
  const [photo, setPhoto] = React.useState<string | undefined>(undefined)
  const [photoDraft, setPhotoDraft] = React.useState<string | undefined>(undefined)
  const dirty = JSON.stringify(profile) !== JSON.stringify(saved)
  const field = (k: keyof typeof INITIAL) => ({ value: profile[k], onChange: (v: string) => setProfile((p) => ({ ...p, [k]: v })) })

  return (
    <div className="min-h-svh bg-background">
      <div className="border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-8">
          <Button variant="ghost" size="icon-sm" aria-label="Back to app" onPress={() => toast.info("Back to Mosaic Health", { description: dirty ? "Unsaved profile changes were kept as a draft." : "Your settings are saved." })}><ArrowLeft /></Button>
          <h1 className="text-lg font-semibold tracking-tight">Settings</h1>
          <Badge variant="outline" size="sm" className="ml-auto">Mosaic Health · Business</Badge>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <Select aria-label="Settings section" selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="mb-6 md:hidden">
          {SECTIONS.map((s) => (
            <SelectSection key={s.group} id={s.group}>
              <SelectHeader>{s.group}</SelectHeader>
              {s.items.map((i) => <SelectItem key={i.id} id={i.id}>{i.label}</SelectItem>)}
            </SelectSection>
          ))}
        </Select>
        <Tabs variant="vertical" selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="gap-10">
          <div className="hidden shrink-0 md:block">
            <TabList aria-label="Settings sections" className="w-52">
              {SECTIONS.map((s, gi) => (
                <React.Fragment key={s.group}>
                  {s.items.map((i, ii) => (
                    <Tab key={i.id} id={i.id} icon={i.icon} className={gi > 0 && ii === 0 ? "mt-6" : undefined}>{i.label}</Tab>
                  ))}
                </React.Fragment>
              ))}
            </TabList>
          </div>

          <TabPanel id="profile">
            <Panel title="Profile" description="How you appear to teammates." footer={<><Button variant="outline" onPress={() => { setProfile(saved); toast(dirty ? "Changes discarded" : "Nothing to discard") }}>Cancel</Button><Button onPress={() => { setSaved(profile); toast.success("Profile saved", { description: \`\${profile.first} \${profile.last} · \${profile.role}\` }) }}>Save</Button></>}>
              <div className="flex items-center gap-4">
                <Avatar name={\`\${saved.first} \${saved.last}\`} src={photo} size="xl" />
                <div className="flex gap-2">
                  <Dialog onOpenChange={(o) => o && setPhotoDraft(undefined)}>
                    <Button variant="outline" size="sm">Change photo</Button>
                    <DialogContent size="sm">
                      {({ close }) => (
                        <>
                          <DialogHeader>
                            <DialogTitle>Change photo</DialogTitle>
                            <DialogDescription>Click or drop an image. Teammates see it next to your name.</DialogDescription>
                          </DialogHeader>
                          <AvatarUpload name={\`\${saved.first} \${saved.last}\`} size="lg" showActions={false} onChange={(f) => setPhotoDraft(f ? URL.createObjectURL(f) : undefined)} />
                          <DialogFooter>
                            <Button variant="outline" onPress={close}>Cancel</Button>
                            <Button isDisabled={!photoDraft} onPress={() => { setPhoto(photoDraft); close(); toast.success("Photo updated") }}>Save photo</Button>
                          </DialogFooter>
                        </>
                      )}
                    </DialogContent>
                  </Dialog>
                  <ConfirmPopover
                    title="Remove your photo?"
                    description="Teammates will see your initials instead."
                    confirmLabel="Remove"
                    onConfirm={() => { setPhoto(undefined); toast("Photo removed") }}
                  >
                    <Button variant="ghost" size="sm">Remove</Button>
                  </ConfirmPopover>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="First name" {...field("first")} />
                <TextField label="Last name" {...field("last")} />
                <TextField label="Email" type="email" {...field("email")} className="sm:col-span-2" description="Used for sign-in and notifications." />
                <TextField label="Role" {...field("role")} className="sm:col-span-2" />
              </div>
            </Panel>
          </TabPanel>
          <TabPanel id="notifications">
            <Panel title="Notifications" description="Pick what's worth an interruption.">
              <Row title="Mentions and replies" hint="Email and push when someone needs you."><Switch aria-label="Mentions and replies" defaultSelected /></Row>
              <Row title="Weekly digest" hint="A Monday summary of activity in your spaces."><Switch aria-label="Weekly digest" defaultSelected /></Row>
              <Row title="Product updates" hint="New features, at most twice a month."><Switch aria-label="Product updates" /></Row>
              <Row title="Desktop sounds" hint="Play a sound for new messages."><Switch aria-label="Desktop sounds" /></Row>
            </Panel>
          </TabPanel>
          <TabPanel id="appearance">
            <Panel title="Appearance" description="Theme and layout preferences for this device.">
              <Row title="Theme" hint="Follow your OS or pick one."><SegmentedControl aria-label="Theme" defaultValue="system" size="sm"><SegmentedControlItem value="light">Light</SegmentedControlItem><SegmentedControlItem value="dark">Dark</SegmentedControlItem><SegmentedControlItem value="system">System</SegmentedControlItem></SegmentedControl></Row>
              <Row title="Compact sidebar" hint="Show icons only until you hover."><Switch aria-label="Compact sidebar" /></Row>
              <Row title="Start week on Monday" hint="Affects calendars and reports."><Switch aria-label="Start week on Monday" defaultSelected /></Row>
            </Panel>
          </TabPanel>
          <TabPanel id="security">
            <Panel title="Security" description="Protect your account.">
              <Row title="Two-factor authentication" hint="Authenticator app · enabled Mar 2026"><Badge variant="success" dot>On</Badge></Row>
              <Row title="Passkeys" hint="Sign in with Touch ID or a security key."><Button variant="outline" size="sm" onPress={() => toast.success("Passkey added", { description: "You can now sign in with Touch ID on this Mac." })}>Add passkey</Button></Row>
              <Row title="Password" hint="Last changed 4 months ago."><Button variant="outline" size="sm" onPress={() => toast.success("Password reset email sent", { description: \`Check \${saved.email} for a link.\` })}>Change</Button></Row>
              <Row title="Active sessions" hint="3 devices, last active 2 minutes ago."><Button variant="outline" size="sm" onPress={() => toast.info("3 active sessions", { description: "This Mac · iPhone 16 · Chrome on Windows" })}>Review</Button></Row>
            </Panel>
          </TabPanel>
          <TabPanel id="members">
            <Panel title="Members" description="42 people have access to Mosaic Health." footer={<Button onPress={() => toast.success("Invite link copied", { description: "New people join Mosaic Health as Members." })}>Invite people</Button>}>
              <ul className="divide-y rounded-xl border">
                {[["Grace Moyo", "Owner"], ["Ben Adler", "Admin"], ["Lucia Ortiz", "Member"], ["Kenji Watanabe", "Member"]].map(([n, r]) => (
                  <li key={n} className="flex items-center gap-3 px-4 py-3 text-sm"><Avatar name={n} size="sm" /><span className="flex-1 font-medium">{n}</span><span className="text-muted-foreground">{r}</span></li>
                ))}
              </ul>
            </Panel>
          </TabPanel>
          <TabPanel id="billing">
            <Panel title="Billing" description="Business plan · renews January 4, 2027.">
              <UsageMeter bare items={[{ label: "Seats", used: 42, limit: 50 }, { label: "Storage", used: 318, limit: 500, unit: "GB" }, { label: "Automations", used: 9200, limit: 10000 }]} />
              <Row title="Payment method" hint="Visa ending in 4242"><Button variant="outline" size="sm" onPress={() => toast.success("Payment method updated", { description: "Invoices will be charged to the new card." })}>Update</Button></Row>
            </Panel>
          </TabPanel>
          <TabPanel id="integrations">
            <Panel title="Integrations" description="3 apps connected.">
              <Row title="Slack" hint="Posting to #clinical-ops"><Switch aria-label="Slack" defaultSelected /></Row>
              <Row title="Google Calendar" hint="Two-way sync for 12 members"><Switch aria-label="Google Calendar" defaultSelected /></Row>
              <Row title="Salesforce" hint="Sync accounts and opportunities"><Switch aria-label="Salesforce" /></Row>
            </Panel>
          </TabPanel>
          <TabPanel id="api">
            <Panel title="API keys" description="Programmatic access to your workspace." footer={<Button onPress={() => toast.success("API key created", { description: "sk_live_4b1e… copied to your clipboard. It won’t be shown again." })}>Create key</Button>}>
              <div className="rounded-xl border bg-muted/40 p-4 font-mono text-xs">sk_live_9c2f•••••••••••• <span className="ml-2 font-sans text-muted-foreground">Created Sep 2, last used today</span></div>
            </Panel>
          </TabPanel>
        </Tabs>
        <p className="sr-only" aria-live="polite">{ALL.find((a) => a.id === tab)?.label} settings</p>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};