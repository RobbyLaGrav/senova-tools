var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CalendarDays, Mail, Terminal } from "@/components/ui/icons"
import { ApprovalCard, type ApprovalDecision } from "@/components/ui/approval-card"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Approval Card",
  description: "An agent asks before acting: the action and exact target, where it happens, a risk tint, the precise parameters, and Allow once, Always allow with a remember scope, or Deny with an instruction.",
  category: "AI",
  tags: ["permission", "consent", "human in the loop", "agent", "tool approval", "confirm"],
  agent: "Use whenever an agent needs a person's OK before a tool runs. \`title\` names the action and the exact thing acted on; \`place\`, \`risk\`, and \`params\` (the fields the tool will send) make it readable in one glance. \`onDecision\` receives allow-once, always (with scope) or deny (with an optional instruction to pass back to the model). It collapses to a receipt with Undo.",
} satisfies Meta

const describe = (d: ApprovalDecision) =>
  d.type === "allow-once" ? "Allowed once" : d.type === "always" ? \`Always allowed (\${d.scope})\` : d.instruction ? \`Denied: the agent was told “\${d.instruction}”\` : "Denied"

export default function Example() {
  const [calendar, setCalendar] = React.useState<ApprovalDecision | null>({ type: "always", scope: "project" })
  const report = (what: string) => (d: ApprovalDecision) => (d.type === "deny" ? toast(what, { description: describe(d) }) : toast.success(what, { description: describe(d) }))

  return (
    <div className="grid w-full min-w-0 max-w-4xl items-start gap-4 *:min-w-0 @2xl:grid-cols-2">
      <ApprovalCard
        icon={<Mail />}
        title="Send an email to dana@northwind.io"
        place="Mail · work account"
        risk="medium"
        reason="You asked me to follow up on the overdue invoice. This sends it from your address."
        params={[
          { label: "To", value: "dana@northwind.io" },
          { label: "Subject", value: "Invoice INV-2041 is 14 days overdue" },
          { label: "Body", long: true, value: "Hi Dana,\\n\\nA quick reminder that invoice INV-2041 for $4,820 was due on November 14. Could you let me know when we can expect payment? I've attached a copy for your records.\\n\\nThanks,\\nMaya" },
          { label: "Attach", value: "INV-2041.pdf", mono: true },
        ]}
        onDecision={report("Email")}
      />
      <div className="flex flex-col gap-4">
        <ApprovalCard
          icon={<Terminal />}
          title="Run a command that deletes build files"
          place="Terminal · ~/code/halcyon-web"
          risk="high"
          params={[
            { label: "Command", value: "rm -rf .next node_modules/.cache", mono: true },
            { label: "Folder", value: "~/code/halcyon-web", mono: true },
          ]}
          rememberOptions={[{ id: "session", label: "this session" }, { id: "repo", label: "in this repo" }]}
          onDecision={report("Command")}
        />
        <ApprovalCard
          icon={<CalendarDays />}
          title="Read your calendar for next week"
          place="Calendar · work"
          risk="low"
          decision={calendar}
          onDecision={(d) => { setCalendar(d); report("Calendar")(d) }}
          onUndo={() => setCalendar(null)}
        />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};