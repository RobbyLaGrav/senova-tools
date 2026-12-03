var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Bot, Layers, Shield, Zap } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { CursorGlow } from "@/components/ui/cursor-glow"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Cursor Glow",
  description: "A soft radial glow that follows the cursor inside a region, blending behind and over its content.",
  category: "Signature",
  tags: ["glow", "spotlight", "cursor", "hover", "radial gradient", "feature grid", "background"],
  agent: "Wrap a section or a feature grid. Props: size (px), color and secondaryColor (tokens), intensity (0-1), layer ('behind' | 'above' | 'both'), smoothing (0-1, how quickly it follows). For a glow per card use SpotlightCard instead.",
} satisfies Meta

const FEATURES = [
  { icon: Zap, title: "Edge cache", text: "Pages served from 280 cities, warm in 40 ms." },
  { icon: Shield, title: "Zero-trust auth", text: "SSO, passkeys and audit logs on every plan." },
  { icon: Bot, title: "Agent ready", text: "Typed actions your assistant can call safely." },
  { icon: Layers, title: "Preview branches", text: "Every pull request gets its own live URL." },
]

export default function Example() {
  const [open, setOpen] = React.useState<string | null>(null)
  return (
    <CursorGlow className="w-full max-w-[860px] rounded-2xl border bg-card shadow-sm" contentClassName="p-8">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="font-hand text-xl text-primary">hover around</p>
          <h3 className="text-3xl font-semibold tracking-tight">Everything Northwind runs on</h3>
        </div>
        <Button variant="outline" size="sm" onPress={() => toast("Opening the platform tour", { description: "Six short chapters, about four minutes." })}>Take the tour</Button>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3">
        {FEATURES.map((f) => (
          <Button
            key={f.title}
            variant="ghost"
            aria-expanded={open === f.title}
            onPress={() => setOpen((o) => (o === f.title ? null : f.title))}
            className="h-auto flex-col items-start gap-1 whitespace-normal rounded-xl border bg-background/50 p-4 text-left font-normal backdrop-blur-sm data-[hovered]:bg-background/70"
          >
            <span className="flex items-center gap-2 text-sm font-medium"><f.icon variant="duotone" className="!size-5 text-primary" /> {f.title}</span>
            <span className="text-sm text-muted-foreground">{f.text}</span>
            {open === f.title ? <span className="animate-fade-in text-xs font-medium text-primary">Included on Team and Enterprise</span> : null}
          </Button>
        ))}
      </div>
      <Toaster />
    </CursorGlow>
  )
}
`;export{e as default};