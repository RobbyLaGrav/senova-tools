var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { DescriptionList, DescriptionItem } from "@/components/ui/description-list"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Description List",
  description: "Key/value pairs in horizontal, vertical or grid layouts, with copy-to-clipboard values and monospace ids.",
  category: "Data Display",
  tags: ["description list", "key value", "details", "properties", "dl", "metadata", "copy"],
  agent: "Use for record details (customer profile, invoice, API key). \`layout\` horizontal (detail pane), vertical (sidebar) or grid (summary tiles, \`columns\`). DescriptionItem \`term\`, children, \`copyable\`, \`mono\`. \`bordered\` adds a card.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[860px] max-w-full grid-cols-1 gap-6 @2xl:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col gap-5">
        <DescriptionList layout="grid" columns={3}>
          <DescriptionItem term="Lifetime value">$84,210</DescriptionItem>
          <DescriptionItem term="Open deals">3</DescriptionItem>
          <DescriptionItem term="Health score">
            <span className="text-success">92 · Healthy</span>
          </DescriptionItem>
        </DescriptionList>
        <DescriptionList bordered>
          <DescriptionItem term="Customer ID" mono copyable>cus_8f2kQ19xLm</DescriptionItem>
          <DescriptionItem term="Billing email" copyable>billing@northwind.com</DescriptionItem>
          <DescriptionItem term="Plan"><Badge variant="soft">Scale · annual</Badge></DescriptionItem>
          <DescriptionItem term="Account owner">
            <span className="flex items-center gap-2"><Avatar name="Maya Chen" size="xs" /> Maya Chen</span>
          </DescriptionItem>
          <DescriptionItem term="Renews">Mar 14, 2027</DescriptionItem>
        </DescriptionList>
      </div>
      <DescriptionList layout="vertical" bordered>
        <DescriptionItem term="Company">Northwind Traders</DescriptionItem>
        <DescriptionItem term="Industry">Logistics · 1,200 employees</DescriptionItem>
        <DescriptionItem term="HQ">Rotterdam, Netherlands</DescriptionItem>
        <DescriptionItem term="API key" mono copyable copyValue="sk_live_51Nw8x4f2kQ19xLmA7">sk_live_••••••••Lm A7</DescriptionItem>
        <DescriptionItem term="Created">Jan 9, 2024 by Jonah Okafor</DescriptionItem>
      </DescriptionList>
    </div>
  )
}
`;export{e as default};