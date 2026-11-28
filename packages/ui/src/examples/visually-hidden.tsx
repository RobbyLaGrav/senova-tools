// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bell, Download, Settings } from "lucide-react"
import { VisuallyHidden } from "@/components/ui/visually-hidden"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Visually Hidden",
  description: "Content that screen readers announce but sighted users don't see, plus focusable skip links.",
  category: "Utilities",
  tags: ["sr-only", "screen reader", "accessibility", "a11y", "skip link"],
  agent: "Use <VisuallyHidden> for icon-button labels, extra context ('opens in new tab') and status text. focusable makes it appear on keyboard focus (skip links). Never hide accessible text with display:none.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="relative rounded-xl border bg-card p-4 shadow-xs">
        <a href="#main" className="block">
          <VisuallyHidden focusable className="absolute left-3 top-3 z-10 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-md">
            Skip to content
          </VisuallyHidden>
        </a>
        <div className="flex items-center justify-between">
          <span className="font-semibold tracking-tight">Northwind</span>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon-sm"><Bell /><VisuallyHidden>Notifications (3 unread)</VisuallyHidden></Button>
            <Button variant="ghost" size="icon-sm"><Download /><VisuallyHidden>Download report</VisuallyHidden></Button>
            <Button variant="ghost" size="icon-sm"><Settings /><VisuallyHidden>Settings</VisuallyHidden></Button>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Press <kbd className="rounded border bg-muted px-1.5 font-mono text-xs">Tab</kbd> inside the card: the skip link appears on focus. The icon
        buttons have hidden labels that screen readers announce, such as “Notifications (3 unread)”.
      </p>
      <p className="text-sm">
        Total due: <span aria-hidden>$1,240</span>
        <VisuallyHidden>one thousand two hundred forty dollars</VisuallyHidden>
      </p>
    </div>
  )
}
