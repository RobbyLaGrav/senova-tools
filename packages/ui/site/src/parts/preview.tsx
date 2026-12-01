// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { highlight } from "sugar-high"
import { Check, Copy } from "@/components/ui/icons"
import type { Entry } from "@site/registry"
import { cn } from "@/lib/utils"

const STALE = /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload/i

/** After a deploy, an open tab still asks for the old chunk names. Reload once (per 30 s) to pick up the new build. */
export function reloadForNewBuild(): boolean {
  try {
    const last = Number(sessionStorage.getItem("senova-reload") ?? 0)
    if (Date.now() - last < 30_000) return false
    sessionStorage.setItem("senova-reload", String(Date.now()))
  } catch { /* storage blocked: still reload once */ }
  location.reload()
  return true
}

/** Load a chunk, retrying once (a flaky network), then reloading the page if the build changed under us. */
function withRetry<T>(load: () => Promise<T>): () => Promise<T> {
  return () => load().catch((err) => new Promise<T>((resolve, reject) => setTimeout(() => load().then(resolve, (e) => {
    if (STALE.test(String(e?.message ?? e)) && reloadForNewBuild()) return
    reject(e ?? err)
  }), 600)))
}

const lazyCache = new Map<string, React.LazyExoticComponent<React.ComponentType>>()
export function lazyOf(e: Entry) {
  const key = e.kind + ":" + e.slug
  if (!lazyCache.has(key)) lazyCache.set(key, React.lazy(withRetry(e.load)))
  return lazyCache.get(key)!
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode; name?: string }, { error: Error | null }> {
  override state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  override componentDidCatch(error: Error) { console.error("[preview-error]", this.props.name, error) }
  override render() {
    const error = this.state.error
    if (error) {
      // A stale build is not a bug in the component: say so plainly and offer the fix.
      if (STALE.test(error.message)) return (
        <div className="flex flex-col items-center gap-2 rounded-lg border bg-muted/40 p-4 text-center text-sm text-muted-foreground">
          The site was just updated.
          <button type="button" onClick={() => location.reload()} className="rounded-md border bg-background px-3 py-1 text-xs font-medium text-foreground hover:bg-accent">Reload to see this preview</button>
        </div>
      )
      return <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 font-mono text-xs text-destructive">Preview failed: {error.message}</div>
    }
    return this.props.children
  }
}

export function Render({ entry }: { entry: Entry }) {
  const C = lazyOf(entry)
  return (
    <ErrorBoundary name={entry.slug}>
      <React.Suspense fallback={<div className="h-24 w-full animate-pulse-soft rounded-lg bg-muted" />}>
        <C />
      </React.Suspense>
    </ErrorBoundary>
  )
}

export function useRaw(load: (() => Promise<string>) | undefined) {
  const [code, setCode] = React.useState<string>("")
  React.useEffect(() => { let on = true; load?.().then((c) => on && setCode(c)); return () => { on = false } }, [load])
  return code
}

export function stripHeader(code: string) {
  return code.replace(/^\/\/ SPDX[^\n]*\n\/\/ Copyright[^\n]*\n(\/\/[^\n]*\n)*\n?/, "")
}

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [done, setDone] = React.useState(false)
  return (
    <button type="button" aria-label="Copy" className={cn("inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground", className)}
      onClick={() => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400) }}>
      {done ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
    </button>
  )
}

export function Code({ code, className, title, lang }: { code: string; className?: string; title?: string; lang?: string }) {
  const html = React.useMemo(() => (lang === "text" ? code.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!) : highlight(code)), [code, lang])
  return (
    <div className={cn("group relative overflow-hidden rounded-xl border bg-muted/40", className)}>
      {title ? <div className="flex items-center justify-between border-b px-4 py-2 font-mono text-xs text-muted-foreground"><span>{title}</span><CopyButton text={code} /></div> : <CopyButton text={code} className="absolute right-2 top-2 z-10 bg-background/80 opacity-0 backdrop-blur group-hover:opacity-100" />}
      <pre className="sh-code max-h-[560px] overflow-auto overscroll-contain p-4 text-[12.5px] leading-relaxed"><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
    </div>
  )
}

/**
 * Fits a preview inside its frame. "contain": scale down (never up) to fit both width and height of a fixed box,
 * centred. "width": scale down only if the content is wider than the frame, and let the frame grow to the scaled
 * height, so nothing is ever cut off or scrolls sideways.
 */
/** Narrowest width a preview is ever laid out at; narrower boxes get a scaled-down copy instead of a squeezed one. */
export const MIN_LAYOUT_WIDTH = 360

/**
 * Scales content into a box. `contain` fits both ways; `width` fits the width and grows in height. With `minScale`,
 * contain never shrinks below that scale: tall content is then shown from the top (cropped at the bottom, `cropped`
 * tells the caller so it can fade the edge) instead of becoming an unreadable sliver.
 */
export function Fit({ children, mode = "contain", className, minHeight = 0, minLayoutWidth = MIN_LAYOUT_WIDTH, minScale = 0, onCropChange }: { children: React.ReactNode; mode?: "contain" | "width"; className?: string; minHeight?: number; minLayoutWidth?: number; minScale?: number; onCropChange?: (cropped: boolean) => void }) {
  const outer = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState({ s: 1, x: 0, y: 0, h: 0, w: 0 })
  const onCrop = React.useRef(onCropChange)
  const lastCrop = React.useRef<boolean | null>(null)
  onCrop.current = onCropChange
  React.useLayoutEffect(() => {
    const o = outer.current, i = inner.current
    if (!o || !i) return
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const cw = o.clientWidth, ch = o.clientHeight
        // Lay the content out at least minLayoutWidth wide, then scale it down to the box.
        const w = Math.max(cw, minLayoutWidth)
        if (i.style.width !== `${w}px`) { i.style.width = `${w}px`; measure(); return }
        const sw = Math.max(i.scrollWidth, 1), sh = Math.max(i.scrollHeight, 1)
        if (mode === "width") {
          const s = Math.min(1, cw / sw)
          setBox({ s, x: (cw - sw * s) / 2, y: 0, h: Math.max(minHeight, sh * s), w })
        } else {
          const fitBoth = Math.min(1, cw / sw, ch / sh)
          const s = Math.min(Math.min(1, cw / sw), Math.max(fitBoth, minScale))
          const cropped = sh * s > ch + 1
          if (lastCrop.current !== cropped) { lastCrop.current = cropped; onCrop.current?.(cropped) }
          setBox({ s, x: (cw - sw * s) / 2, y: cropped ? 0 : (ch - sh * s) / 2, h: 0, w })
        }
      })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(o); ro.observe(i)
    const mo = new MutationObserver(measure)
    mo.observe(i, { childList: true, subtree: true })
    measure()
    return () => { ro.disconnect(); mo.disconnect(); cancelAnimationFrame(raf) }
  }, [mode, minHeight, minLayoutWidth, minScale])
  return (
    <div ref={outer} className={cn("relative overflow-hidden", className)} style={mode === "width" ? { height: box.h || undefined, minHeight } : undefined}>
      <div ref={inner} className={cn("absolute left-0 top-0", mode === "contain" && "flex min-h-full items-center justify-center")} style={{ transform: `translate(${box.x}px, ${box.y}px) scale(${box.s})`, transformOrigin: "0 0" }}>
        {children}
      </div>
    </div>
  )
}
