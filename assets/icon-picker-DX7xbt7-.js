var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { IconGrid, IconPicker, PICKER_ICONS } from "@/components/ui/icon-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Icon Picker",
  description: "Searchable, keyboard-navigable grid of about 190 lucide icons, inline or behind a field-style trigger.",
  category: "Pickers",
  tags: ["icon", "lucide", "symbol", "glyph", "customize"],
  agent: "Use when users personalise things (project, folder, tag icons). Value is a lucide kebab name; render it with PICKER_ICONS[value]. IconPicker is the popover field, IconGrid the inline grid. Props: value/onChange, icons (custom set), columns.",
} satisfies Meta

export default function Example() {
  const [icon, setIcon] = React.useState<string | null>("rocket")
  const Icon = icon ? PICKER_ICONS[icon] : null
  return (
    <div className="flex flex-col items-center gap-8 @2xl:flex-row @2xl:items-start">
      <div className="flex w-64 flex-col gap-5">
        <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs">
          <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-md shadow-brand-to/20">
            {Icon ? <Icon className="size-5" /> : null}
          </div>
          <div>
            <p className="font-medium tracking-tight">Spring launch</p>
            <p className="text-xs text-muted-foreground">Project icon</p>
          </div>
        </div>
        <IconPicker label="Project icon" value={icon} onChange={setIcon} />
      </div>
      <div className="rounded-xl border bg-popover shadow-sm">
        <IconGrid value={icon} onChange={setIcon} />
      </div>
    </div>
  )
}
`;export{e as default};