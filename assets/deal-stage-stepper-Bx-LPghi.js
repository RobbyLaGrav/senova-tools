var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { DealStageStepper, type DealStatus } from "@/components/ui/deal-stage-stepper"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Toaster, toast } from "@/components/ui/toast"
import { RotateCcw, Trophy, X } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Deal Stage Stepper",
  description: "A chevron sales pipeline stepper with stage durations, a solid current stage and won or lost end states.",
  category: "Navigation",
  tags: ["pipeline", "crm", "deal", "stages", "sales", "chevron", "stepper", "opportunity"],
  agent: "Use on a CRM deal or opportunity page. Pass \`stages\` ({ id, label, duration }), \`stage\` + \`onStageChange\`, and \`status\` (open | won | lost) with \`closedDetail\`. Moving is disabled once closed. For form wizards use Stepper; for a vertical history use Timeline.",
} satisfies Meta

const STAGES = [
  { id: "lead", label: "Lead", duration: "3d" },
  { id: "walkthrough", label: "Site visit", duration: "5d" },
  { id: "proposal", label: "Proposal", duration: "8d" },
  { id: "negotiation", label: "Contract", duration: "4d" },
]

export default function Example() {
  const [stage, setStage] = React.useState("proposal")
  const [status, setStatus] = React.useState<DealStatus>("open")
  const label = STAGES.find((s) => s.id === stage)?.label
  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <div className="rounded-2xl border bg-card p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name="Lakeside Offices" shape="square" size="sm" />
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight">Lakeside Offices · nightly janitorial</p>
              <p className="text-xs text-muted-foreground">$4,800 / month · 3 floors · owner Rosa Delgado</p>
            </div>
          </div>
          <div className="flex gap-2">
            {status === "open" ? (
              <>
                <Button size="sm" variant="outline" className="text-destructive" onPress={() => { setStatus("lost"); toast("Deal marked lost", { description: \`Closed from \${label}.\` }) }}><X /> Lost</Button>
                <Button size="sm" className="bg-success text-success-foreground data-[hovered]:bg-success/90" onPress={() => { setStatus("won"); toast.success("Deal won", { description: "Lakeside Offices moves to onboarding." }) }}><Trophy /> Won</Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onPress={() => setStatus("open")}><RotateCcw /> Reopen</Button>
            )}
          </div>
        </div>
        <DealStageStepper
          stages={STAGES}
          stage={stage}
          onStageChange={(s) => { setStage(s); toast(\`Moved to \${STAGES.find((x) => x.id === s)?.label}\`) }}
          status={status}
          closedDetail={status === "won" ? "20 days" : status === "lost" ? "Lost to price" : undefined}
        />
      </div>
      <div className="grid gap-3 rounded-2xl border bg-card p-5 shadow-xs *:min-w-0">
        <p className="text-xs font-medium text-muted-foreground">Closed deals</p>
        <DealStageStepper stages={STAGES} stage="negotiation" status="won" closedDetail="Closed in 34 days" />
        <DealStageStepper stages={STAGES} stage="walkthrough" status="lost" closedDetail="Went with in-house" />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};