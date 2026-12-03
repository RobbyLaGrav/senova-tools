var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Activity, Bell, CreditCard, FileText, KeyRound, LayoutGrid, List, MessageSquare, User, Users } from "@/components/ui/icons"
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tabs",
  description: "Accessible tabs with four variants (underline, pills, segment, vertical), a sliding animated indicator, icons and counts.",
  category: "Navigation",
  tags: ["tabs", "tablist", "segmented control", "switcher", "sections"],
  agent: "Compose <Tabs variant> > <TabList aria-label> > <Tab id icon count> plus <TabPanel id> with matching ids. underline for page sections, pills for filters, segment for 2-4 view modes, vertical for settings pages. Control with selectedKey/onSelectionChange. Use Tab href for route-based tabs.",
} satisfies Meta

const Panel = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-muted-foreground">{children}</p>

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl grid-cols-1 gap-6 @xl:grid-cols-2">
      <div className="rounded-xl border bg-card p-5 @xl:col-span-2">
        <Tabs defaultSelectedKey="activity">
          <TabList aria-label="Deal sections">
            <Tab id="activity" icon={<Activity />}>Activity</Tab>
            <Tab id="notes" icon={<FileText />} count={4}>Notes</Tab>
            <Tab id="comments" icon={<MessageSquare />} count={12}>Comments</Tab>
          </TabList>
          <TabPanel id="activity"><Panel>Priya moved Northwind Traders to Negotiation · 2h ago</Panel></TabPanel>
          <TabPanel id="notes"><Panel>4 notes from discovery and pricing calls.</Panel></TabPanel>
          <TabPanel id="comments"><Panel>12 comments across the team this week.</Panel></TabPanel>
        </Tabs>
      </div>

      <div className="rounded-xl border bg-card p-5 @xl:col-span-2">
        <Tabs variant="pills" defaultSelectedKey="open">
          <TabList aria-label="Issue filter">
            <Tab id="all">All</Tab>
            <Tab id="open" count={18}>Open</Tab>
            <Tab id="review" count={5}>In review</Tab>
            <Tab id="closed">Closed</Tab>
          </TabList>
          <TabPanel id="all"><Panel>Showing all 214 issues.</Panel></TabPanel>
          <TabPanel id="open"><Panel>18 open issues, 3 marked urgent.</Panel></TabPanel>
          <TabPanel id="review"><Panel>5 issues waiting on review.</Panel></TabPanel>
          <TabPanel id="closed"><Panel>191 closed issues.</Panel></TabPanel>
        </Tabs>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <Tabs variant="segment" defaultSelectedKey="board">
          <TabList aria-label="View">
            <Tab id="board" icon={<LayoutGrid />}>Board</Tab>
            <Tab id="list" icon={<List />}>List</Tab>
            <Tab id="team" icon={<Users />}>Team</Tab>
          </TabList>
          <TabPanel id="board"><Panel>Cards grouped by status across 4 columns.</Panel></TabPanel>
          <TabPanel id="list"><Panel>A dense, sortable list of every task.</Panel></TabPanel>
          <TabPanel id="team"><Panel>Workload by teammate for this sprint.</Panel></TabPanel>
        </Tabs>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <Tabs variant="vertical" defaultSelectedKey="profile">
          <TabList aria-label="Settings" className="w-36">
            <Tab id="profile" icon={<User />}>Profile</Tab>
            <Tab id="billing" icon={<CreditCard />}>Billing</Tab>
            <Tab id="alerts" icon={<Bell />}>Notifications</Tab>
            <Tab id="security" icon={<KeyRound />} isDisabled>Security</Tab>
          </TabList>
          <TabPanel id="profile"><Panel>Your name, avatar and public handle.</Panel></TabPanel>
          <TabPanel id="billing"><Panel>Pro plan · renews Jan 4 · Visa •• 4242</Panel></TabPanel>
          <TabPanel id="alerts"><Panel>Email digests and push alerts.</Panel></TabPanel>
          <TabPanel id="security"><Panel>Two-factor and sessions.</Panel></TabPanel>
        </Tabs>
      </div>
    </div>
  )
}
`;export{e as default};