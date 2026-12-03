var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BarChart3, Plus, Search, Sparkles } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Tour, type TourStep } from "@/components/ui/tour"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tour",
  description: "Product tour that dims the page, spotlights each target in turn and explains it in a popover with Back, Next and Skip.",
  category: "Overlays",
  tags: ["onboarding", "coachmarks", "walkthrough", "product tour", "spotlight", "guide"],
  agent: "Use sparingly for first-run onboarding of 3-5 key features. <Tour steps isOpen onOpenChange onFinish/>; each step has target (ref or selector), title, description, placement. Let people skip and re-open it from Help. For a single hint use Tooltip or Popover.",
} satisfies Meta

export default function Example() {
  const [open, setOpen] = React.useState(false)
  const [done, setDone] = React.useState(false)
  const search = React.useRef<HTMLDivElement>(null)
  const create = React.useRef<HTMLDivElement>(null)
  const chart = React.useRef<HTMLDivElement>(null)
  const steps: TourStep[] = [
    { target: search, title: "Search everything", description: "Find projects, people and docs. Press ⌘K from anywhere.", placement: "bottom" },
    { target: create, title: "Create in one click", description: "Start a project from a template or a blank canvas.", placement: "bottom end" },
    { target: chart, title: "Track momentum", description: "Weekly activity across your workspace, updated every hour.", placement: "top" },
  ]
  return (
    <div className="flex w-[40rem] max-w-full flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <span className="font-semibold tracking-tight">Orbit</span>
          <div ref={search} className="ml-4 flex h-8 flex-1 items-center gap-2 rounded-lg bg-muted px-3 text-sm text-muted-foreground">
            <Search className="size-4" /> Search…
            <kbd className="ml-auto font-sans text-[11px]">⌘K</kbd>
          </div>
          <div ref={create} className="rounded-lg">
            <Button size="sm" onPress={() => toast.success("Project created", { description: "“Untitled project” was added to your workspace." })}><Plus /> New project</Button>
          </div>
        </div>
        <div className="grid gap-4 p-4 @xl:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-2">
            {["Website refresh", "Q3 planning", "Mobile onboarding"].map((p, i) => (
              <div key={p} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                <span className={["size-2 rounded-full bg-chart-1", "size-2 rounded-full bg-chart-2", "size-2 rounded-full bg-chart-4"][i]} />
                {p}
              </div>
            ))}
          </div>
          <div ref={chart} className="rounded-lg border p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><BarChart3 className="size-3.5" /> Weekly activity</p>
            <div className="mt-3 flex h-20 items-end gap-1.5">
              {[30, 45, 38, 60, 52, 75, 68, 90, 72, 84].map((h, i) => (
                <span key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-from to-brand-to opacity-80" style={{ height: \`\${h}%\` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-3">
        <Button variant="gradient" onPress={() => setOpen(true)}><Sparkles /> Take the tour</Button>
        {done ? <span className="text-sm text-muted-foreground">Tour completed. Nice!</span> : null}
      </div>
      <Toaster />
      <Tour steps={steps} isOpen={open} onOpenChange={setOpen} onFinish={() => setDone(true)} />
    </div>
  )
}
`;export{e as default};