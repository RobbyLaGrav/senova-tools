var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Monitor, Moon, Smartphone, Tablet, Zap } from "@/components/ui/icons"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useMediaQuery",
  description: "Subscribe to any CSS media query from React, SSR-safe and in sync with resizes and OS settings.",
  category: "Hooks",
  tags: ["responsive", "breakpoint", "matchMedia", "dark mode", "reduced motion", "hook"],
  agent: "const isDesktop = useMediaQuery('(min-width: 1024px)'). Second argument is the SSR/default value. Prefer CSS (Tailwind breakpoints) for pure styling; use this when behaviour changes (drawer vs dialog). usePrefersReducedMotion() is exported too.",
} satisfies Meta

function Row({ label, query, icon: Icon }: { label: string; query: string; icon: typeof Monitor }) {
  const on = useMediaQuery(query)
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Icon className={cn("size-4 shrink-0", on ? "text-primary" : "text-muted-foreground")} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="font-mono text-xs break-words text-muted-foreground">{query}</p>
      </div>
      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", on ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>{on ? "matches" : "no"}</span>
    </div>
  )
}

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <div className="divide-y rounded-xl border bg-card shadow-xs">
        <Row label="Phone" query="(max-width: 639px)" icon={Smartphone} />
        <Row label="Tablet" query="(min-width: 640px) and (max-width: 1023px)" icon={Tablet} />
        <Row label="Desktop" query="(min-width: 1024px)" icon={Monitor} />
        <Row label="Prefers dark" query="(prefers-color-scheme: dark)" icon={Moon} />
        <Row label="Reduced motion" query="(prefers-reduced-motion: reduce)" icon={Zap} />
      </div>
      <p className="mt-3 text-center text-sm text-muted-foreground">Resize the window or change your OS appearance.</p>
    </div>
  )
}
`;export{e as default};