var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Folder, Home } from "@/components/ui/icons"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Breadcrumbs",
  description: "Accessible breadcrumb trail with custom separators, icons and a menu that collapses long paths.",
  category: "Navigation",
  tags: ["breadcrumb", "path", "trail", "hierarchy", "location"],
  agent: "Pass \`items\` from root to current page ({ label, href, icon }); the last item is marked aria-current. \`maxItems\` (default 4) collapses the middle into a '…' menu; \`separator\` swaps the chevron (e.g. '/'). Use in page headers and app top bars.",
} satisfies Meta

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-2 @md:flex-row @md:items-center @md:gap-6">
    <div className="w-28 shrink-0 text-xs font-medium text-muted-foreground">{label}</div>
    {children}
  </div>
)

export default function Example() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 rounded-xl border bg-card p-6">
      <Row label="Default">
        <Breadcrumbs items={[{ label: "Settings", href: "#settings" }, { label: "Billing", href: "#billing" }, { label: "Invoices" }]} />
      </Row>
      <Row label="Icons + slash">
        <Breadcrumbs
          separator="/"
          items={[
            { label: "Home", href: "#home", icon: <Home /> },
            { label: "Customers", href: "#customers" },
            { label: "Northwind Traders" },
          ]}
        />
      </Row>
      <Row label="Collapsed">
        <Breadcrumbs
          maxItems={4}
          items={[
            { label: "Drive", href: "#drive", icon: <Folder /> },
            { label: "Marketing", href: "#marketing" },
            { label: "2026", href: "#2026" },
            { label: "Campaigns", href: "#campaigns" },
            { label: "Spring launch", href: "#spring" },
            { label: "Assets", href: "#assets" },
            { label: "hero-banner-final.png" },
          ]}
        />
      </Row>
    </div>
  )
}
`;export{e as default};