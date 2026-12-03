var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { MoreHorizontal } from "@/components/ui/icons"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Card",
  description: "A composable surface with header, action slot, content and footer.",
  category: "Layout",
  tags: ["surface", "panel", "container"],
  agent: "Group related content. Use CardAction for a top-right menu. Don't nest cards more than one level.",
} satisfies Meta

export default function Example() {
  return (
    <>
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Renews on Dec 12 for 8 seats.</CardDescription>
        <CardAction>
          <MenuTrigger>
            <Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Plan actions" onAction={(k) => toast(k === "invoices" ? "Opening invoices" : k === "seats" ? "Opening seat management" : "Renewal reminder set", { description: k === "remind" ? "We'll email you 7 days before Dec 12." : undefined })}>
                <MenuItem id="invoices">View invoices</MenuItem>
                <MenuItem id="seats">Manage seats</MenuItem>
                <MenuItem id="remind">Remind me before renewal</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-1"><span className="text-3xl font-semibold tracking-tight">$96</span><span className="text-sm text-muted-foreground">/ month</span></div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm" onPress={() => toast("Opening billing", { description: "Change seats, payment method or cancel the Team plan." })}>Manage</Button>
        <Button size="sm" onPress={() => toast.success("Upgraded to Business", { description: "8 seats at $24/month each, prorated from today." })}>Upgrade</Button>
      </CardFooter>
    </Card>
    <Toaster />
    </>
  )
}
`;export{e as default};