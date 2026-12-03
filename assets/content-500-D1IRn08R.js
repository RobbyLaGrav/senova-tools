var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowUpRight, RotateCw, ServerCog as ServerCrash } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "500: server error with diagnostics",
  description: "Calm server-error page with an animated request trace showing where the failure happened, a copyable request ID, retry with progress, and a link to the status page.",
  category: "Content",
  tags: ["500", "error", "server error", "outage", "status", "retry", "page"],
  agent: "Use as the 5xx error route. Replace REQUEST_ID with the real request or trace id, TRACE hops and the status link. Retry simulates a request; replace with location.reload() or your refetch.",
  height: 720,
} satisfies Meta

const REQUEST_ID = "req_8f3a2c91e7d44b05"
const TRACE = [
  { hop: "Edge (Frankfurt)", ms: 12, ok: true },
  { hop: "Auth service", ms: 31, ok: true },
  { hop: "API gateway", ms: 48, ok: true },
  { hop: "projects-db (primary)", ms: 5000, ok: false },
]

export default function Content500() {
  const [state, setState] = React.useState<"idle" | "retrying" | "failed">("idle")
  const [shown, setShown] = React.useState(0)

  React.useEffect(() => {
    if (shown >= TRACE.length) return
    const t = setTimeout(() => setShown((n) => n + 1), 140)
    return () => clearTimeout(t)
  }, [shown])

  const retry = () => {
    setState("retrying")
    setShown(0)
    setTimeout(() => setState("failed"), 1800)
  }

  return (
    <section className="flex min-h-[720px] items-center bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 font-mono text-xs font-medium text-destructive"><ServerCrash className="size-3.5" />500 Internal Server Error</span>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Something broke on our side, not yours.</h1>
          <p className="mt-4 max-w-md text-pretty text-lg text-muted-foreground">Our engineers have been paged automatically. Your work is saved; trying again in a minute usually does the trick.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" onPress={retry} isDisabled={state === "retrying"}>
              <RotateCw className={cn(state === "retrying" && "animate-spin")} />
              {state === "retrying" ? "Retrying…" : "Try again"}
            </Button>
            <AriaLink href="#" onPress={() => toast.warning("Status: investigating", { description: "Elevated error rates on the API since 14:02 UTC. Next update in 15 minutes." })} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-warning opacity-70" /><span className="relative inline-flex size-2 rounded-full bg-warning" /></span>
              Status: investigating
              <ArrowUpRight className="size-3.5 text-muted-foreground" />
            </AriaLink>
          </div>
          {state === "failed" ? <p role="status" className="mt-4 animate-fade-in text-sm text-muted-foreground">Still down. We're on it — follow live updates on the status page.</p> : null}
        </div>

        <div className="overflow-hidden rounded-2xl border bg-zinc-950 font-mono text-[13px] text-zinc-300 shadow-xl dark:bg-card">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
            <span className="ml-2 text-xs text-zinc-500">request trace</span>
          </div>
          <div className="space-y-3 p-5">
            <p className="text-zinc-500">GET /api/projects/482/board</p>
            <ol className="space-y-2.5">
              {TRACE.map((t, i) => (
                <li key={t.hop} className={cn("flex items-center gap-3 transition-opacity duration-300", i < shown ? "opacity-100" : "opacity-0")}>
                  <span className={cn("grid size-5 place-items-center rounded-full text-[10px]", t.ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>{t.ok ? "✓" : "✕"}</span>
                  <span className={cn("flex-1", !t.ok && "text-destructive")}>{t.hop}</span>
                  <span className={cn("tabular-nums", t.ok ? "text-zinc-500" : "text-destructive")}>{t.ok ? \`\${t.ms}ms\` : "timeout"}</span>
                </li>
              ))}
            </ol>
            <div className={cn("rounded-lg border border-destructive/20 bg-destructive/[0.07] p-3 text-xs text-destructive transition-opacity duration-300", shown >= TRACE.length ? "opacity-100" : "opacity-0")}>
              upstream connect error: projects-db did not respond within 5000ms
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
              <span className="min-w-0 truncate text-zinc-500">Request ID <span className="text-zinc-200">{REQUEST_ID}</span></span>
              <CopyButton value={REQUEST_ID} label="Copy ID" size="xs" className="text-zinc-300 data-[hovered]:bg-white/10 data-[hovered]:text-white" />
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};