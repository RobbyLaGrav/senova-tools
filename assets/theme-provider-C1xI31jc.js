var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Laptop, Moon, Sun, TrendingUp } from "@/components/ui/icons"
import { Radio, RadioGroup, ToggleButton, ToggleButtonGroup } from "react-aria-components"
import { ThemeProvider, useThemeMode, type Theme, type ThemeMode } from "@/components/ui/theme-provider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Theme Provider",
  description: "Light, dark and system modes with persistence, plus seven brand themes, through one provider and hook.",
  category: "Utilities",
  tags: ["dark mode", "theme", "color scheme", "provider", "brand", "system preference"],
  agent: "Wrap the app in <ThemeProvider> once and call useThemeMode() for mode/setMode/toggleMode/theme/setTheme. Applies the \`dark\` class and data-theme on <html> (or a wrapper with \`scoped\`). Add <ThemeScript /> in <head> for SSR to avoid a flash.",
} satisfies Meta

const swatch: Record<Theme, string> = {
  senova: "oklch(0.63 0.2 33)", ink: "oklch(0.3 0.01 60)", ocean: "oklch(0.58 0.17 250)", forest: "oklch(0.55 0.13 155)",
  violet: "oklch(0.56 0.22 290)", rose: "oklch(0.6 0.21 5)", amber: "oklch(0.75 0.16 70)",
}

function Controls() {
  const { mode, setMode, resolvedMode, theme, setTheme, themes } = useThemeMode()
  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold">Appearance</p>
          <p className="text-xs text-muted-foreground">Showing {resolvedMode} mode</p>
        </div>
        <ToggleButtonGroup
          aria-label="Colour mode"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[mode]}
          onSelectionChange={(keys) => setMode([...keys][0] as ThemeMode)}
          className="flex rounded-lg border bg-muted/50 p-0.5"
        >
          {([["light", Sun], ["dark", Moon], ["system", Laptop]] as const).map(([m, Icon]) => (
            <ToggleButton
              key={m}
              id={m}
              aria-label={m}
              className="flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium capitalize text-muted-foreground outline-none transition data-[hovered]:text-foreground data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              <Icon className="size-3.5" /> {m}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>
      <RadioGroup aria-label="Brand theme" value={theme} onChange={(v) => setTheme(v as Theme)} orientation="horizontal" className="flex flex-wrap gap-2">
        {themes.map((t) => (
          <Radio
            key={t}
            value={t}
            className="group flex cursor-default items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize outline-none transition data-[hovered]:bg-accent data-[selected]:border-primary data-[selected]:bg-primary/10 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          >
            <span className="size-3 rounded-full ring-1 ring-foreground/10" style={{ background: swatch[t] }} />
            {t}
          </Radio>
        ))}
      </RadioGroup>
      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Monthly revenue</p>
          <Badge variant="success"><TrendingUp /> 12.4%</Badge>
        </div>
        <p className="mt-1 text-3xl font-semibold tracking-tight">$84,210</p>
        <div className="mt-3 flex h-12 items-end gap-1">
          {[40, 55, 35, 60, 72, 50, 80, 68, 90, 76, 95, 88].map((h, i) => (
            <span key={i} className="flex-1 rounded-sm bg-primary/80" style={{ height: \`\${h}%\`, opacity: 0.35 + i * 0.055 }} />
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <Button size="sm" onPress={() => toast.info("Opening the revenue report", { description: "November · $84,210, up 12.4%." })}>View report</Button>
          <Button size="sm" variant="outline" onPress={() => toast.success("revenue-nov.csv exported", { description: "12 months of revenue data." })}>Export</Button>
        </div>
      </div>
    </div>
  )
}

export default function Example() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border shadow-lg">
      <ThemeProvider scoped modeStorageKey="senova-demo-mode" themeStorageKey="senova-demo-theme" defaultMode="system">
        <Controls />
      </ThemeProvider>
      <Toaster />
    </div>
  )
}
`;export{e as default};