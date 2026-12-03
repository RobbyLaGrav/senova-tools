var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Inbox, Plus, SearchX, Upload, Users } from "@/components/ui/icons"
import { EmptyState } from "@/components/ui/empty-state"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Empty State",
  description: "Friendly placeholder for empty lists, no-results and first-run screens, with layered icon, copy and next-step actions.",
  category: "Feedback",
  tags: ["empty", "zero state", "no results", "blank slate", "onboarding", "placeholder"],
  agent: "Use whenever a list, table or page has nothing to show. Always give a next step in \`actions\`. \`variant\` default/dashed/card/subtle, \`size\` sm/md/lg, \`icon\` a lucide icon. DataGrid uses it automatically for no rows and no search results.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[860px] max-w-full grid-cols-1 gap-5 @xl:grid-cols-2">
      <EmptyState
        variant="dashed"
        icon={<Users />}
        title="No contacts yet"
        description="Import a CSV or connect your inbox and we'll pull in everyone you've emailed."
        actions={
          <>
            <Button size="sm" onPress={() => toast.promise(new Promise((r) => setTimeout(r, 1400)), { loading: "Importing contacts.csv…", success: "248 contacts imported", error: "Import failed" })}><Upload /> Import CSV</Button>
            <Button size="sm" variant="outline" onPress={() => toast.success("Gmail connected", { description: "We're pulling in contacts from the last 12 months." })}>Connect Gmail</Button>
          </>
        }
      />
      <div className="flex flex-col gap-5">
        <EmptyState
          variant="card"
          size="sm"
          icon={<SearchX />}
          title="No deals match “renewal Q1”"
          description="Try fewer words or clear the stage filter."
          actions={<Button size="xs" variant="outline" onPress={() => toast("Filters cleared", { description: "Showing all 37 deals." })}>Clear filters</Button>}
        />
        <EmptyState
          variant="subtle"
          size="sm"
          icon={<Inbox />}
          title="You're all caught up"
          description="New mentions and assignments will appear here."
          actions={<Button size="xs" variant="ghost" onPress={() => toast.success("Task created", { description: "“Untitled task” is assigned to you, due Friday." })}><Plus /> Create task</Button>}
        />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};