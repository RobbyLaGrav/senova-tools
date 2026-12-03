var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ThemeToggle, ThemeToggleButton, type Theme } from "@/components/ui/theme-toggle"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Theme Toggle",
  description: "Light, dark and system switch with an animated thumb, plus an icon-only sun/moon button.",
  category: "Actions",
  tags: ["dark mode", "theme", "appearance", "light", "system", "color scheme"],
  agent: "Use ThemeToggle in settings or footers (showLabels for settings pages), ThemeToggleButton in compact headers. Both toggle the 'dark' class on <html> inside handlers; persist with onThemeChange. Controlled via theme / onThemeChange.",
} satisfies Meta

export default function Example() {
  // One shared choice, so every toggle on the page shows the same theme (including "system").
  const [theme, setTheme] = React.useState<Theme>("system")
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex w-full max-w-md items-center justify-between gap-6 rounded-xl border bg-card p-5 shadow-xs">
        <div>
          <p className="text-sm font-medium">Appearance</p>
          <p className="text-xs text-muted-foreground">Choose how Halcyon looks on this device.</p>
        </div>
        <ThemeToggle showLabels size="sm" theme={theme} onThemeChange={setTheme} />
      </div>
      <div className="flex items-center gap-6">
        <ThemeToggle theme={theme} onThemeChange={setTheme} />
        <ThemeToggleButton onThemeChange={setTheme} />
        <ThemeToggleButton size="sm" onThemeChange={setTheme} />
      </div>
    </div>
  )
}
`;export{e as default};