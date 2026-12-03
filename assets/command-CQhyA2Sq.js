var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Calculator, CalendarPlus, CreditCard, FilePlus, FolderKanban, LayoutDashboard, LogOut, Moon, Search, Settings, UserPlus, Users } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Command, CommandDialog, CommandGroup, CommandItem, useCommandShortcut } from "@/components/ui/command"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Command",
  description: "⌘K command palette: grouped, filterable commands with icons, descriptions and shortcut hints in an animated modal.",
  category: "Overlays",
  tags: ["command palette", "cmd k", "spotlight", "launcher", "search", "quick actions"],
  agent: "Use for power-user navigation and actions. <CommandDialog isOpen onOpenChange onAction> with CommandGroup (title) and CommandItem (icon, shortcut, description, keywords). Open with useCommandShortcut(() => setOpen(true)). Command renders the same panel inline. For a page search box use Autocomplete.",
} satisfies Meta

export default function Example() {
  const commands = (
    <>
      <CommandGroup title="Suggestions">
        <CommandItem id="New document" icon={<FilePlus />} shortcut="⌘N">New document</CommandItem>
        <CommandItem id="Schedule meeting" icon={<CalendarPlus />} keywords={["calendar", "event"]}>Schedule meeting</CommandItem>
        <CommandItem id="Invite teammate" icon={<UserPlus />} keywords={["member", "add"]}>Invite teammate</CommandItem>
      </CommandGroup>
      <CommandGroup title="Navigation">
        <CommandItem id="Dashboard" icon={<LayoutDashboard />} shortcut="G D">Dashboard</CommandItem>
        <CommandItem id="Projects" icon={<FolderKanban />} shortcut="G P">Projects</CommandItem>
        <CommandItem id="Members" icon={<Users />} shortcut="G M">Members</CommandItem>
        <CommandItem id="Billing" icon={<CreditCard />} description="Plan, invoices and payment methods">Billing</CommandItem>
      </CommandGroup>
      <CommandGroup title="People">
        <CommandItem id="Maya Chen" icon={<Avatar name="Maya Chen" size="xs" />} description="Design lead">Maya Chen</CommandItem>
        <CommandItem id="Omar Haddad" icon={<Avatar name="Omar Haddad" size="xs" />} description="Staff engineer">Omar Haddad</CommandItem>
      </CommandGroup>
      <CommandGroup title="Settings">
        <CommandItem id="Toggle dark mode" icon={<Moon />} shortcut="⌘⇧L" keywords={["theme", "appearance"]}>Toggle dark mode</CommandItem>
        <CommandItem id="Open calculator" icon={<Calculator />}>Open calculator</CommandItem>
        <CommandItem id="Preferences" icon={<Settings />} shortcut="⌘,">Preferences</CommandItem>
        <CommandItem id="Log out" icon={<LogOut />} variant="destructive">Log out</CommandItem>
      </CommandGroup>
    </>
  )
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState<string | null>(null)
  useCommandShortcut(() => setOpen((o) => !o))

  return (
    <div className="flex w-[34rem] max-w-full flex-col items-center gap-4">
      <Button variant="outline" onPress={() => setOpen(true)} className="w-72 justify-start text-muted-foreground">
        <Search /> Search or jump to…
        <kbd className="ml-auto rounded border bg-muted px-1.5 font-sans text-[11px]">⌘K</kbd>
      </Button>
      <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
        {last ? <>Ran <span className="font-medium text-foreground">{last}</span></> : <>Press <kbd className="font-sans font-medium text-foreground">⌘K</kbd> or <kbd className="font-sans font-medium text-foreground">Ctrl K</kbd> anywhere</>}
      </p>
      <Command autoFocus={false} onAction={(k) => setLast(String(k))} footer={null} className="max-h-72 shadow-sm">
        {commands}
      </Command>
      <CommandDialog isOpen={open} onOpenChange={setOpen} onAction={(k) => setLast(String(k))}>
        {commands}
      </CommandDialog>
    </div>
  )
}
`;export{e as default};