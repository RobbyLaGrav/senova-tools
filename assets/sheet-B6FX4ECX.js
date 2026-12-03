var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine, ArrowUpToLine } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { TextField } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sheet",
  description: "Side panel that slides in from any edge, with a sticky header, scrolling body and footer actions.",
  category: "Overlays",
  tags: ["side panel", "drawer", "slide over", "offcanvas", "panel"],
  agent: "Use for editing a record or showing details without leaving the page. Wrap a Button and <SheetContent side> in <Sheet>. Compose SheetHeader/SheetTitle, SheetBody, SheetFooter. side: right (default), left, top, bottom; size for width. Mobile swipe-to-close bottom sheet: Drawer.",
} satisfies Meta

const sides = [
  { side: "right", icon: <ArrowRightToLine />, label: "Right" },
  { side: "left", icon: <ArrowLeftToLine />, label: "Left" },
  { side: "top", icon: <ArrowUpToLine />, label: "Top" },
  { side: "bottom", icon: <ArrowDownToLine />, label: "Bottom" },
] as const

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Sheet>
        <Button>Edit customer</Button>
        <SheetContent>
          {({ close }) => (
            <>
              <SheetHeader>
                <div className="flex items-center gap-3">
                  <Avatar name="Priya Raman" />
                  <div>
                    <SheetTitle>Priya Raman</SheetTitle>
                    <SheetDescription>Customer since March 2024</SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <SheetBody className="flex flex-col gap-5">
                <div className="flex gap-2">
                  <Badge variant="success" dot>Active</Badge>
                  <Badge variant="outline">Pro plan</Badge>
                  <Badge variant="outline">$4,820 LTV</Badge>
                </div>
                <TextField label="Name" defaultValue="Priya Raman" autoFocus />
                <TextField label="Email" type="email" defaultValue="priya@halcyon.studio" />
                <Select label="Account owner" defaultSelectedKey="omar">
                  <SelectItem id="omar">Omar Haddad</SelectItem>
                  <SelectItem id="lena">Lena Fischer</SelectItem>
                  <SelectItem id="maya">Maya Chen</SelectItem>
                </Select>
                <TextField label="Internal notes" multiline rows={4} defaultValue="Renewal in May. Asked about SSO and audit logs." />
              </SheetBody>
              <SheetFooter>
                <Button variant="outline" onPress={close}>Cancel</Button>
                <Button onPress={close}>Save customer</Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs text-muted-foreground">Or open one from any side</span>
        <div className="flex flex-wrap justify-center gap-2">
          {sides.map((s) => (
            <Sheet key={s.side}>
              <Button variant="outline" size="sm">{s.icon} {s.label}</Button>
              <SheetContent side={s.side} size="sm">
                {({ close }) => (
                  <>
                    <SheetHeader>
                      <SheetTitle>Slides from the {s.side}</SheetTitle>
                      <SheetDescription>Escape, the close button or a click outside dismisses it.</SheetDescription>
                    </SheetHeader>
                    <SheetBody>
                      <p className="text-sm leading-relaxed text-muted-foreground">Focus is trapped inside while it is open and returns to the button that opened it.</p>
                    </SheetBody>
                    <SheetFooter>
                      <Button onPress={close}>Done</Button>
                    </SheetFooter>
                  </>
                )}
              </SheetContent>
            </Sheet>
          ))}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};