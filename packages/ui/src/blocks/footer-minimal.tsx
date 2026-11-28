// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { GitHubIcon, XIcon } from "@/components/ui/brand-icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Footer: minimal",
  description: "A quiet, single-row footer: wordmark, a handful of inline links, socials and copyright, stacking neatly on phones.",
  category: "Marketing",
  tags: ["footer", "minimal", "simple", "one row"],
  agent: "Use for small sites, apps and personal pages. Edit LINKS. Keep it to 4-6 links; use footer-columns for more.",
  height: 260,
} satisfies Meta

const LINKS = ["Manifesto", "Pricing", "Changelog", "Privacy", "Terms"]

export default function FooterMinimal() {
  return (
    <div className="flex min-h-[260px] flex-col justify-end bg-background">
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 sm:px-6 md:flex-row md:justify-between">
          <a href="#" className="flex items-center gap-2 font-display text-2xl tracking-tight">
            <svg viewBox="0 0 24 24" className="size-5 text-primary" aria-hidden><path d="M4 20c4-10 12-14 16-16-2 4-6 12-16 16Z" fill="currentColor" /></svg>
            fieldnote
          </a>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {LINKS.map((l) => <a key={l} href="#" className="transition-colors hover:text-foreground">{l}</a>)}
          </nav>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <a href="#" aria-label="X" className="transition-colors hover:text-foreground"><XIcon className="size-4" /></a>
            <a href="#" aria-label="GitHub" className="transition-colors hover:text-foreground"><GitHubIcon className="size-4" /></a>
            <span className="h-4 w-px bg-border" />
            <span>© 2026</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
