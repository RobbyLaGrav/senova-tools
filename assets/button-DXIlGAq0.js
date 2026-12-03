var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Plus, Sparkles, Trash2 } from "@/components/ui/icons"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Button",
  description: "Accessible action button with nine variants, six sizes and a built-in pending state.",
  category: "Actions",
  tags: ["action", "cta", "submit", "press"],
  agent: "Use for actions (onPress). For navigation use LinkButton. One 'default' or 'gradient' button per view for the primary action; 'outline'/'ghost' for secondary. isPending for async work.",
} satisfies Meta

export default function Example() {
  const [generating, setGenerating] = React.useState(false)
  const pressed = (variant: string) => toast(\`\${variant} button pressed\`, { description: "Wire onPress to your action." })
  const generate = () => {
    setGenerating(true)
    window.setTimeout(() => {
      setGenerating(false)
      toast.success("Draft generated", { description: "A 240-word launch email is ready to edit." })
    }, 1400)
  }
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onPress={() => pressed("Default")}>Default</Button>
        <Button variant="secondary" onPress={() => pressed("Secondary")}>Secondary</Button>
        <Button variant="outline" onPress={() => pressed("Outline")}>Outline</Button>
        <Button variant="ghost" onPress={() => pressed("Ghost")}>Ghost</Button>
        <Button variant="soft" onPress={() => pressed("Soft")}>Soft</Button>
        <Button variant="link" onPress={() => pressed("Link")}>Link</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="gradient" isPending={generating} onPress={generate}><Sparkles /> Generate</Button>
        <AlertDialogTrigger>
          <Button variant="destructive"><Trash2 /> Delete</Button>
          <AlertDialog
            title="Delete this project?"
            description="“Website relaunch” and its 12 tasks will be removed for everyone. This can't be undone."
            confirmLabel="Delete project"
            onConfirm={() => { toast.success("Project deleted", { description: "“Website relaunch” was removed." }) }}
          />
        </AlertDialogTrigger>
        <Button isPending>Saving</Button>
        <Button variant="outline" size="icon" aria-label="Add" onPress={() => toast.success("Project added", { description: "“Untitled project” is ready." })}><Plus /></Button>
        <Button size="lg" onPress={() => toast("Step 2 of 3", { description: "Next: invite your team." })}>Continue <ArrowRight /></Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};