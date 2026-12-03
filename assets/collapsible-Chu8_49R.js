var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { GitBranch, GitCommit as GitCommitHorizontal } from "@/components/ui/icons"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Collapsible",
  description: "A single show/hide region with a rotating chevron and smooth height animation, controlled or uncontrolled.",
  category: "Layout",
  tags: ["collapsible", "disclosure", "expand", "toggle", "show more", "details"],
  agent: "Use to hide secondary detail behind one trigger (advanced options, more rows, release notes). <Collapsible defaultExpanded | isExpanded onExpandedChange> > <CollapsibleTrigger> + <CollapsibleContent>. The trigger is unstyled except focus ring: style it to fit. For several related sections use Accordion.",
} satisfies Meta

const COMMITS = [
  ["a1f9c3e", "Add icon collapse to sidebar", "Maya Okafor"],
  ["7d02b11", "Fix tooltip offset on nav rail", "Theo Lindqvist"],
  ["c44e8a0", "Animate tab indicator", "Priya Raman"],
]

export default function Example() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Collapsible defaultExpanded className="rounded-xl border bg-card">
        <CollapsibleTrigger className="w-full px-4 py-3 data-[hovered]:bg-muted/50">
          <GitBranch className="size-4 text-muted-foreground" />
          <span className="font-medium">feat/navigation</span>
          <Badge size="sm" variant="soft">3 commits</Badge>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="border-t">
            {COMMITS.map(([sha, msg, who]) => (
              <li key={sha} className="flex items-center gap-3 border-b px-4 py-2.5 text-sm last:border-0">
                <GitCommitHorizontal className="size-4 shrink-0 text-muted-foreground" />
                <span className="flex-1 truncate">{msg}</span>
                <span className="hidden text-xs text-muted-foreground sm:inline">{who}</span>
                <code className="font-mono text-xs text-muted-foreground">{sha}</code>
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible isExpanded={open} onExpandedChange={setOpen}>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Senova components are built on React Aria, so keyboard navigation, focus management and screen reader announcements work out of the box.
        </p>
        <CollapsibleContent>
          <p className="pt-3 text-sm leading-relaxed text-muted-foreground">
            Each component is tested with VoiceOver, NVDA and TalkBack, respects reduced motion, and ships with visible focus rings that meet WCAG 2.2 contrast.
          </p>
        </CollapsibleContent>
        <CollapsibleTrigger className="mt-2 w-fit text-primary data-[hovered]:underline">{open ? "Show less" : "Read more"}</CollapsibleTrigger>
      </Collapsible>
    </div>
  )
}
`;export{e as default};