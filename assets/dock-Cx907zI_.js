var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Calendar, Camera, Compass, FileText, Folder, Mail, MessageCircle, Music, Settings, Trash2 } from "@/components/ui/icons"
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Dock",
  description: "A macOS-style dock with smooth cosine magnification near the pointer, tooltips, running indicators, badges and arrow-key navigation.",
  category: "Navigation",
  tags: ["dock", "macos", "magnification", "launcher", "app bar", "icons"],
  agent: "Use for playful launchers, portfolio sites and desktop-like shells. <Dock size magnification distance> > <DockItem label isActive badge onPress|href> with an icon tile as children; <DockSeparator> between groups. Magnification only applies to mouse pointers and respects reduced motion. For app navigation prefer Sidebar or NavRail.",
} satisfies Meta

const APPS = [
  { id: "finder", label: "Finder", icon: Folder, tile: "from-chart-2 to-info" },
  { id: "safari", label: "Browser", icon: Compass, tile: "from-chart-3 to-chart-2" },
  { id: "mail", label: "Mail", icon: Mail, tile: "from-info to-chart-5", badge: 3 },
  { id: "messages", label: "Messages", icon: MessageCircle, tile: "from-success/80 to-success" },
  { id: "calendar", label: "Calendar", icon: Calendar, tile: "from-brand-from to-destructive" },
  { id: "photos", label: "Photos", icon: Camera, tile: "from-chart-4 to-chart-1" },
  { id: "music", label: "Music", icon: Music, tile: "from-brand-to to-chart-5" },
  { id: "notes", label: "Notes", icon: FileText, tile: "from-warning/80 to-chart-4" },
]

export default function Example() {
  const [running, setRunning] = React.useState(new Set(["finder", "mail", "messages"]))
  const open = (id: string) => setRunning((s) => new Set(s).add(id))
  // On a narrow preview the full dock doesn't fit: show smaller tiles and the first five apps, like a phone-width dock.
  const box = React.useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 560))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const apps = narrow ? APPS.slice(0, 5) : APPS
  return (
    <div ref={box} className="relative flex h-[300px] w-full max-w-4xl items-end justify-center overflow-hidden rounded-2xl border bg-gradient-to-br from-brand-from/30 via-chart-5/20 to-chart-2/30 pb-4">
      <div className="absolute left-6 top-5 text-sm font-medium text-foreground/70">Hover the dock · click an app to launch it</div>
      <Dock size={narrow ? 30 : 44} magnification={narrow ? 48 : 72}>
        {apps.map(({ id, label, icon: Icon, tile, badge }) => (
          <DockItem key={id} label={label} isActive={running.has(id)} badge={badge} onPress={() => open(id)} className={\`bg-gradient-to-br \${tile} text-white shadow-md\`}>
            <Icon />
          </DockItem>
        ))}
        <DockSeparator />
        <DockItem label="Settings" onPress={() => open("settings")} isActive={running.has("settings")} className="bg-gradient-to-br from-muted-foreground/70 to-muted-foreground text-white shadow-md">
          <Settings />
        </DockItem>
        <DockItem label="Trash" onPress={() => setRunning(new Set())} className="bg-background/80 text-muted-foreground shadow-md ring-1 ring-border">
          <Trash2 />
        </DockItem>
      </Dock>
    </div>
  )
}
`;export{e as default};