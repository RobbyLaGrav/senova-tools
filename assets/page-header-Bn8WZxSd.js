var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CalendarDays, Download, Globe, MoreHorizontal, Pencil, Users } from "@/components/ui/icons"
import { PageHeader, PageHeaderMeta } from "@/components/ui/page-header"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Tab, TabList, Tabs } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import * as React from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Menu, MenuItem, MenuPopover, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Page Header",
  description: "The top of an app page: breadcrumbs, title, description, status badges, metadata, actions and a flush tabs row.",
  category: "Layout",
  tags: ["page header", "title", "heading", "header", "toolbar", "page title"],
  agent: "Put first in an app page (inside AppShell). Props: title, description, breadcrumbs (<Breadcrumbs>), actions (one primary Button), media (Avatar/logo), meta (Badge, PageHeaderMeta), tabs (<Tabs><TabList/></Tabs>, drawn flush with the bottom). For marketing section titles use SectionHeader.",
} satisfies Meta

export default function Example() {
  const [name, setName] = React.useState("Northwind Traders")
  const [draft, setDraft] = React.useState(name)
  const [archived, setArchived] = React.useState(false)
  const [archiving, setArchiving] = React.useState(false)
  return (
    <div className="flex w-full max-w-4xl flex-col gap-10">
      <div className="rounded-xl border bg-background p-6 pb-0">
        <PageHeader
          breadcrumbs={<Breadcrumbs items={[{ label: "Customers", href: "#customers" }, { label: "Enterprise", href: "#enterprise" }, { label: name }]} />}
          media={<Avatar name={name} shape="square" size="lg" />}
          title={name}
          meta={archived ? <Badge variant="secondary" dot>Archived</Badge> : <Badge variant="success" dot>Active</Badge>}
          description="Wholesale distributor · Customer since March 2023 · Renewal in 47 days"
          actions={
            <>
              <Dialog>
                <Button variant="outline" size="sm" onPress={() => setDraft(name)}><Pencil /> Edit</Button>
                <DialogContent size="sm">
                  {({ close }) => (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!draft.trim()) return
                        setName(draft.trim())
                        toast.success("Account updated", { description: \`Renamed to “\${draft.trim()}”.\` })
                        close()
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Edit account</DialogTitle>
                        <DialogDescription>Change how this customer appears across Lumen.</DialogDescription>
                      </DialogHeader>
                      <TextField label="Account name" value={draft} onChange={setDraft} autoFocus isRequired className="mt-4" />
                      <DialogFooter className="mt-6">
                        <Button variant="outline" onPress={close}>Cancel</Button>
                        <Button type="submit">Save</Button>
                      </DialogFooter>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
              <Button size="sm" onPress={() => toast.success("Activity logged", { description: \`Call with \${name} added to the timeline.\` })}>Log activity</Button>
              <MenuTrigger>
                <Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal /></Button>
                <MenuPopover placement="bottom end">
                  <Menu
                    aria-label="Account actions"
                    onAction={(k) => {
                      if (k === "copy") { void navigator.clipboard?.writeText("https://lumen.app/customers/northwind").catch(() => {}); toast.success("Link copied") }
                      else if (k === "follow") toast.success(\`Following \${name}\`, { description: "You'll get a digest of changes every Monday." })
                      else if (k === "archive") { if (archived) { setArchived(false); toast.success(\`\${name} restored\`) } else setArchiving(true) }
                    }}
                  >
                    <MenuItem id="copy">Copy link</MenuItem>
                    <MenuItem id="follow">Follow account</MenuItem>
                    <MenuSeparator />
                    <MenuItem id="archive" variant={archived ? "default" : "destructive"}>{archived ? "Restore account" : "Archive account"}</MenuItem>
                  </Menu>
                </MenuPopover>
              </MenuTrigger>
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
          actions={<Button variant="outline" size="sm" onPress={() => toast.promise(new Promise((r) => setTimeout(r, 1200)), { loading: "Exporting Q4 Revenue Report…", success: "q4-revenue-report.pdf downloaded", error: "Export failed" })}><Download /> Export PDF</Button>}
          bordered={false}
        />
      </div>
      <AlertDialog
        isOpen={archiving}
        onOpenChange={setArchiving}
        title={\`Archive \${name}?\`}
        description="The account leaves your active lists and reports. You can restore it from the menu at any time."
        confirmLabel="Archive"
        onConfirm={() => { setArchived(true); toast.success(\`\${name} archived\`) }}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};