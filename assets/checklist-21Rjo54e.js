var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Checklist } from "@/components/ui/checklist"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Checklist",
  description: "Onboarding checklist with a progress bar, steps that strike through when done and expandable details with a call to action.",
  category: "Feedback",
  tags: ["checklist", "onboarding", "getting started", "setup", "steps", "todo", "progress"],
  agent: "Use for first-run setup and guided tasks. \`items\` [{id, title, description, action, duration, completed}], \`title\`, \`description\`; control with \`completedKeys\` + \`onCompletedChange\`. One step is expanded at a time. For a numbered multi-page flow use a Stepper.",
} satisfies Meta

export default function Example() {
  return (
    <div className="w-[480px] max-w-full">
      <Checklist
        title="Set up your workspace"
        description="Finish these steps to start closing deals in Lumen."
        items={[
          { id: "profile", title: "Complete your profile", completed: true, description: "Add a photo and job title so teammates know who you are." },
          { id: "import", title: "Import contacts", completed: true, description: "Bring in a CSV or sync from HubSpot." },
          {
            id: "inbox",
            title: "Connect your inbox",
            duration: "2 min",
            description: "Emails with customers are logged to their timeline automatically. We never send on your behalf without asking.",
            action: <Button size="sm">Connect Gmail</Button>,
          },
          { id: "pipeline", title: "Customise your pipeline", duration: "5 min", description: "Rename stages and set win probabilities.", action: <Button size="sm" variant="outline">Open pipeline settings</Button> },
          { id: "invite", title: "Invite your team", duration: "1 min", description: "Workspaces on the Growth plan include 25 seats.", action: <Button size="sm" variant="outline">Invite teammates</Button> },
        ]}
      />
    </div>
  )
}
`;export{e as default};