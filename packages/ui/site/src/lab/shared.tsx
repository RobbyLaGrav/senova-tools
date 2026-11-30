// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Local redesign lab: shared pieces for the three site directions (not linked from the live site).
import * as React from "react"
import { components, blocks, type Entry } from "@site/registry"
import { Render, Fit } from "@site/parts/preview"
import { withBase } from "@site/router"
import { icons } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const COUNTS = {
  components: components.filter((c) => c.meta.category !== "Hooks").length,
  blocks: blocks.filter((b) => b.meta.category !== "Templates").length,
  templates: blocks.filter((b) => b.meta.category === "Templates").length,
  icons: Object.keys(icons).length,
}
export const comp = (slug: string) => components.find((c) => c.slug === slug)
export const block = (slug: string) => blocks.find((b) => b.slug === slug)

/** A real, interactive component example scaled to fit its box. */
export function Live({ slug, className, mode = "contain", minScale = 0.5, inert = false }: { slug: string; className?: string; mode?: "contain" | "width"; minScale?: number; inert?: boolean }) {
  const e = comp(slug)
  if (!e) return null
  return (
    <div className={cn("relative overflow-hidden", className)} inert={inert || undefined}>
      <Fit className="size-full" mode={mode} minScale={minScale}><div className="@container flex w-full justify-center p-1"><Render entry={e} /></div></Fit>
    </div>
  )
}

/** A whole block or template, rendered live in a frame and scaled down like a screenshot. */
export function Screen({ slug, scale = 0.5, className, interactive = false }: { slug: string; scale?: number; className?: string; interactive?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    const io = new IntersectionObserver(([x]) => { if (x?.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: "300px" })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  const e = block(slug)
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-muted/40", className)}>
      {on && e ? (
        <iframe
          title={e.meta.title}
          src={withBase(`/view/blocks/${slug}`)}
          tabIndex={interactive ? 0 : -1}
          className={cn("absolute left-0 top-0 origin-top-left border-0", !interactive && "pointer-events-none")}
          style={{ width: `${100 / scale}%`, height: `${100 / scale}%`, transform: `scale(${scale})` }}
        />
      ) : null}
    </div>
  )
}

export function useTyped(text: string, speed = 32) {
  const [n, setN] = React.useState(0)
  React.useEffect(() => { setN(0) }, [text])
  React.useEffect(() => {
    if (n >= text.length) return
    const t = setTimeout(() => setN(n + 1), speed)
    return () => clearTimeout(t)
  }, [n, text, speed])
  return text.slice(0, n)
}

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <defs><linearGradient id="lab-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--brand-from)" /><stop offset="1" stopColor="var(--brand-to)" /></linearGradient></defs>
      <rect width="32" height="32" rx="9" fill="url(#lab-mark)" />
      <path d="M21 10.5c-1.2-1-2.9-1.5-4.6-1.5-3 0-5.1 1.6-5.1 3.9 0 4.9 9.6 3 9.6 6.6 0 1.4-1.5 2.5-3.9 2.5-1.9 0-3.6-.7-4.9-1.9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

export type { Entry }
