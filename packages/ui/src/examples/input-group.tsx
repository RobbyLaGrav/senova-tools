// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { AtSign, Mail, RefreshCw, Search } from "@/components/ui/icons"
import { InputAddon, InputAddonButton, InputAddonSelect, InputGroup } from "@/components/ui/input-group"
import { CopyButton } from "@/components/ui/copy-button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Input Group",
  description: "Text inputs with leading and trailing addons (icons, URL prefixes, units, buttons and selects) in one focus ring.",
  category: "Inputs",
  tags: ["input", "addon", "prefix", "suffix", "url", "icon input", "group"],
  agent: "Use when an input needs context or an action attached: icons, 'https://' prefix, unit suffix, Copy/Generate button, protocol or currency select. Props: leading, trailing (InputAddon / InputAddonButton / InputAddonSelect), label, size. For numbers with steppers use NumberField.",
} satisfies Meta

const PROTOCOLS = [{ id: "https", label: "https://" }, { id: "http", label: "http://" }]
const DOMAINS = [{ id: "com", label: ".com" }, { id: "io", label: ".io" }, { id: "dev", label: ".dev" }]

export default function Example() {
  const [slug, setSlug] = useState("halcyon-q3")
  return (
    <div className="grid w-full max-w-2xl gap-x-8 gap-y-6 sm:grid-cols-2">
      <InputGroup label="Website" placeholder="acme.com" leading={<InputAddon variant="text">https://</InputAddon>} />
      <InputGroup label="Email" placeholder="you@company.com" leading={<InputAddon><Mail /></InputAddon>} type="email" />
      <InputGroup
        label="Endpoint"
        placeholder="api.example"
        defaultValue="hooks.orbit"
        leading={<InputAddonSelect aria-label="Protocol" items={PROTOCOLS} defaultSelectedKey="https" />}
        trailing={<InputAddonSelect aria-label="Top-level domain" side="end" items={DOMAINS} defaultSelectedKey="dev" />}
      />
      <InputGroup label="Username" placeholder="handle" defaultValue="maya" leading={<InputAddon><AtSign /></InputAddon>} trailing={<InputAddon variant="text" side="end">.lumen.app</InputAddon>} />
      <InputGroup
        label="Share link"
        value={`fieldnote.so/s/${slug}`}
        isReadOnly
        inputClassName="text-muted-foreground"
        trailing={
          <>
            <InputAddonButton aria-label="Generate new link" onPress={() => setSlug(Math.random().toString(36).slice(2, 10))}><RefreshCw /></InputAddonButton>
            <div className="flex h-full items-center border-l px-1"><CopyButton value={`https://fieldnote.so/s/${slug}`} size="icon-xs" /></div>
          </>
        }
      />
      <InputGroup
        label="Search"
        placeholder="Search invoices"
        leading={<InputAddon><Search /></InputAddon>}
        trailing={<InputAddon variant="text" side="end" className="bg-transparent text-xs">128 results</InputAddon>}
      />
      <InputGroup label="Weight" placeholder="0" defaultValue="72.5" inputMode="decimal" trailing={<InputAddon variant="text" side="end">kg</InputAddon>} />
      <InputGroup label="Coupon" placeholder="SPRING24" isInvalid errorMessage="This code expired on March 31." defaultValue="WINTER23" trailing={<InputAddonButton>Apply</InputAddonButton>} />
    </div>
  )
}
