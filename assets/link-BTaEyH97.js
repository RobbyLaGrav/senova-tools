var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Link } from "@/components/ui/link"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Link",
  description: "Accessible text links in five styles with safe external links (new tab, rel, icon and screen reader hint).",
  category: "Navigation",
  tags: ["link", "anchor", "href", "external", "hyperlink"],
  agent: "Use for navigation within text and footers. variant: default (primary), muted, underline (inline body copy), subtle, nav (aria-current aware). isExternal opens a new tab safely with an arrow icon. For button-shaped links use LinkButton; for actions use Button.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-3xl gap-6 @xl:grid-cols-2">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Variants</div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link href="#billing">View invoices</Link>
          <Link href="#help" variant="muted">Help center</Link>
          <Link href="#terms" variant="underline">Terms of service</Link>
          <Link href="#team" variant="subtle">Manage team</Link>
          <Link href="https://status.example.com" isExternal>Status page</Link>
          <Link href="#disabled" isDisabled>Archived</Link>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">In copy</div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your workspace is on the <span className="font-medium text-foreground">Pro plan</span>. Read the{" "}
          <Link href="#changelog" variant="underline">changelog</Link> to see what shipped this week, or{" "}
          <Link href="https://docs.example.com/api" isExternal>browse the API docs</Link>.
        </p>
        <nav aria-label="Footer" className="flex gap-4 border-t pt-4">
          <Link href="#product" variant="nav" size="sm" aria-current="page">Product</Link>
          <Link href="#security" variant="nav" size="sm">Security</Link>
          <Link href="#careers" variant="nav" size="sm">Careers</Link>
        </nav>
      </div>
    </div>
  )
}
`;export{e as default};