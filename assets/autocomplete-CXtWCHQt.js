var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { BookOpen, Clock, CreditCard, FileCode as FileCode2, KeyRound, Users, Webhook } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Autocomplete, AutocompleteHeader, AutocompleteItem, AutocompleteSection } from "@/components/ui/autocomplete"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Autocomplete",
  description: "Search field with grouped suggestions in a dropdown; arrow keys browse while focus stays in the input.",
  category: "Pickers",
  tags: ["search", "suggestions", "typeahead", "search box", "instant search"],
  agent: "Use for a site or app search box that suggests results while typing. Children are AutocompleteSection + AutocompleteHeader + AutocompleteItem. Props: onAction(key) (return a string to set the field), openOnFocus (recent searches), emptyState. To pick a form value use ComboBox; for a ⌘K launcher use Command.",
} satisfies Meta

export default function Example() {
  const [opened, setOpened] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Autocomplete
        label="Search the docs"
        placeholder="Search guides, API, people…"
        shortcut="/"
        openOnFocus
        aria-label="Suggestions"
        onAction={(key) => setOpened(String(key))}
      >
        <AutocompleteSection id="recent">
          <AutocompleteHeader>Recent</AutocompleteHeader>
          <AutocompleteItem id="Rotating API keys" icon={<Clock />}>Rotating API keys</AutocompleteItem>
          <AutocompleteItem id="Webhook retries" icon={<Clock />}>Webhook retries</AutocompleteItem>
        </AutocompleteSection>
        <AutocompleteSection id="guides">
          <AutocompleteHeader>Guides</AutocompleteHeader>
          <AutocompleteItem id="Quickstart" icon={<BookOpen />} description="Send your first request in five minutes">Quickstart</AutocompleteItem>
          <AutocompleteItem id="Authentication" icon={<KeyRound />} description="API keys, OAuth and scopes">Authentication</AutocompleteItem>
          <AutocompleteItem id="Receiving webhooks" icon={<Webhook />} description="Verify signatures and handle retries">Receiving webhooks</AutocompleteItem>
          <AutocompleteItem id="Billing and invoices" icon={<CreditCard />} description="Plans, usage and tax">Billing and invoices</AutocompleteItem>
        </AutocompleteSection>
        <AutocompleteSection id="api">
          <AutocompleteHeader>API reference</AutocompleteHeader>
          <AutocompleteItem id="POST /v1/customers" icon={<FileCode2 />} detail="POST">Create a customer</AutocompleteItem>
          <AutocompleteItem id="GET /v1/invoices" icon={<FileCode2 />} detail="GET">List invoices</AutocompleteItem>
          <AutocompleteItem id="DELETE /v1/webhooks/:id" icon={<FileCode2 />} detail="DELETE">Delete a webhook endpoint</AutocompleteItem>
        </AutocompleteSection>
        <AutocompleteSection id="people">
          <AutocompleteHeader>People</AutocompleteHeader>
          <AutocompleteItem id="Maya Chen" icon={<Avatar name="Maya Chen" size="xs" />} detail="Design">Maya Chen</AutocompleteItem>
          <AutocompleteItem id="Omar Haddad" icon={<Avatar name="Omar Haddad" size="xs" />} detail="Platform">Omar Haddad</AutocompleteItem>
          <AutocompleteItem id="Support team" icon={<Users />} detail="12 people">Support team</AutocompleteItem>
        </AutocompleteSection>
      </Autocomplete>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {opened ? <>Opened <span className="font-medium text-foreground">{opened}</span></> : "Try “web”, “key” or a teammate's name."}
      </p>
    </div>
  )
}
`;export{e as default};