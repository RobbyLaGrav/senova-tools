var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, ListBox, ListBoxItem, Popover, Select, SelectValue, ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components"
import { Check, ChevronsUpDown, Globe, Monitor, Moon, Sun } from "@/components/ui/icons"
import { GitHubIcon, XIcon } from "@/components/ui/brand-icons"
import { popoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "Footer: dark with preferences",
  description: "A dark developer-platform footer with link columns, a language picker, a system/light/dark theme switch and a mono-styled bottom bar.",
  category: "Marketing",
  tags: ["footer", "dark", "language", "theme switcher", "developer", "links"],
  agent: "Use on developer/infra sites. Always dark (scoped .dark tokens, including the picker popover). Wire LANGUAGES and the theme switch to your i18n/theme state.",
  height: 380,
} satisfies Meta

const COLUMNS = [
  { title: "Platform", links: ["Compute", "Storage", "Inference", "Networking", "Pricing"] },
  { title: "Developers", links: ["Documentation", "CLI", "API status", "SDKs", "Templates"] },
  { title: "Company", links: ["Blog", "Customers", "Careers", "Security", "Contact"] },
]

const LANGUAGES = [
  { id: "en", name: "English" },
  { id: "de", name: "Deutsch" },
  { id: "fr", name: "Français" },
  { id: "ja", name: "日本語" },
  { id: "pt", name: "Português" },
]

const THEMES = [
  { id: "system", icon: Monitor, label: "System theme" },
  { id: "light", icon: Sun, label: "Light theme" },
  { id: "dark", icon: Moon, label: "Dark theme" },
]

export default function FooterDark() {
  const [lang, setLang] = React.useState<Key>("en")
  const [theme, setTheme] = React.useState<Key>("dark")

  return (
    <footer className="dark border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-16 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.3fr_2fr]">
          <div className="flex flex-col gap-6">
            <a href="#" onClick={go("/")} className="flex items-center gap-2.5 font-mono text-sm font-semibold uppercase tracking-[0.2em]">
              <span className="grid size-7 place-items-center rounded-md border border-border bg-card">
                <span className="size-2.5 rotate-45 bg-primary" />
              </span>
              Cortex
            </a>
            <p className="max-w-xs text-sm text-muted-foreground">Serverless GPUs for teams who ship models, not tickets.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Select aria-label="Language" selectedKey={lang} onSelectionChange={(k) => k != null && setLang(k)} className="w-40">
                <AriaButton className="flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                  <Globe className="size-4 text-muted-foreground" />
                  <SelectValue className="flex-1 truncate text-left">{({ selectedText }) => selectedText}</SelectValue>
                  <ChevronsUpDown className="size-3.5 text-muted-foreground" />
                </AriaButton>
                <Popover offset={6} className={cn("dark min-w-[var(--trigger-width)] p-1", popoverSurface, "border-border")}>
                  <ListBox items={LANGUAGES} className="outline-none">
                    {(l) => (
                      <ListBoxItem id={l.id} textValue={l.name} className={cn(itemStyles, "group")}>
                        <span className="flex-1">{l.name}</span>
                        <Check className="size-4 opacity-0 group-data-[selected]:opacity-100" />
                      </ListBoxItem>
                    )}
                  </ListBox>
                </Popover>
              </Select>
              <ToggleButtonGroup
                aria-label="Theme"
                selectionMode="single"
                disallowEmptySelection
                selectedKeys={[theme]}
                onSelectionChange={(keys) => { const k = [...keys][0]; if (k) setTheme(k) }}
                className="flex rounded-lg border border-border bg-card p-0.5"
              >
                {THEMES.map(({ id, icon: Icon, label }) => (
                  <ToggleButton key={id} id={id} aria-label={label} className="grid size-8 place-items-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:text-foreground data-[selected]:bg-accent data-[selected]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    <Icon className="size-4" />
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{c.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {c.links.map((l) => <li key={l}><a href="#" onClick={go(path(l))} className="text-foreground/80 transition-colors hover:text-foreground">{l}</a></li>)}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-6 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Cortex Compute, Inc. · SOC 2 Type II</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-success" /> us-east · eu-west · ap-south</span>
            <a href="#" onClick={go("Cortex on GitHub")} aria-label="GitHub" className="hover:text-foreground"><GitHubIcon className="size-4" /></a>
            <a href="#" onClick={go("Cortex on X")} aria-label="X" className="hover:text-foreground"><XIcon className="size-4" /></a>
          </div>
        </div>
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