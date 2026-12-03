var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox-group"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Checkbox Group",
  description: "A labelled set of checkboxes with one shared value, vertical or horizontal, with group validation.",
  category: "Inputs",
  tags: ["checkbox", "group", "multi select", "options", "permissions"],
  agent: "Use for picking several options from a short list (under ~8). Children are Checkbox with value. Props: label, description, value/onChange, orientation, isRequired + errorMessage. For visual option tiles use CheckboxCards; for long lists use a multi-select ListBox.",
} satisfies Meta

const LABELS: Record<string, string> = { read: "view", comment: "comment", edit: "edit", invite: "invite" }

export default function Example() {
  const [perms, setPerms] = useState(["read", "comment"])
  return (
    <div className="grid w-full max-w-2xl gap-10 @xs:grid-cols-2">
      <div className="flex flex-col gap-4">
        <CheckboxGroup label="Workspace permissions" description="What guests can do in Northwind." value={perms} onChange={setPerms}>
          <Checkbox value="read" description="Browse docs, boards and files.">View content</Checkbox>
          <Checkbox value="comment" description="Leave comments and reactions.">Comment</Checkbox>
          <Checkbox value="edit" description="Change content they can see.">Edit</Checkbox>
          <Checkbox value="invite" isDisabled description="Only available on the Business plan.">Invite others</Checkbox>
        </CheckboxGroup>
        <p className="text-xs text-muted-foreground">Guests can: <span className="font-medium text-foreground">{perms.map((p) => LABELS[p]).join(", ") || "nothing yet"}</span></p>
      </div>
      <div className="flex flex-col gap-8">
        <CheckboxGroup label="Working days" orientation="horizontal" defaultValue={["mon", "tue", "wed", "thu", "fri"]}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <Checkbox key={d} value={d.toLowerCase()}>{d}</Checkbox>
          ))}
        </CheckboxGroup>
        <CheckboxGroup label="Dietary needs" isRequired isInvalid errorMessage="Pick at least one option, or “None”.">
          <Checkbox value="vegetarian">Vegetarian</Checkbox>
          <Checkbox value="gluten">Gluten free</Checkbox>
          <Checkbox value="none">None</Checkbox>
        </CheckboxGroup>
      </div>
    </div>
  )
}
`;export{e as default};