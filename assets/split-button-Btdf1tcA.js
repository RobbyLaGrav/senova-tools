var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { CalendarClock, FileText, GitMerge, GitPullRequestArrow, Rocket, Save, Send, Trash2 } from "@/components/ui/icons"
import { SplitButton } from "@/components/ui/split-button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Split Button",
  description: "A primary action fused with a chevron menu of alternatives, with icons, descriptions and shortcuts.",
  category: "Actions",
  tags: ["split", "dropdown", "menu button", "save as", "merge"],
  agent: "Use when one action is the obvious default but close alternatives exist (Merge / Squash / Rebase, Send / Schedule). children + onPress for the main action; actions[] + onAction for the menu. variant: default, outline, secondary, soft. If no action is primary, use a plain Menu instead.",
} satisfies Meta

export default function Example() {
  const [last, setLast] = useState("Nothing yet")
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <SplitButton
          onPress={() => setLast("Merged pull request")}
          onAction={(id) => setLast(\`Chose: \${String(id)}\`)}
          actions={[
            { id: "merge", label: "Create a merge commit", description: "All commits are added to the base branch.", icon: <GitMerge /> },
            { id: "squash", label: "Squash and merge", description: "Commits are combined into one.", icon: <GitPullRequestArrow /> },
            { id: "rebase", label: "Rebase and merge", description: "Commits are rebased onto the base branch.", icon: <Rocket /> },
          ]}
        >
          <GitMerge /> Merge pull request
        </SplitButton>
        <SplitButton
          variant="outline"
          onPress={() => setLast("Saved")}
          onAction={(id) => setLast(\`Chose: \${String(id)}\`)}
          actions={[
            { id: "draft", label: "Save as draft", icon: <FileText />, shortcut: "⌘⇧S" },
            { id: "template", label: "Save as template", icon: <Save /> },
            { id: "discard", label: "Discard changes", icon: <Trash2 />, isDestructive: true },
          ]}
        >
          <Save /> Save
        </SplitButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <SplitButton
          size="sm"
          variant="soft"
          onPress={() => setLast("Sent now")}
          onAction={(id) => setLast(\`Chose: \${String(id)}\`)}
          actions={[
            { id: "tomorrow", label: "Tomorrow at 9:00 AM", icon: <CalendarClock /> },
            { id: "monday", label: "Monday at 9:00 AM", icon: <CalendarClock /> },
          ]}
          menuLabel="Schedule send"
        >
          <Send /> Send
        </SplitButton>
        <SplitButton size="lg" variant="secondary" isDisabled actions={[{ id: "x", label: "Deploy preview" }]}>Deploy</SplitButton>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">Last action: <span className="font-medium text-foreground">{last}</span></p>
    </div>
  )
}
`;export{e as default};