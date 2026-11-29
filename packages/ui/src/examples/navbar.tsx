// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Navbar } from "@/components/ui/navbar"
import { Button, LinkButton } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Navbar",
  description: "Responsive top navigation with logo, active link indicator, actions and an accessible mobile menu sheet, in solid, floating and transparent styles.",
  category: "Navigation",
  tags: ["navbar", "header", "top nav", "menu", "navigation bar", "hamburger"],
  agent: "Use at the top of marketing pages and simple apps. Props: logo, links [{ label, href, isActive, badge }], actions, variant ('default' | 'floating' | 'transparent'), sticky. Pass `nav={<MegaMenu/>}` for rich dropdowns. Below md the links move into a modal sheet automatically. For app layouts with a sidebar use AppShell instead.",
} satisfies Meta

const LINKS = [
  { label: "Product", href: "#product" },
  { label: "Customers", href: "#customers", isActive: true },
  { label: "Changelog", href: "#changelog", badge: "New" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
]

function Logo({ name }: { name: string }) {
  return (
    <a href="#home" className="flex items-center gap-2 rounded-md text-[15px] font-semibold tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
      <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-white">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M4 16 L10 8 L14 13 L20 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      {name}
    </a>
  )
}

export default function Example() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <div className="overflow-hidden rounded-xl border bg-background">
        <Navbar
          sticky={false}
          logo={<Logo name="Lumen" />}
          links={LINKS}
          actions={
            <>
              <LinkButton href="#signin" variant="ghost" size="sm">Sign in</LinkButton>
              <Button size="sm" onPress={() => toast.success("Your 14-day trial has started", { description: "No card needed. We sent a sign-in link to your inbox." })}>Start free trial</Button>
            </>
          }
        />
        <div className="h-24 bg-gradient-to-b from-muted/50 to-background" />
      </div>
      <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-brand-from/15 via-background to-brand-to/15 pb-16">
        <Navbar
          variant="floating"
          sticky={false}
          maxWidth="max-w-3xl"
          logo={<Logo name="Orbit" />}
          links={[
            { label: "Features", href: "#features", isActive: true },
            { label: "Integrations", href: "#integrations" },
            { label: "Pricing", href: "#pricing" },
            { label: "Blog", href: "#blog" },
          ]}
          actions={<Button size="sm" variant="default" className="rounded-xl" onPress={() => toast.info("Opening the download page", { description: "Orbit for macOS, Windows, iOS and Android." })}>Get the app</Button>}
        />
      </div>
      <Toaster />
    </div>
  )
}
