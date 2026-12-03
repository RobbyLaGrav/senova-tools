var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Select, SelectItem } from "@/components/ui/select"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Select",
  description: "Choose one option from a collapsible list, with typeahead and full keyboard support.",
  category: "Pickers",
  tags: ["dropdown", "picker", "option", "form"],
  agent: "Use for 4-15 fixed options. Fewer than 4: RadioGroup or SegmentedControl. Searchable or many: ComboBox.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-xl gap-x-6 gap-y-5 @md:grid-cols-2">
      <Select label="Status" defaultSelectedKey="active" description="Shown on the customer’s profile.">
        <SelectItem id="lead">Lead</SelectItem>
        <SelectItem id="active">Active customer</SelectItem>
        <SelectItem id="churned">Churned</SelectItem>
        <SelectItem id="partner">Partner</SelectItem>
      </Select>
      <Select label="Account owner" placeholder="Choose an owner">
        <SelectItem id="maya">Maya Okafor</SelectItem>
        <SelectItem id="diego">Diego Alvarez</SelectItem>
        <SelectItem id="priya">Priya Raman</SelectItem>
        <SelectItem id="sam">Sam Whitaker</SelectItem>
      </Select>
      <Select label="Renewal term" placeholder="Choose a term" isRequired isInvalid errorMessage="Pick a term before you save.">
        <SelectItem id="monthly">Monthly</SelectItem>
        <SelectItem id="annual">Annual</SelectItem>
        <SelectItem id="biennial">Two years</SelectItem>
      </Select>
      <Select label="Data region" defaultSelectedKey="eu" isDisabled description="Set by your workspace admin.">
        <SelectItem id="us">United States</SelectItem>
        <SelectItem id="eu">European Union</SelectItem>
      </Select>
    </div>
  )
}
`;export{e as default};