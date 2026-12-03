var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ChevronLeft, ChevronRight, Lock, Plus, RotateCw, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface BrowserFrameProps extends React.ComponentProps<"div"> {
  /** Address shown in the URL bar. */
  url?: string
  /** Tab titles; the first is active. Omit for a single-row compact frame. */
  tabs?: string[]
  /** Index of the active tab. Default 0. */
  activeTab?: number
  /** "safari" style (centred URL, no tabs row) or "chrome" style (tabs above the bar). Default chrome when tabs are given. */
  variant?: "chrome" | "safari"
  /** Class for the content viewport. */
  contentClassName?: string
}

function TrafficLights() {
  return (
    <div aria-hidden className="flex shrink-0 items-center gap-2">
      <span className="size-3 rounded-full bg-destructive/90 ring-1 ring-black/10" />
      <span className="size-3 rounded-full bg-warning ring-1 ring-black/10" />
      <span className="size-3 rounded-full bg-success ring-1 ring-black/10" />
    </div>
  )
}

/**
 * Browser window chrome (traffic lights, tabs, URL bar) that wraps any children as the page. Decorative: the chrome is aria-hidden.
 * Use to frame product screenshots or CSS mockups in marketing sections.
 */
export function BrowserFrame({ url = "senova.app", tabs, activeTab = 0, variant, contentClassName, className, children, ...props }: BrowserFrameProps) {
  const style = variant ?? (tabs?.length ? "chrome" : "safari")
  const urlBar = (
    <div className={cn("flex h-7 min-w-0 items-center gap-1.5 rounded-md bg-background/80 px-2.5 text-xs text-muted-foreground ring-1 ring-border", style === "safari" ? "mx-auto w-full max-w-md justify-center" : "flex-1")}>
      <Lock className="size-3 shrink-0" />
      <span className="truncate">{url}</span>
    </div>
  )
  return (
    <div {...props} className={cn("@container flex w-full flex-col overflow-hidden rounded-xl border bg-card shadow-lg", className)}>
      <div aria-hidden className="border-b bg-muted/70">
        {style === "chrome" && tabs?.length ? (
          <>
            <div className="flex items-end gap-1 px-3 pt-2.5">
              <div className="mb-2.5 mr-3">
                <TrafficLights />
              </div>
              {tabs.map((t, i) => (
                <div
                  key={i}
                  className={cn(
                    "relative flex h-8 min-w-0 max-w-48 flex-1 items-center gap-2 rounded-t-lg px-3 text-xs",
                    i === activeTab ? "bg-card text-foreground shadow-[0_-1px_0_var(--color-border)]" : "text-muted-foreground",
                  )}
                >
                  <span className={cn("size-3 shrink-0 rounded-sm", i === activeTab ? "bg-gradient-to-br from-brand-from to-brand-to" : "bg-foreground/15")} />
                  <span className="truncate">{t}</span>
                  <X className="ml-auto size-3 shrink-0 opacity-60" />
                </div>
              ))}
              <Plus className="mb-2 ml-1 size-3.5 shrink-0 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-3 bg-card px-3 py-1.5">
              <div className="flex items-center gap-2 text-muted-foreground">
                <ChevronLeft className="size-4" />
                <ChevronRight className="size-4 opacity-40" />
                <RotateCw className="size-3.5" />
              </div>
              {urlBar}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-4 px-3 py-2">
            <TrafficLights />
            <div className="hidden items-center gap-2 text-muted-foreground @md:flex">
              <ChevronLeft className="size-4" />
              <ChevronRight className="size-4 opacity-40" />
            </div>
            {urlBar}
            <div className="hidden w-[68px] @md:block" />
          </div>
        )}
      </div>
      <div className={cn("relative min-h-0 flex-1 bg-background", contentClassName)}>{children}</div>
    </div>
  )
}
`;export{e as default};