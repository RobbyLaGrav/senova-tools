var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Radio, RadioGroup, type Color } from "react-aria-components"
import { Check, Inbox, LayoutDashboard, Monitor, Moon, Search, Settings, Sun, Users } from "@/components/ui/icons"
import { ColorSwatchPicker, ColorSwatchPickerItem } from "@/components/ui/color-swatch-picker"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: appearance with live preview",
  description: "Appearance settings: light/dark/system theme cards with miniature UI previews, accent colour swatches, density and font size controls, and a live app preview that updates as you change them.",
  category: "Settings",
  tags: ["settings", "appearance", "theme", "dark mode", "accent color", "density", "preview"],
  agent: "Use at /settings/appearance. Persist mode/accent/density/fontSize and apply them app-wide (toggle the \`dark\` class, set --primary, adjust spacing). The preview applies them locally so users see the result first.",
  height: 880,
} satisfies Meta

type Mode = "light" | "dark" | "system"

const ACCENTS = [
  { name: "Ember", hex: "#E8590C" },
  { name: "Iris", hex: "#6D5AE6" },
  { name: "Ocean", hex: "#0B7BD9" },
  { name: "Forest", hex: "#16884A" },
  { name: "Rose", hex: "#D6336C" },
  { name: "Graphite", hex: "#3F3F46" },
]

function MiniUI({ dark }: { dark: boolean }) {
  return (
    <div className={cn("flex h-20 overflow-hidden rounded-md border", dark ? "dark" : "light")}>
      <div className="w-1/3 space-y-1 bg-sidebar p-1.5">
        <div className="h-1.5 w-3/4 rounded bg-foreground/30" />
        <div className="h-1.5 w-full rounded bg-primary/70" />
        <div className="h-1.5 w-2/3 rounded bg-foreground/15" />
        <div className="h-1.5 w-3/4 rounded bg-foreground/15" />
      </div>
      <div className="flex-1 space-y-1.5 bg-background p-1.5">
        <div className="h-2 w-1/2 rounded bg-foreground/40" />
        <div className="h-8 rounded border bg-card" />
        <div className="h-1.5 w-2/3 rounded bg-foreground/15" />
      </div>
    </div>
  )
}

