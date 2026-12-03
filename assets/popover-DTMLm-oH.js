var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Heading, ToggleButton, ToggleButtonGroup } from "react-aria-components"
import { Check, Copy, Globe, Link2, Lock, SlidersHorizontal } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectItem } from "@/components/ui/select"
import { Input } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Popover",
  description: "Non-modal floating panel anchored to its trigger, with optional arrow, focus containment, Escape to close and smart flipping.",
  category: "Overlays",
  tags: ["floating", "dropdown panel", "flyout", "share", "filters"],
  agent: "Wrap a Button and <Popover> in <PopoverTrigger>. Use for small interactive panels (share, filters, quick settings). Props: placement, showArrow, offset, aria-label (when there is no heading). Menus of actions: Menu; text hints: Tooltip; confirmations: ConfirmPopover.",
} satisfies Meta

export default function Example() {
  const [copied, setCopied] = React.useState(false)
  const [access, setAccess] = React.useState<"restricted" | "anyone">("anyone")
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const close = () => setFiltersOpen(false)
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <PopoverTrigger>
        <Button><Link2 /> Share</Button>
        <Popover placement="bottom" showArrow className="w-80">
          <Heading slot="title" className="text-sm font-semibold tracking-tight">Share “Q3 roadmap”</Heading>
          <p className="mt-1 text-xs text-muted-foreground">Anyone with the link can view. Only editors can change it.</p>
          <div className="mt-3 flex gap-2">
            <Input aria-label="Share link" readOnly value="https://orbit.app/d/q3-roadmap" className="h-8 font-mono text-xs" />
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={copied ? "Copied" : "Copy link"}
              onPress={() => {
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }}
            >
              {copied ? <Check className="text-success" /> : <Copy />}
            </Button>
          </div>
          <ToggleButtonGroup
            aria-label="General access"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[access]}
            onSelectionChange={(k) => setAccess([...k][0] as "restricted" | "anyone")}
            className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
          >
            {([["restricted", Lock, "Restricted"], ["anyone", Globe, "Anyone with link"]] as const).map(([id, Icon, label]) => (
              <ToggleButton
                key={id}
                id={id}
                className="flex h-8 cursor-default items-center justify-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-3.5"
              >
                <Icon /> {label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Popover>
      </PopoverTrigger>

      <PopoverTrigger isOpen={filtersOpen} onOpenChange={setFiltersOpen}>
        <Button variant="outline"><SlidersHorizontal /> Filters</Button>
        <Popover placement="bottom start" aria-label="Filters" className="w-72">
          <div className="flex flex-col gap-3">
              <Select label="Status" defaultSelectedKey="open">
                <SelectItem id="open">Open</SelectItem>
                <SelectItem id="progress">In progress</SelectItem>
                <SelectItem id="done">Done</SelectItem>
              </Select>
              <Select label="Owner" defaultSelectedKey="me">
                <SelectItem id="me">Assigned to me</SelectItem>
                <SelectItem id="team">My team</SelectItem>
                <SelectItem id="any">Anyone</SelectItem>
              </Select>
              <div className="flex justify-end gap-2 pt-1">
                <Button size="sm" variant="ghost" onPress={close}>Reset</Button>
                <Button size="sm" onPress={close}>Apply</Button>
              </div>
            </div>
        </Popover>
      </PopoverTrigger>
    </div>
  )
}
`;export{e as default};