// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Toaster, toast } from "@/components/ui/toast"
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
  const [coupon, setCoupon] = useState("WINTER23")
  const [checked, setChecked] = useState<{ code: string; ok: boolean } | null>({ code: "WINTER23", ok: false })
  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase()
    const ok = code === "SPRING24"
    setChecked({ code, ok })
    if (ok) toast.success("SPRING24 applied", { description: "20% off your first 3 months." })
    else toast.error(`${code || "That code"} can't be applied`, { description: code === "WINTER23" ? "It expired on March 31. Try SPRING24." : "Check the spelling or try SPRING24." })
  }
  const couponError = checked && !checked.ok && checked.code === coupon.trim().toUpperCase() ? (checked.code === "WINTER23" ? "This code expired on March 31." : "We couldn't find that code.") : undefined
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
      <InputGroup
        label="Coupon"
        placeholder="SPRING24"
        value={coupon}
        onChange={setCoupon}
        isInvalid={!!couponError}
        errorMessage={couponError}
        description={checked?.ok && checked.code === coupon.trim().toUpperCase() ? "20% off applied." : undefined}
        trailing={<InputAddonButton onPress={applyCoupon}>Apply</InputAddonButton>}
      />
      <Toaster />
    </div>
  )
}
