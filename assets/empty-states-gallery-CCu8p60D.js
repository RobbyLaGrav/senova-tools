var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { useState } from "react"
import { ArrowUpRight, FolderPlus, Mail, Plus, Upload, UserPlus } from "@/components/ui/icons"
import { Spot, type SpotName, type SpotTone } from "@/components/ui/spot"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Empty states: six SaaS screens with spots",
  description: "Six realistic empty states for a SaaS workspace (inbox, search, projects, billing, team, integrations), each with a Senova Spot, a clear next step and the surrounding panel chrome.",
  category: "Content",
  tags: ["empty state", "zero state", "illustration", "spot", "onboarding", "no results", "blank slate"],
  agent: "Reference for empty states across an app. Lift any single Panel into the matching page; swap the SPOTS copy, spot \`name\`/\`tone\` and wire the buttons. Keep one primary action per state and pick tone by context (muted for search misses, info for billing).",
  height: 1180,
} satisfies Meta

const INBOX_TABS = [
  { id: "all", label: "All", title: "Inbox zero, nicely done", body: "New replies, mentions and assignments from Fieldnote will land here." },
  { id: "unread", label: "Unread", title: "Nothing unread", body: "You've read every conversation. We'll nudge you when something new arrives." },
  { id: "mentions", label: "Mentions", title: "No one has mentioned you yet", body: "When a teammate writes @you in a doc or comment, it shows up here." },
] as const

const INTEGRATIONS = ["Slack", "GitHub", "Linear", "Figma", "Notion"]

function Panel({ title, meta: aside, toolbar, spot, tone = "primary", heading, body, children, className }: {
  title: string
  meta?: React.ReactNode
  toolbar?: React.ReactNode
  spot: SpotName
  tone?: SpotTone
  heading: string
  body: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-xs", className)}>
      <header className="flex min-h-12 items-center justify-between gap-3 border-b px-4 py-2.5">
        <h3 className="truncate text-sm font-semibold tracking-tight">{title}</h3>
        {aside}
      </header>
      {toolbar ? <div className="border-b bg-muted/30 px-4 py-2.5">{toolbar}</div> : null}
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">
        <Spot name={spot} tone={tone} size={128} />
        <div className="flex max-w-xs flex-col gap-1.5">
          <h4 className="text-base font-semibold tracking-tight">{heading}</h4>
          <p className="text-pretty text-sm text-muted-foreground">{body}</p>
        </div>
        {children}
      </div>
    </section>
  )
}

export default function EmptyStatesGallery() {
  const [tab, setTab] = useState<string>("all")
  const [query, setQuery] = useState("renewal q1 acme")
  const newProject = () => toast.success("Project created", { description: "“Untitled project” is ready. Add a brief to get started." })
  const inbox = INBOX_TABS.find((t) => t.id === tab) ?? INBOX_TABS[0]

  return (
    <div className="bg-background px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-2">
          <Badge variant="soft" className="w-fit">Fieldnote workspace</Badge>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Every blank screen points somewhere</h2>
          <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
            Empty states for a brand-new workspace. Each one says what belongs here and offers the single next step.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Panel
            title="Inbox"
            meta={<Badge variant="outline" size="sm">0 open</Badge>}
            toolbar={
              <SegmentedControl aria-label="Inbox filter" size="sm" value={tab} onChange={setTab}>
                {INBOX_TABS.map((t) => (
                  <SegmentedControlItem key={t.id} value={t.id}>{t.label}</SegmentedControlItem>
                ))}
              </SegmentedControl>
            }
            spot={tab === "mentions" ? "no-messages" : "empty-inbox"}
            heading={inbox.title}
            body={inbox.body}
          >
            <Button size="sm" variant="outline" onPress={() => toast("New message", { description: "The composer opens with your signature filled in." })}><Mail /> Compose message</Button>
          </Panel>

          <Panel
            title="Search"
            toolbar={<SearchField aria-label="Search deals" size="sm" value={query} onChange={setQuery} placeholder="Search deals, people, docs" />}
            spot="no-results"
            tone="muted"
            heading={query ? \`No matches for “\${query}”\` : "Search your workspace"}
            body={query ? "Check the spelling, try fewer words, or search across archived deals too." : "Find deals, people and docs by name, owner or tag."}
          >
            <div className="flex flex-wrap justify-center gap-2">
              {query ? <Button size="sm" variant="outline" onPress={() => setQuery("")}>Clear search</Button> : null}
              <Button size="sm" variant="ghost" onPress={() => toast("Searched archived deals too", { description: \`Still no matches for “\${query || "everything"}”.\` })}>Include archived</Button>
            </div>
          </Panel>

          <Panel
            title="Projects"
            meta={<Button size="xs" variant="ghost" onPress={newProject}><Plus /> New</Button>}
            spot="empty-folder"
            heading="Start your first project"
            body="Projects keep briefs, files and tasks together. Start blank or from one of 24 templates."
          >
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onPress={newProject}><FolderPlus /> New project</Button>
              <Button size="sm" variant="outline" onPress={() => toast("Template gallery", { description: "24 templates: client onboarding, sprint, launch plan and more." })}>Browse templates</Button>
            </div>
          </Panel>

          <Panel
            title="Billing"
            meta={<Badge variant="info" size="sm">Free plan</Badge>}
            spot="subscription"
            tone="info"
            heading="No invoices yet"
            body="You're on the Free plan, so there's nothing to pay. Upgrade for unlimited projects and SSO."
          >
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onPress={() => toast("Comparing plans", { description: "Pro is $12 per seat a month with unlimited projects and SSO." })}>Compare plans</Button>
              <Button size="sm" variant="ghost" onPress={() => toast.success("Billing email added", { description: "Invoices will go to billing@fieldnote.app." })}>Add billing email</Button>
            </div>
          </Panel>

          <Panel
            title="Team"
            meta={
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Avatar name="Maya Okafor" size="xs" /> 1 member
              </div>
            }
            spot="onboarding-team"
            heading="It's quiet in here"
            body="Invite teammates to share projects and comment together. Guests are free on every plan."
          >
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onPress={() => { void navigator.clipboard?.writeText("https://fieldnote.app/join/maya-team").catch(() => {}); toast.success("Invite link copied", { description: "Anyone with the link can join as a member." }) }}><UserPlus /> Invite people</Button>
              <Button size="sm" variant="outline" onPress={() => toast("Import teammates from CSV", { description: "Columns: name, email, role. Up to 500 rows." })}><Upload /> Import from CSV</Button>
            </div>
          </Panel>

          <Panel
            title="Integrations"
            meta={<span className="text-xs text-muted-foreground">0 of 40 connected</span>}
            spot="onboarding-integrations"
            heading="Connect the tools you already use"
            body="Sync issues, messages and files so Fieldnote stays up to date on its own."
          >
            <div className="flex flex-wrap justify-center gap-1.5">
              {INTEGRATIONS.map((name) => (
                <span key={name} className="rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground">{name}</span>
              ))}
            </div>
            <Button size="sm" variant="soft" onPress={() => toast("Opening the integrations directory", { description: "40 integrations, from Slack to Salesforce." })}>Browse directory <ArrowUpRight /></Button>
          </Panel>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};