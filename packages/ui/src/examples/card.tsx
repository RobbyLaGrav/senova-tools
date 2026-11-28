// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { MoreHorizontal } from "lucide-react"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Renews on Dec 12 for 8 seats.</CardDescription>
        <CardAction><Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal /></Button></CardAction>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-1"><span className="text-3xl font-semibold tracking-tight">$96</span><span className="text-sm text-muted-foreground">/ month</span></div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm">Manage</Button>
        <Button size="sm">Upgrade</Button>
      </CardFooter>
    </Card>
  )
}
