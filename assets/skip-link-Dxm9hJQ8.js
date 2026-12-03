var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CornerDownLeft } from "@/components/ui/icons"
import { SkipLink, skipLinkStyles } from "@/components/ui/skip-link"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Skip Link",
  description: "An accessible “Skip to content” link: invisible until focused with Tab, then slides in and moves focus to the main landmark.",
  category: "Navigation",
  tags: ["skip link", "skip to content", "accessibility", "a11y", "keyboard", "bypass blocks"],
  agent: "Render <SkipLink /> as the first element in your root layout and give your <main> id='main-content' (AppShell does this). href changes the target. Required for WCAG 2.4.1 on pages with repeated navigation.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      <SkipLink href="#skip-demo-main" />
      <div className="w-full overflow-hidden rounded-xl border bg-card shadow-xs">
        <div className="relative flex h-12 items-center gap-4 border-b px-4 text-sm text-muted-foreground @md:gap-6">
          <span className={skipLinkStyles + " pointer-events-none absolute left-3 top-1.5 z-10 scale-90 shadow-md"} aria-hidden>
            Skip to content <CornerDownLeft className="size-3.5 opacity-60" />
          </span>
          <span className="ml-auto hidden @md:inline">Products</span>
          <span className="ml-auto @md:ml-0">Pricing</span>
          <span>Docs</span>
        </div>
        <main id="skip-demo-main" className="p-6 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <div className="font-medium text-foreground">Main content</div>
          The skip link lets keyboard users jump past repeated navigation straight here.
        </main>
      </div>
      <p className="text-sm text-muted-foreground">
        Click the page background and press <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">Tab</kbd> to reveal the real one (top-left).
      </p>
    </div>
  )
}
`;export{e as default};