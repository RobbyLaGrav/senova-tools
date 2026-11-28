// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CalendarDays, Download, Globe, MoreHorizontal, Pencil, Users } from "@/components/ui/icons"
import { PageHeader, PageHeaderMeta } from "@/components/ui/page-header"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Tab, TabList, Tabs } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Page Header",
  description: "The top of an app page: breadcrumbs, title, description, status badges, metadata, actions and a flush tabs row.",
  category: "Layout",
  tags: ["page header", "title", "heading", "header", "toolbar", "page title"],
  agent: "Put first in an app page (inside AppShell). Props: title, description, breadcrumbs (<Breadcrumbs>), actions (one primary Button), media (Avatar/logo), meta (Badge, PageHeaderMeta), tabs (<Tabs><TabList/></Tabs>, drawn flush with the bottom). For marketing section titles use SectionHeader.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-10">
      <div className="rounded-xl border bg-background p-6 pb-0">
        <PageHeader
          breadcrumbs={<Breadcrumbs items={[{ label: "Customers", href: "#customers" }, { label: "Enterprise", href: "#enterprise" }, { label: "Northwind Traders" }]} />}
          media={<Avatar name="Northwind Traders" shape="square" size="lg" />}
          title="Northwind Traders"
          meta={<Badge variant="success" dot>Active</Badge>}
          description="Wholesale distributor · Customer since March 2023 · Renewal in 47 days"
          actions={
            <>
              <Button variant="outline" size="sm"><Pencil /> Edit</Button>
              <Button size="sm">Log activity</Button>
              <Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal /></Button>
            </>
          }
          tabs={
            <Tabs defaultSelectedKey="overview">
              <TabList aria-label="Account sections">
                <Tab id="overview">Overview</Tab>
                <Tab id="deals" count={4}>Deals</Tab>
                <Tab id="contacts" count={12}>Contacts</Tab>
                <Tab id="activity">Activity</Tab>
                <Tab id="files">Files</Tab>
              </TabList>
            </Tabs>
          }
        />
      </div>
      <div className="rounded-xl border bg-background p-6">
        <PageHeader
          title="Q4 Revenue Report"
          meta={
            <>
              <PageHeaderMeta icon={<CalendarDays />}>Oct 1 – Dec 31</PageHeaderMeta>
              <PageHeaderMeta icon={<Users />}>Shared with 8</PageHeaderMeta>
              <PageHeaderMeta icon={<Globe />}>Public link</PageHeaderMeta>
            </>
          }
          description="Bookings, net revenue retention and pipeline coverage across all regions."
          actions={<Button variant="outline" size="sm"><Download /> Export PDF</Button>}
          bordered={false}
        />
      </div>
    </div>
  )
}