export default function SettingsAppearance() {
  const [mode, setMode] = React.useState<Mode>("system")
  const [accent, setAccent] = React.useState(ACCENTS[0].hex)
  const [density, setDensity] = React.useState("comfortable")
  const [fontSize, setFontSize] = React.useState(14)
  const [reduceMotion, setReduceMotion] = React.useState(false)
  const [systemDark, setSystemDark] = React.useState(false)
  React.useEffect(() => {
    const m = window.matchMedia("(prefers-color-scheme: dark)")
    setSystemDark(m.matches)
    const on = () => setSystemDark(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [])
  const previewDark = mode === "dark" || (mode === "system" && systemDark)
  const row = density === "compact" ? "h-7" : density === "spacious" ? "h-11" : "h-9"

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto grid max-w-6xl gap-8 p-4 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex min-w-0 flex-col gap-8">
          <header>
            <h1 className="text-2xl font-semibold tracking-tight">Appearance</h1>
            <p className="mt-1 text-sm text-muted-foreground">Make Orbit yours. These settings apply to this device only.</p>
          </header>

          <section>
            <h2 className="text-sm font-semibold">Theme</h2>
            <RadioGroup aria-label="Theme" value={mode} onChange={(v) => setMode(v as Mode)} className="mt-3 grid grid-cols-3 gap-3">
              {([
                { id: "light", label: "Light", icon: <Sun className="size-3.5" /> },
                { id: "dark", label: "Dark", icon: <Moon className="size-3.5" /> },
                { id: "system", label: "System", icon: <Monitor className="size-3.5" /> },
              ] as const).map((o) => (
                <Radio
                  key={o.id}
                  value={o.id}
                  className="group relative flex cursor-default flex-col gap-2 rounded-xl border bg-card p-2 outline-none transition-[border-color,box-shadow] data-[hovered]:border-foreground/25 data-[selected]:border-primary data-[selected]:ring-2 data-[selected]:ring-primary/20 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                >
                  {o.id === "system" ? (
                    <div className="relative">
                      <MiniUI dark={false} />
                      <div className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]"><MiniUI dark /></div>
                    </div>
                  ) : (
                    <MiniUI dark={o.id === "dark"} />
                  )}
                  <span className="flex items-center gap-1.5 px-1 text-xs font-medium">{o.icon}{o.label}</span>
                  <span className="absolute right-3 top-3 hidden size-4 items-center justify-center rounded-full bg-primary text-primary-foreground group-data-[selected]:flex"><Check className="size-2.5" strokeWidth={3} /></span>
                </Radio>
              ))}
            </RadioGroup>
          </section>

          <section>
            <h2 className="text-sm font-semibold">Accent colour</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Used for buttons, links, focus rings and selected states.</p>
            <ColorSwatchPicker aria-label="Accent colour" value={accent} onChange={(c: Color) => setAccent(c.toString("hex"))} className="mt-3 gap-3" size="lg">
              {ACCENTS.map((a) => <ColorSwatchPickerItem key={a.hex} color={a.hex} colorName={a.name} />)}
            </ColorSwatchPicker>
            <p className="mt-2 text-xs text-muted-foreground">{ACCENTS.find((a) => a.hex.toLowerCase() === accent.toLowerCase())?.name ?? "Custom"}</p>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold">Density</h2>
              <SegmentedControl aria-label="Density" value={density} onChange={setDensity} className="mt-3" fullWidth>
                <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
                <SegmentedControlItem value="comfortable">Default</SegmentedControlItem>
                <SegmentedControlItem value="spacious">Roomy</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <Slider label="Font size" value={fontSize} onChange={(v) => setFontSize(v as number)} minValue={12} maxValue={18} step={1} formatValue={(v) => \`\${v}px\`} />
          </section>

          <section className="rounded-xl border p-4">
            <Switch labelPosition="start" isSelected={reduceMotion} onChange={setReduceMotion} description="Turn off animated transitions and parallax.">Reduce motion</Switch>
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-8 lg:self-start">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Live preview</p>
          <div
            className={cn("overflow-hidden rounded-2xl border bg-background text-foreground shadow-xl", previewDark ? "dark" : "light", !reduceMotion && "transition-colors duration-300")}
            style={{ "--primary": accent, "--ring": \`\${accent}66\`, fontSize } as React.CSSProperties}
          >
            <div className="flex">
              <div className="hidden w-40 shrink-0 flex-col gap-1 border-r bg-sidebar p-3 sm:flex">
                <div className="mb-2 flex items-center gap-2 text-[0.9em] font-semibold"><span className="size-5 rounded-md bg-primary" /> Orbit</div>
                {[{ i: <LayoutDashboard />, l: "Home", a: true }, { i: <Inbox />, l: "Inbox" }, { i: <Users />, l: "Team" }, { i: <Settings />, l: "Settings" }].map((n) => (
                  <div key={n.l} className={cn("flex items-center gap-2 rounded-md px-2 text-[0.85em] [&_svg]:size-[1em]", row, n.a ? "bg-sidebar-accent font-medium [&_svg]:text-primary" : "text-muted-foreground")}>{n.i}{n.l}</div>
                ))}
              </div>
              <div className="min-w-0 flex-1 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold tracking-tight" style={{ fontSize: "1.15em" }}>Inbox</p>
                  <div className="flex h-8 items-center gap-1.5 rounded-lg border bg-muted/40 px-2 text-[0.8em] text-muted-foreground"><Search className="size-[1em]" /> Search</div>
                </div>
                <ul className="mt-3 divide-y rounded-lg border">
                  {["Q1 planning notes", "Design review: onboarding", "Invoice #2041 paid", "New comment from Ava"].map((t, i) => (
                    <li key={t} className={cn("flex items-center gap-2 px-3 text-[0.85em]", row)}>
                      <span className={cn("size-1.5 shrink-0 rounded-full", i < 2 ? "bg-primary" : "bg-transparent")} />
                      <span className="truncate">{t}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm">Primary action</Button>
                  <Button size="sm" variant="outline">Secondary</Button>
                </div>
                <p className="mt-3 text-[0.8em] text-muted-foreground">Read the <span className="text-primary underline underline-offset-2">keyboard shortcuts</span> guide.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};