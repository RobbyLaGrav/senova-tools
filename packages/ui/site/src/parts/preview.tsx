// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { highlight } from "sugar-high"
import { Check, Copy } from "lucide-react"
import type { Entry } from "@site/registry"
import { cn } from "@/lib/utils"

const lazyCache = new Map<string, React.LazyExoticComponent<React.ComponentType>>()
export function lazyOf(e: Entry) {
  const key = e.kind + ":" + e.slug
  if (!lazyCache.has(key)) lazyCache.set(key, React.lazy(e.load))
  return lazyCache.get(key)!
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode; name?: string }, { error: Error | null }> {
  override state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  override componentDidCatch(error: Error) { console.error("[preview-error]", this.props.name, error) }
  override render() {
    if (this.state.error) return <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 font-mono text-xs text-destructive">Preview failed: {this.state.error.message}</div>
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
      <pre className="sh-code max-h-[560px] overflow-auto p-4 text-[12.5px] leading-relaxed"><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
    </div>
  )
}
