var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Mail, Rss } from "@/components/ui/icons"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Footer: centered with socials",
  description: "A centered footer with a brand mark, one-line mission, a row of circular social buttons, inline links and a soft gradient horizon.",
  category: "Marketing",
  tags: ["footer", "centered", "social", "icons", "community"],
  agent: "Use for consumer apps, communities and open-source projects. Edit SOCIALS and LINKS; social buttons need real hrefs.",
  height: 440,
} satisfies Meta

function YouTubeIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15V9l5.8 3-5.8 3Z" /></svg>
}

const SOCIALS = [
  { label: "X", icon: XIcon },
  { label: "GitHub", icon: GitHubIcon },
  { label: "YouTube", icon: YouTubeIcon },
  { label: "LinkedIn", icon: LinkedInIcon },
  { label: "RSS", icon: Rss },
  { label: "Email", icon: Mail },
]

const LINKS = ["About", "Blog", "Roadmap", "Brand kit", "Privacy", "Terms"]

export default function FooterCenteredSocial() {
  return (
    <footer className="relative isolate overflow-hidden bg-background">
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-64 bg-[radial-gradient(ellipse_60%_100%_at_50%_100%,color-mix(in_oklch,var(--color-primary)_14%,transparent),transparent)]" />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-20">
        <a href="#" onClick={go("/")} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
            <circle cx="16" cy="16" r="15" className="fill-primary" />
            <path d="M8 19c3-6 6-6 8-2s5 4 8-2" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          Meadow
        </a>
        <p className="mt-4 max-w-md text-balance text-muted-foreground">The calm, open-source alternative to doomscrolling. Follow people, not algorithms.</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {SOCIALS.map(({ label, icon: Icon }) => (
            <li key={label}>
              <a href="#" onClick={go(label === "RSS" ? "/feed.xml" : label === "Email" ? "a new email to Meadow" : \`Meadow on \${label}\`)} aria-label={label} className="grid size-11 place-items-center rounded-full border bg-card text-muted-foreground shadow-xs outline-none transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring">
                <Icon className="size-4" />
              </a>
            </li>
          ))}
        </ul>
        <nav aria-label="Footer" className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {LINKS.map((l) => <a key={l} href="#" onClick={go(path(l))} className="text-muted-foreground transition-colors hover:text-foreground">{l}</a>)}
        </nav>
        <p className="mt-8 text-xs text-muted-foreground">© 2026 Meadow Social e.V. · Made with care in Berlin · AGPL licensed</p>
      </div>
      <Toaster />
    </footer>
  )
}

/** Demo: links say where they would go. Swap href="#" for your real routes. */
function go(to: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    toast(\`Would open \${to}\`)
  }
}
const path = (label: string) => "/" + label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
`;export{e as default};