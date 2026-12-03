var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Switch",
  description: "An on/off switch with three sizes, a squishy pressed thumb, descriptions and a settings-row layout.",
  category: "Inputs",
  tags: ["switch", "toggle", "on off", "setting", "preference"],
  agent: "Use for settings that take effect immediately. For form choices submitted later use Checkbox. Props: isSelected/onChange, description, size sm/md/lg, labelPosition='start' for full-width settings rows; bare switches need aria-label.",
} satisfies Meta

export default function Example() {
  const [wifi, setWifi] = useState(true)
  return (
    <div className="grid w-full max-w-2xl gap-10 @xl:grid-cols-2">
      <div className="divide-y rounded-xl border bg-card shadow-xs">
        <div className="p-4">
          <Switch labelPosition="start" defaultSelected description="Get a push when someone mentions you.">Mentions</Switch>
        </div>
        <div className="p-4">
          <Switch labelPosition="start" description="A summary of activity every Monday at 9 AM.">Weekly digest</Switch>
        </div>
        <div className="p-4">
          <Switch labelPosition="start" isDisabled defaultSelected description="Required by your workspace admin.">Security alerts</Switch>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <Switch isSelected={wifi} onChange={setWifi} description={wifi ? "Connected to Halcyon-5G" : "Not connected"}>Wi-Fi</Switch>
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Sizes</p>
          <Switch size="sm" defaultSelected>Compact mode</Switch>
          <Switch size="md">Show line numbers</Switch>
          <Switch size="lg" defaultSelected>Auto-save drafts</Switch>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};