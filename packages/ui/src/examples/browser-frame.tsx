// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { BrowserFrame } from "@/components/ui/browser-frame"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Browser Frame",
  description: "Browser window chrome with traffic lights, tabs and a URL bar that frames any content as a web page.",
  category: "Media",
  tags: ["browser", "mockup", "window", "chrome", "safari", "frame", "screenshot"],
  agent: "Props: url, tabs (string[]; first active), activeTab, variant ('chrome'|'safari'), contentClassName. Children are the page: a CSS mockup of your app. Use DeviceFrame for phones and laptops.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl items-start gap-6 @2xl:grid-cols-[1.4fr_1fr]">
      <BrowserFrame url="app.orbit.dev/deploys" tabs={["Deploys · Orbit", "Pull request #482", "Docs"]}>
        <div className="flex h-60 flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold tracking-tight">Deploys</p>
            <span className="rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground">New deploy</span>
          </div>
          {[
            ["main · a3f9c21", "Ready", "2m ago", "bg-success"],
            ["feat/billing · 7d10e4b", "Building", "just now", "bg-warning"],
            ["main · 19be0a6", "Ready", "1h ago", "bg-success"],
            ["fix/auth · c02e9f1", "Failed", "3h ago", "bg-destructive"],
          ].map(([ref, status, when, dot]) => (
            <div key={ref} className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-xs">
              <span className={`size-2 rounded-full ${dot}`} />
              <span className="font-mono">{ref}</span>
              <span className="text-muted-foreground">{status}</span>
              <span className="ml-auto text-muted-foreground">{when}</span>
            </div>
          ))}
        </div>
      </BrowserFrame>
      <BrowserFrame url="fieldnote.so" variant="safari">
        <div className="relative flex h-60 flex-col items-center justify-center gap-2 overflow-hidden p-6 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-from/15 via-transparent to-brand-to/15" />
          <p className="relative font-display text-3xl leading-none tracking-tight">Notes that write back.</p>
          <p className="relative text-xs text-muted-foreground">Capture, link and summarise everything your team learns.</p>
          <span className="relative mt-2 rounded-full bg-foreground px-3 py-1.5 text-[11px] font-medium text-background">Start free</span>
        </div>
      </BrowserFrame>
    </div>
  )
}
