var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Selection } from "react-aria-components"
import { Bell, Globe, Lock, Palette, Plug, User } from "@/components/ui/icons"
import { ListBox, ListBoxHeader, ListBoxItem, ListBoxSection, ListBoxSeparator } from "@/components/ui/list-box"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "List Box",
  description: "Keyboard-navigable option list with single or multiple selection, sections, typeahead and check marks; the base of Select and ComboBox.",
  category: "Pickers",
  tags: ["listbox", "options", "selection list", "picker", "settings nav"],
  agent: "Use for an always-visible list of choices (settings navigation, filters). Props: selectionMode ('single' | 'multiple'), selectedKeys/onSelectionChange, aria-label. Group with ListBoxSection + ListBoxHeader. In a dropdown use Select or ComboBox instead.",
} satisfies Meta

const languages = ["TypeScript", "Rust", "Go", "Python", "Swift", "Kotlin", "Elixir"]

export default function Example() {
  const [page, setPage] = React.useState<Selection>(new Set(["appearance"]))
  const [langs, setLangs] = React.useState<Selection>(new Set(["TypeScript", "Rust"]))
  const count = langs === "all" ? languages.length : langs.size
  return (
    <div className="flex flex-col items-start gap-6 @lg:flex-row">
      <div className="w-60 rounded-xl border bg-card shadow-xs">
        <ListBox aria-label="Settings" selectionMode="single" disallowEmptySelection selectedKeys={page} onSelectionChange={setPage} className="max-h-none">
          <ListBoxSection>
            <ListBoxHeader>Account</ListBoxHeader>
            <ListBoxItem id="profile" textValue="Profile"><User /> Profile</ListBoxItem>
            <ListBoxItem id="security" textValue="Security"><Lock /> Security</ListBoxItem>
            <ListBoxItem id="notifications" textValue="Notifications"><Bell /> Notifications</ListBoxItem>
          </ListBoxSection>
          <ListBoxSeparator />
          <ListBoxSection>
            <ListBoxHeader>Workspace</ListBoxHeader>
            <ListBoxItem id="appearance" textValue="Appearance"><Palette /> Appearance</ListBoxItem>
            <ListBoxItem id="integrations" textValue="Integrations"><Plug /> Integrations</ListBoxItem>
            <ListBoxItem id="domains" textValue="Domains" isDisabled><Globe /> Domains (Pro)</ListBoxItem>
          </ListBoxSection>
        </ListBox>
      </div>
      <div className="w-60">
        <p className="mb-2 flex items-baseline justify-between text-sm font-medium">
          Languages <span className="text-xs font-normal text-muted-foreground">{count} selected</span>
        </p>
        <div className="rounded-xl border bg-card shadow-xs">
          <ListBox aria-label="Languages" selectionMode="multiple" selectedKeys={langs} onSelectionChange={setLangs} items={languages.map((l) => ({ id: l }))}>
            {(item) => <ListBoxItem id={item.id}>{item.id}</ListBoxItem>}
          </ListBox>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};