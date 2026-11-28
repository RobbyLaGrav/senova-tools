// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { OrgChart, type OrgNode } from "@/components/ui/org-chart"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Org Chart",
  description: "Tree of people cards joined by connector lines, with collapsible teams, report counts and a highlighted node.",
  category: "Data Display",
  tags: ["org chart", "organization", "hierarchy", "tree", "team", "reporting lines", "people"],
  agent: "Use for team structure and account maps (who reports to whom at a customer). `data` is a nested {id, name, title, department, status, children}; `defaultCollapsedDepth`, `highlightId`, `onNodePress`, `renderNode` for custom cards.",
} satisfies Meta

const ORG: OrgNode = {
  id: "ceo",
  name: "Amara Okafor",
  title: "Chief Executive Officer",
  status: "online",
  children: [
    {
      id: "cro",
      name: "Maya Chen",
      title: "Chief Revenue Officer",
      department: "Revenue",
      status: "online",
      children: [
        { id: "ae", name: "Priya Patel", title: "Head of Sales", department: "EMEA", status: "away" },
        { id: "cs", name: "Elena Rossi", title: "Head of Success", department: "Global" },
      ],
    },
    {
      id: "cto",
      name: "Jonah Lindqvist",
      title: "Chief Technology Officer",
      department: "Engineering",
      status: "busy",
      children: [
        { id: "eng1", name: "Lucas Moreau", title: "Platform Lead", department: "Infra", children: [{ id: "sre", name: "Kenji Nakamura", title: "SRE" }] },
        { id: "eng2", name: "Theo Garcia", title: "Product Eng Lead", department: "Apps", children: [{ id: "fe", name: "Sofia Haddad", title: "Frontend" }, { id: "be", name: "Diego Silva", title: "Backend" }] },
      ],
    },
    { id: "cfo", name: "Noor Bennett", title: "Chief Financial Officer", department: "Finance" },
  ],
}

export default function Example() {
  const [picked, setPicked] = React.useState("cro")
  return (
    <div className="w-[900px] max-w-full rounded-xl border bg-muted/20">
      <OrgChart data={ORG} defaultCollapsedDepth={2} highlightId={picked} onNodePress={(n) => setPicked(n.id)} />
    </div>
  )
}
