var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Boxes, Globe, LayoutDashboard, Megaphone, Rocket, Search, ShieldCheck, Smartphone } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { ComboBox, ComboBoxHeader, ComboBoxItem, ComboBoxSection } from "@/components/ui/combobox"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Combo Box",
  description: "Searchable select that filters as you type, with rich items (icon, description, detail), sections and a friendly empty state.",
  category: "Pickers",
  tags: ["autocomplete", "searchable select", "typeahead", "filter", "picker"],
  agent: "Use instead of Select when there are more than ~15 options or people know what they are looking for. Children are ComboBoxItem (icon, description, detail) inside optional ComboBoxSection. Props: selectedKey/onSelectionChange, allowsCustomValue, emptyState, icon. Many values at once: MultiSelect.",
} satisfies Meta

const projects = [
  { id: "web", name: "Marketing site", description: "Next.js · 14 open issues", icon: <Globe />, team: "Growth" },
  { id: "dash", name: "Analytics dashboard", description: "React · 32 open issues", icon: <LayoutDashboard />, team: "Product" },
  { id: "ios", name: "Mobile app", description: "React Native · 8 open issues", icon: <Smartphone />, team: "Product" },
  { id: "launch", name: "Spring launch", description: "Campaign · due Mar 14", icon: <Rocket />, team: "Growth" },
  { id: "ads", name: "Paid acquisition", description: "Campaign · ongoing", icon: <Megaphone />, team: "Growth" },
  { id: "infra", name: "Platform", description: "Go · 21 open issues", icon: <Boxes />, team: "Engineering" },
  { id: "sec", name: "SOC 2 audit", description: "Compliance · in review", icon: <ShieldCheck />, team: "Engineering" },
]

const people = [
  { id: "maya", name: "Maya Chen", role: "Design lead" },
  { id: "omar", name: "Omar Haddad", role: "Staff engineer" },
  { id: "lena", name: "Lena Fischer", role: "Product manager" },
  { id: "tom", name: "Tomás Rivera", role: "Engineer" },
  { id: "aiko", name: "Aiko Tanaka", role: "Data scientist" },
]

export default function Example() {
  const teams = ["Product", "Growth", "Engineering"]
  return (
    <div className="grid w-full max-w-2xl gap-6 @md:grid-cols-2">
      <ComboBox label="Project" placeholder="Search projects…" icon={<Search />} defaultSelectedKey="dash" description="Grouped by team.">
        {teams.map((team) => (
          <ComboBoxSection key={team} id={team}>
            <ComboBoxHeader>{team}</ComboBoxHeader>
            {projects.filter((p) => p.team === team).map((p) => (
              <ComboBoxItem key={p.id} id={p.id} textValue={p.name} icon={p.icon} description={p.description}>
                {p.name}
              </ComboBoxItem>
            ))}
          </ComboBoxSection>
        ))}
      </ComboBox>
      <ComboBox
        label="Assignee"
        placeholder="Type a name"
        items={people}
        emptyState={(q) => (
          <>
            <span>Nobody called “{q}” on this team.</span>
            <span className="text-xs">Invite them from Settings → Members.</span>
          </>
        )}
      >
        {(p) => (
          <ComboBoxItem id={p.id} textValue={p.name} icon={<Avatar name={p.name} size="xs" />} detail={p.role}>
            {p.name}
          </ComboBoxItem>
        )}
      </ComboBox>
    </div>
  )
}
`;export{e as default};