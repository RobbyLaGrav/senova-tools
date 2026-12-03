var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { TreeSelect, getCoveringKeys, getTreePath, type TreeSelectNode } from "@/components/ui/tree-select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Building2, MapPin, Users } from "@/components/ui/icons"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tree Select",
  description: "Pick one or many nodes from a hierarchy in a searchable popover tree, with the chosen path in the trigger and indeterminate parents in multiple mode.",
  category: "Inputs",
  tags: ["tree select", "hierarchy", "nested select", "cascader", "departments", "categories", "org units", "checkbox tree"],
  agent:
    "Use when options are nested (account › site › team, category › subcategory) and people need the path for context. \`items\` is a TreeSelectNode tree; \`selectionMode=\\"multiple\\"\` returns leaf ids with checkboxes and partial parents; single mode returns one id and expands branches unless \`allowsBranchSelection\`. Use Select or Combobox for flat lists, MultiSelect for flat multi-pick.",
} satisfies Meta

const crew = (id: string, label: string, people: number): TreeSelectNode => ({ id, label, meta: \`\${people}\`, icon: <Users /> })

const TEAMS: TreeSelectNode[] = [
  {
    id: "northwind",
    label: "Northwind Facilities",
    icon: <Building2 />,
    children: [
      { id: "nw-austin", label: "Austin", icon: <MapPin />, children: [crew("nw-austin-a", "Crew A", 6), crew("nw-austin-b", "Crew B", 4), crew("nw-austin-night", "Night shift", 3)] },
      { id: "nw-dallas", label: "Dallas", icon: <MapPin />, children: [crew("nw-dallas-a", "Crew A", 5), crew("nw-dallas-windows", "Window team", 2)] },
    ],
  },
  {
    id: "halcyon",
    label: "Halcyon Medical",
    icon: <Building2 />,
    children: [
      { id: "hc-main", label: "Main campus", icon: <MapPin />, children: [crew("hc-main-or", "Surgical suites", 8), crew("hc-main-lobby", "Lobby & public areas", 4)] },
      { id: "hc-clinic", label: "São Paulo Ave clinic", icon: <MapPin />, children: [crew("hc-clinic-day", "Day crew", 3)] },
    ],
  },
  {
    id: "orbit",
    label: "Orbit Coworking",
    icon: <Building2 />,
    children: [crew("orbit-floors", "Floors 2–6", 5), crew("orbit-kitchens", "Kitchens", 2), { id: "orbit-roof", label: "Roof terrace (closed)", icon: <Users />, isDisabled: true }],
  },
]

const AREAS: TreeSelectNode[] = [
  {
    id: "tx",
    label: "Texas",
    children: [
      { id: "tx-austin", label: "Austin metro", children: [{ id: "78701", label: "Downtown 78701" }, { id: "78704", label: "South Congress 78704" }, { id: "78758", label: "North Austin 78758" }] },
      { id: "tx-dfw", label: "Dallas–Fort Worth", children: [{ id: "75201", label: "Uptown 75201" }, { id: "76102", label: "Fort Worth 76102" }] },
    ],
  },
  {
    id: "ok",
    label: "Oklahoma",
    children: [{ id: "ok-okc", label: "Oklahoma City", children: [{ id: "73102", label: "Bricktown 73102" }, { id: "73118", label: "Nichols Hills 73118" }] }],
  },
]

export default function Example() {
  const [team, setTeam] = React.useState<Key | null>("nw-austin-b")
  const [areas, setAreas] = React.useState<Key[]>(["78701", "78704", "78758", "75201"])
  const [tried, setTried] = React.useState(false)
  const covering = getCoveringKeys(AREAS, areas)
  const missing = tried && areas.length === 0

  return (
    <div className="w-full max-w-xl rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold tracking-tight">Work order WO-2291</h3>
          <p className="text-xs text-muted-foreground">Post-construction clean · 12,400 sq ft · Thu 8:00 AM</p>
        </div>
        <Badge variant="outline" className="shrink-0">Draft</Badge>
      </div>
      <div className="grid gap-4 @3xl:grid-cols-2">
        <TreeSelect
          label="Assign to team"
          items={TEAMS}
          value={team}
          onChange={setTeam}
          placeholder="Choose a crew"
          searchPlaceholder="Search accounts, sites, crews"
          description="Pick a crew; press a site to open it."
          isRequired
          isInvalid={tried && team == null}
          errorMessage="Assign a crew before scheduling."
        />
        <TreeSelect
          label="Service areas"
          selectionMode="multiple"
          items={AREAS}
          value={areas}
          onChange={setAreas}
          defaultExpandedKeys={["tx"]}
          placeholder="Choose ZIP codes"
          searchPlaceholder="Search regions or ZIPs"
          description="Choosing a metro picks all its ZIPs."
          isInvalid={missing}
          errorMessage="Choose at least one service area."
        />
      </div>
      <div className="mt-4 rounded-xl bg-muted/40 p-3 text-xs">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-medium">Crew</span>
          <span className="text-muted-foreground">{team != null ? getTreePath(TEAMS, team).join(" › ") : "Not assigned"}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-medium">Covers</span>
          <span className="text-muted-foreground">
            {covering.length ? covering.map((k) => getTreePath(AREAS, k).slice(-1)[0]).join(", ") : "No areas"} · {areas.length} ZIP{areas.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button
          size="sm"
          variant="ghost"
          onPress={() => {
            setTeam(null)
            setAreas([])
            setTried(false)
            toast("Assignment cleared")
          }}
        >
          Reset
        </Button>
        <Button
          size="sm"
          onPress={() => {
            setTried(true)
            if (team == null || areas.length === 0) return toast.error("Fix the highlighted fields")
            toast.success("WO-2291 scheduled", { description: \`\${getTreePath(TEAMS, team).slice(-2).join(" › ")} · \${areas.length} ZIPs\` })
          }}
        >
          Schedule
        </Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};