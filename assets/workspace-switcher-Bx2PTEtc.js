var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { WorkspaceSwitcher, type Workspace } from "@/components/ui/workspace-switcher"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Workspace Switcher",
  description: "Team and organisation switcher with logos, plan badges, ⌘1–9 shortcuts and create / invite / settings actions.",
  category: "Navigation",
  tags: ["workspace switcher", "team switcher", "org switcher", "account switcher", "tenant"],
  agent: "Put in SidebarHeader (variant 'ghost') or a page header ('outline'); size='compact' for collapsed sidebars and nav rails. Props: workspaces [{ id, name, plan, description, logo }], value, onChange, onCreate, onInvite, onSettings, shortcuts (binds ⌘1–9).",
} satisfies Meta

const WORKSPACES: Workspace[] = [
  { id: "halcyon", name: "Halcyon Labs", plan: "Business", description: "24 members" },
  { id: "fieldnote", name: "Fieldnote", plan: "Pro", description: "8 members" },
  { id: "orbit", name: "Orbit Design Co", plan: "Enterprise", description: "130 members" },
  { id: "personal", name: "Maya Okafor", plan: "Free", description: "Personal" },
]

export default function Example() {
  const [ws, setWs] = React.useState("halcyon")
  const [log, setLog] = React.useState("")
  return (
    <div className="flex w-full max-w-3xl flex-wrap items-start justify-center gap-8">
      <div className="w-64 rounded-xl border bg-sidebar p-2 shadow-xs">
        <WorkspaceSwitcher
          workspaces={WORKSPACES}
          value={ws}
          onChange={setWs}
          shortcuts
          onCreate={() => setLog("Create workspace…")}
          onInvite={() => setLog("Invite members…")}
          onSettings={() => setLog("Workspace settings…")}
        />
        <div className="mt-2 space-y-1 border-t px-2 pt-3">
          {["Inbox", "Projects", "Reports"].map((l) => <div key={l} className="h-6 rounded-md bg-sidebar-accent/60 px-2 text-xs leading-6 text-muted-foreground">{l}</div>)}
        </div>
      </div>
      <div className="flex flex-col items-center gap-6">
        <WorkspaceSwitcher variant="outline" className="w-60" workspaces={WORKSPACES} value={ws} onChange={setWs} onCreate={() => setLog("Create workspace…")} />
        <div className="flex items-center gap-3 rounded-xl border bg-sidebar p-2">
          <WorkspaceSwitcher size="compact" workspaces={WORKSPACES} value={ws} onChange={setWs} />
          <span className="pr-2 text-xs text-muted-foreground">Compact, for rails</span>
        </div>
        <p className="h-4 text-xs text-muted-foreground" aria-live="polite">{log || "Tip: press ⌘1–⌘4 to switch."}</p>
      </div>
    </div>
  )
}
`;export{e as default};