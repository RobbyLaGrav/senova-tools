var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { AnchorNav, type AnchorNavItem } from "@/components/ui/anchor-nav"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TextField } from "@/components/ui/text-field"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Toaster, toast } from "@/components/ui/toast"
import { Bell, CreditCard, Plug, Shield, User, Users } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Anchor Nav",
  description: "Sticky section navigation with scroll-spy for a scroll container: a vertical list with a sliding bar or a row of pills, and clicks that scroll only the container.",
  category: "Navigation",
  tags: ["scroll spy", "scrollspy", "anchor", "section nav", "in-page navigation", "sticky", "settings", "jump links"],
  agent:
    "Use on long settings, docs or record pages split into sections inside a scrolling panel. Give each section an id, then \`<AnchorNav items={[{ id, label, icon }]} root={scrollRef} orientation=\\"vertical\\" | \\"horizontal\\" offset={16} />\`; put it in a \`sticky top-0\` wrapper inside the same scroll box. \`offset\` must include anything sticky above the sections (a 48px pill bar needs ~56). It uses IntersectionObserver against \`root\` and never scrolls the window. For a document-style 'On this page' list use Table of Contents; for switching views use Tabs.",
} satisfies Meta

type Layout = "sidebar" | "top"

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={\`\${id}-h\`} className="rounded-xl border bg-card p-5 shadow-xs outline-none">
      <h3 id={\`\${id}-h\`} className="font-semibold tracking-tight">{title}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  )
}

const SESSIONS = [
  { id: "mac", device: "MacBook Pro · Safari", where: "Lisbon, PT", when: "This device" },
  { id: "iphone", device: "iPhone 16 · Senova app", where: "Lisbon, PT", when: "2 hours ago" },
  { id: "win", device: "Windows · Chrome", where: "Porto, PT", when: "Nov 21" },
]

const TEAM = [
  { name: "Ana Ribeiro", email: "ana@fieldnote.io", role: "Owner" },
  { name: "Jonas Weber", email: "jonas@fieldnote.io", role: "Admin" },
  { name: "Mei Tanaka", email: "mei@fieldnote.io", role: "Member" },
]

export default function Example() {
  const uid = React.useId().replace(/:/g, "")
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [layout, setLayout] = React.useState<Layout>("sidebar")
  const [sessions, setSessions] = React.useState(SESSIONS)
  const [apps, setApps] = React.useState({ slack: true, github: false, calendar: true })
  const sid = (s: string) => \`\${uid}-\${s}\`
  const items: AnchorNavItem[] = [
    { id: sid("profile"), label: "Profile", icon: <User /> },
    { id: sid("notifications"), label: "Notifications", icon: <Bell /> },
    { id: sid("security"), label: "Security", icon: <Shield /> },
    { id: sid("billing"), label: "Billing", icon: <CreditCard /> },
    { id: sid("team"), label: "Team", icon: <Users />, hint: TEAM.length },
    { id: sid("integrations"), label: "Integrations", icon: <Plug /> },
  ]

  const pills = (className?: string) => (
    <div className={\`sticky top-0 z-20 -mx-4 mb-4 border-b bg-card/90 px-3 py-2 backdrop-blur-md \${className ?? ""}\`}>
      <AnchorNav items={items} root={scrollRef} orientation="horizontal" offset={64} aria-label="Settings sections" />
    </div>
  )

  return (
    <div className="flex w-[840px] max-w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold tracking-tight">Workspace settings</h2>
          <p className="text-sm text-muted-foreground">Fieldnote · scroll the panel or jump to a section</p>
        </div>
        <SegmentedControl aria-label="Navigation style" size="sm" value={layout} onChange={(v) => setLayout(v as Layout)}>
          <SegmentedControlItem value="sidebar">Sidebar</SegmentedControlItem>
          <SegmentedControlItem value="top">Top bar</SegmentedControlItem>
        </SegmentedControl>
      </div>

      <div ref={scrollRef} className="relative h-[460px] overflow-y-auto overscroll-contain rounded-2xl border bg-muted/40 px-4 pb-4 [scrollbar-width:thin]">
        {pills(layout === "top" ? undefined : "@xl:hidden")}
        <div className={layout === "sidebar" ? "grid gap-6 @xl:grid-cols-[11rem_minmax(0,1fr)] @xl:pt-4" : undefined}>
          {layout === "sidebar" ? (
            <aside className="sticky top-4 hidden self-start @xl:block">
              <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Settings</p>
              <AnchorNav items={items} root={scrollRef} orientation="vertical" offset={16} aria-label="Settings sections" />
            </aside>
          ) : null}

          <div className="flex min-w-0 flex-col gap-4">
            <Section id={sid("profile")} title="Profile" description="How you appear to people in this workspace.">
              <div className="grid gap-4 @md:grid-cols-2">
                <TextField label="Full name" defaultValue="Ana Ribeiro" />
                <TextField label="Email" defaultValue="ana@fieldnote.io" type="email" />
              </div>
              <TextField label="Job title" defaultValue="Head of Research" />
            </Section>

            <Section id={sid("notifications")} title="Notifications" description="Choose what reaches you and where.">
              <Switch defaultSelected description="Replies and mentions in threads you follow.">Mentions</Switch>
              <Switch defaultSelected description="A summary of the week, every Monday at 8:00.">Weekly digest</Switch>
              <Switch description="When someone in your team publishes a new study.">New studies</Switch>
            </Section>

            <Section id={sid("security")} title="Security" description="Protect your account and see where you're signed in.">
              <Switch defaultSelected description="Ask for a code from your authenticator app at sign-in.">Two-step verification</Switch>
              <ul className="divide-y rounded-lg border">
                {sessions.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium">{s.device}</p>
                      <p className="text-xs text-muted-foreground">{s.where} · {s.when}</p>
                    </div>
                    {s.when === "This device" ? (
                      <Badge variant="success" size="sm" dot>Active</Badge>
                    ) : (
                      <ConfirmPopover
                        title="Sign out this device?"
                        description={\`\${s.device} will need to sign in again.\`}
                        confirmLabel="Sign out"
                        onConfirm={() => {
                          setSessions((list) => list.filter((x) => x.id !== s.id))
                          toast.success("Signed out", { description: s.device })
                        }}
                      >
                        <Button size="xs" variant="outline">Sign out</Button>
                      </ConfirmPopover>
                    )}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id={sid("billing")} title="Billing" description="Your plan, seats and next invoice.">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-4">
                <div>
                  <p className="text-sm font-medium">Team plan <Badge variant="soft" size="sm" className="ml-1 align-middle">Annual</Badge></p>
                  <p className="mt-0.5 text-sm text-muted-foreground">8 seats · $1,152 per year · renews Feb 14, 2027</p>
                </div>
                <Button size="sm" variant="outline" onPress={() => toast.info("Plan options are on their way", { description: "We emailed ana@fieldnote.io a link to compare plans." })}>Compare plans</Button>
              </div>
              <p className="text-sm text-muted-foreground">Invoices go to finance@fieldnote.io. Card ending 4242, expires 08/28.</p>
            </Section>

            <Section id={sid("team")} title="Team" description="People who can see and edit studies.">
              <ul className="flex flex-col gap-3">
                {TEAM.map((m) => (
                  <li key={m.email} className="flex items-center gap-3">
                    <Avatar name={m.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{m.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                    </div>
                    <Badge variant={m.role === "Owner" ? "soft" : "secondary"} size="sm">{m.role}</Badge>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id={sid("integrations")} title="Integrations" description="Connect the tools your team already uses.">
              <Switch isSelected={apps.slack} onChange={(v) => setApps((a) => ({ ...a, slack: v }))} description={apps.slack ? "Posting new studies to #research." : "Not connected."}>Slack</Switch>
              <Switch isSelected={apps.github} onChange={(v) => setApps((a) => ({ ...a, github: v }))} description={apps.github ? "Linking issues to findings in fieldnote/app." : "Not connected."}>GitHub</Switch>
              <Switch isSelected={apps.calendar} onChange={(v) => setApps((a) => ({ ...a, calendar: v }))} description={apps.calendar ? "Adding interview slots to your calendar." : "Not connected."}>Google Calendar</Switch>
            </Section>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};