// SPDX-License-Identifier: AGPL-3.0-or-later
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
    <Select label="Status" placeholder="Choose a status" defaultSelectedKey="active" className="w-64">
      <SelectItem id="lead">Lead</SelectItem>
      <SelectItem id="active">Active customer</SelectItem>
      <SelectItem id="churned">Churned</SelectItem>
      <SelectItem id="partner">Partner</SelectItem>
    </Select>
  )
}
