// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// The landing page's "build theater": a prompt is typed, then an app assembles itself piece by piece, each piece
// tagged with the Senova component that renders it. Three scenes loop: CRM, analytics, landing page.
import * as React from "react"
import { icons, type Icon } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

const ICONS = icons as unknown as Record<string, Icon>
export function Ic({ name, className, ...p }: { name: string; className?: string } & React.ComponentProps<Icon>) {
  const I = ICONS[name] ?? ICONS.sparkles!
  return <I className={className} {...p} />
}

/** A piece of the assembling app: hidden until its step, then rises in with its component tag. */
function Piece({ at, step, tag, className, children, tagPos = "top" }: { at: number; step: number; tag?: string; className?: string; children: React.ReactNode; tagPos?: "top" | "bottom" }) {
  const on = step >= at
  const fresh = step >= at && step < at + 3
  return (
    <div className={cn("relative transition-[opacity,transform,filter] duration-500 ease-out-expo", on ? "opacity-100" : "translate-y-3 opacity-0 blur-[3px]", className)}>
      {children}
      {tag ? (
        <span className={cn("tag-chip pointer-events-none absolute left-2 z-10 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground shadow-sm transition-all duration-500", tagPos === "top" ? "-top-2.5" : "-bottom-2.5", fresh ? "opacity-100" : "opacity-0")}>{`<${tag} />`}</span>
      ) : null}
    </div>
  )
}

const Bar = ({ w, className }: { w: string; className?: string }) => <span className={cn("block h-2 rounded-full bg-muted", className)} style={{ width: w }} />

function MiniSidebar({ step, items, brand }: { step: number; items: [string, string][]; brand: string }) {
  return (
    <Piece at={1} step={step} tag="Sidebar" className="hidden w-44 shrink-0 flex-col gap-1 border-r bg-sidebar p-3 sm:flex">
      <div className="mb-3 flex items-center gap-2 px-1 text-[13px] font-semibold"><span className="size-5 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />{brand}</div>
      {items.map(([icon, label], i) => (
        <div key={label} className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-muted-foreground", i === 0 && "bg-sidebar-accent font-medium text-foreground")}>
          <Ic name={icon} className="size-3.5" />{label}
        </div>
      ))}
      <div className="mt-auto flex items-center gap-2 rounded-md p-1.5 text-[11px]"><span className="size-5 rounded-full bg-[oklch(0.9_0.05_250)]" />Rob L.</div>
    </Piece>
  )
}

function Header({ step, title, action }: { step: number; title: string; action: string }) {
  return (
    <Piece at={2} step={step} tag="PageHeader" className="flex items-center justify-between gap-3 border-b px-4 py-3">
      <div className="text-[14px] font-semibold tracking-tight">{title}</div>
      <div className="flex items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] text-muted-foreground md:flex"><Ic name="search" className="size-3" />Search <kbd className="font-mono text-[9px]">⌘K</kbd></span>
        <span className="flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground"><Ic name="plus" className="size-3" />{action}</span>
      </div>
    </Piece>
  )
}

function Kpis({ step, at, items }: { step: number; at: number; items: [string, string, string][] }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {items.map(([label, value, delta], i) => (
        <Piece key={label} at={at + i * 0.5} step={step} tag={i === 0 ? "Stat" : undefined} className="rounded-lg border bg-card p-2.5">
          <div className="text-[10px] text-muted-foreground">{label}</div>
          <div className="mt-0.5 text-[15px] font-semibold tracking-tight tabular-nums">{value}</div>
          <div className={cn("text-[10px] font-medium", delta.startsWith("-") ? "text-destructive" : "text-success")}>{delta}</div>
        </Piece>
      ))}
    </div>
  )
}

const DEALS: [string, string, string][][] = [
  [["Maple St. HOA", "$4,800", "MK"], ["Brightside Dental", "$2,150", "JR"]],
  [["Oakridge Offices", "$9,600", "AL"], ["Lumen Studio", "$1,200", "MK"]],
  [["Harbor Apartments", "$14,400", "SC"]],
]

function CrmScene({ step }: { step: number }) {
  return (
    <div className="flex h-full">
      <MiniSidebar step={step} brand="ThoroClean" items={[["home", "Dashboard"], ["users", "Contacts"], ["kanban", "Pipeline"], ["calendar-days", "Schedule"], ["receipt", "Invoices"], ["settings", "Settings"]]} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header step={step} title="Pipeline" action="New deal" />
        <div className="flex flex-1 flex-col gap-3 overflow-hidden p-4">
          <Kpis step={step} at={3} items={[["Open pipeline", "$32,150", "+12.4%"], ["Win rate", "38%", "+3.1%"], ["Jobs this week", "46", "-2"]]} />
          <div className="grid flex-1 grid-cols-3 gap-2.5">
            {["Quoted", "Walkthrough", "Won"].map((col, ci) => (
              <Piece key={col} at={5 + ci * 0.5} step={step} tag={ci === 0 ? "Kanban" : undefined} className="flex flex-col gap-2 rounded-lg bg-muted/50 p-2">
                <div className="flex items-center justify-between px-0.5 text-[11px] font-medium">{col}<span className="text-muted-foreground">{DEALS[ci]!.length}</span></div>
                {DEALS[ci]!.map(([name, value, who], di) => (
                  <Piece key={name} at={6 + ci * 0.5 + di * 0.4} step={step} className="rounded-md border bg-card p-2 shadow-xs">
                    <div className="truncate text-[11px] font-medium">{name}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground"><span className="tabular-nums">{value}</span><span className="flex size-4 items-center justify-center rounded-full bg-primary/15 text-[7px] font-semibold text-primary">{who}</span></div>
                  </Piece>
                ))}
              </Piece>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function AnalyticsScene({ step }: { step: number }) {
  const drawn = step >= 5
  return (
    <div className="flex h-full">
      <MiniSidebar step={step} brand="Northwind" items={[["layout-dashboard", "Overview"], ["line-chart", "Revenue"], ["users", "Customers"], ["shopping-bag", "Orders"], ["settings", "Settings"]]} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header step={step} title="Overview" action="Export" />
        <div className="flex flex-1 flex-col gap-3 overflow-hidden p-4">
          <Kpis step={step} at={3} items={[["Revenue", "$128.4k", "+18.2%"], ["Orders", "2,931", "+7.9%"], ["Refunds", "1.2%", "-0.4%"]]} />
          <div className="grid flex-1 grid-cols-5 gap-2.5">
            <Piece at={4.5} step={step} tag="AreaChart" className="col-span-3 rounded-lg border bg-card p-3">
              <div className="text-[11px] font-medium">Revenue, last 30 days</div>
              <svg viewBox="0 0 300 110" className="mt-2 h-[calc(100%-1.5rem)] w-full" preserveAspectRatio="none">
                <defs><linearGradient id="th-a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.3" /><stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" /></linearGradient></defs>
                {[25, 55, 85].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="var(--color-border)" strokeDasharray="3 4" />)}
                <path d="M0 90 C30 86 45 70 75 72 S120 50 150 56 S205 30 230 34 S275 12 300 14 L300 110 L0 110Z" fill="url(#th-a)" className="transition-opacity duration-700" style={{ opacity: drawn ? 1 : 0 }} />
                <path d="M0 90 C30 86 45 70 75 72 S120 50 150 56 S205 30 230 34 S275 12 300 14" fill="none" stroke="var(--color-primary)" strokeWidth="2.2" pathLength={1} strokeDasharray="1" strokeDashoffset={drawn ? 0 : 1} style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1)" }} />
              </svg>
            </Piece>
            <Piece at={6} step={step} tag="BarList" className="col-span-2 flex flex-col gap-2 rounded-lg border bg-card p-3">
              <div className="text-[11px] font-medium">Top channels</div>
              {[["Organic", 84], ["Email", 61], ["Paid", 42], ["Referral", 27]].map(([l, v]) => (
                <div key={l} className="grid gap-1 text-[10px]"><div className="flex justify-between"><span>{l}</span><span className="tabular-nums text-muted-foreground">{v}%</span></div><span className="h-1.5 rounded-full bg-muted"><span className="block h-full rounded-full bg-chart-2 transition-[width] duration-1000 ease-out-expo" style={{ width: step >= 7 ? `${v}%` : "0%" }} /></span></div>
              ))}
            </Piece>
          </div>
        </div>
      </div>
    </div>
  )
}

function LandingScene({ step }: { step: number }) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Piece at={1} step={step} tag="Navbar" className="flex items-center justify-between border-b px-5 py-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold"><span className="size-5 rounded-full bg-gradient-to-br from-brand-from to-brand-to" />Fieldnote</div>
        <div className="hidden gap-4 text-[11px] text-muted-foreground sm:flex"><span>Product</span><span>Pricing</span><span>Changelog</span></div>
        <span className="rounded-full bg-foreground px-2.5 py-1 text-[10px] font-medium text-background">Get started</span>
      </Piece>
      <div className="flex flex-1 flex-col items-center gap-3 px-6 pt-6 text-center">
        <Piece at={2} step={step} tag="Hero" className="flex flex-col items-center">
          <span className="rounded-full border px-2 py-0.5 text-[10px] text-muted-foreground">New · Meeting notes that write themselves</span>
          <div className="mt-2 text-[26px] font-semibold leading-[1.05] tracking-[-0.03em]">Every meeting,<br /><span className="font-display font-normal italic text-gradient">remembered.</span></div>
          <div className="mt-3 flex gap-2"><span className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground">Try it free</span><span className="rounded-lg border px-3 py-1.5 text-[11px]">Watch demo</span></div>
        </Piece>
        <Piece at={4} step={step} tag="LogoCloud" className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[12px] font-semibold tracking-tight text-muted-foreground/70">
          {["Halcyon", "Orbit", "Lumen", "acme", "Northwind"].map((l) => <span key={l}>{l}</span>)}
        </Piece>
        <div className="mt-3 grid w-full grid-cols-3 gap-2.5 text-left">
          {[["sparkles", "AI summaries", "Decisions and next steps, in seconds."], ["users", "Shared spaces", "One place for the whole team."], ["lock", "Private by default", "Encrypted, never used for training."]].map(([ic, t, d], i) => (
            <Piece key={t} at={5 + i * 0.5} step={step} tag={i === 0 ? "BentoCard" : undefined} className="rounded-lg border bg-card p-3">
              <span className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary"><Ic name={ic!} className="size-3.5" /></span>
              <div className="mt-2 text-[11px] font-medium">{t}</div>
              <div className="mt-0.5 text-[10px] leading-snug text-muted-foreground">{d}</div>
            </Piece>
          ))}
        </div>
      </div>
    </div>
  )
}

const SCENES = [
  { prompt: "Build a CRM for my cleaning company with a deal pipeline", url: "crm.thoroclean.app/pipeline", C: CrmScene, steps: 10 },
  { prompt: "Analytics dashboard for my Shopify store", url: "northwind.app/overview", C: AnalyticsScene, steps: 9 },
  { prompt: "Landing page for an AI meeting-notes app", url: "fieldnote.ai", C: LandingScene, steps: 8 },
]

export function Theater() {
  const [scene, setScene] = React.useState(0)
  const [typed, setTyped] = React.useState(0)
  const [step, setStep] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const s = SCENES[scene]!
  const reduced = React.useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, [])

  React.useEffect(() => {
    if (reduced) { setTyped(s.prompt.length); setStep(99); return }
    if (paused) return
    let t: ReturnType<typeof setTimeout>
    if (typed < s.prompt.length) t = setTimeout(() => setTyped((n) => n + 1), 28 + Math.random() * 30)
    else if (step < s.steps) t = setTimeout(() => setStep((n) => n + 0.5), step === 0 ? 700 : 170)
    else t = setTimeout(() => go((scene + 1) % SCENES.length), 3800)
    return () => clearTimeout(t)
  }, [typed, step, scene, paused, reduced])

  function go(i: number) {
    const apply = () => { setScene(i); setTyped(0); setStep(0) }
    const d = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (d.startViewTransition && !reduced) d.startViewTransition(apply); else apply()
  }

  const generating = typed >= s.prompt.length && step < s.steps
  return (
    <div className="relative mx-auto w-full max-w-5xl" onMouseEnter={() => setPaused(false)}>
      {/* prompt bar */}
      <div className="relative z-10 mx-auto flex max-w-2xl items-center gap-3 rounded-2xl border bg-background/90 p-2 pl-4 shadow-lg backdrop-blur">
        <Ic name="sparkles" className="size-4 shrink-0 text-primary" animate trigger="loop" />
        <div className="min-w-0 flex-1 truncate text-left text-sm sm:text-[15px]">
          {s.prompt.slice(0, typed)}<span className={cn("ml-px inline-block h-4 w-[2px] translate-y-0.5 bg-foreground", typed < s.prompt.length ? "" : "animate-blink")} />
        </div>
        <span className={cn("hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium sm:flex", generating ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
          {generating ? <><span className="size-1.5 animate-ping-slow rounded-full bg-primary" />Composing</> : step >= s.steps ? <><Ic name="check" className="size-3.5" />Shipped</> : "Agent"}
        </span>
      </div>
      {/* stage */}
      <div className="relative mt-5 [perspective:1600px]">
        <div aria-hidden className="absolute -inset-x-10 -bottom-10 top-10 rounded-[40px] bg-gradient-to-b from-brand-from/20 via-brand-to/10 to-transparent blur-3xl" />
        <div className="relative overflow-hidden rounded-2xl border bg-card shadow-2xl [transform:rotateX(4deg)] [transform-origin:top] sm:rounded-[22px]" style={{ viewTransitionName: "theater" }}>
          <div className="flex items-center gap-1.5 border-b bg-muted/40 px-3 py-2">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="mx-auto flex items-center gap-1.5 truncate rounded-md bg-background px-3 py-0.5 font-mono text-[11px] text-muted-foreground"><Ic name="lock" className="size-3" />{s.url}</span>
          </div>
          <div className="h-[340px] overflow-hidden rounded-b-[21px] bg-background text-left sm:h-[420px]"><s.C step={step} /></div>
        </div>
      </div>
      {/* scene picker */}
      <div className="mt-6 flex justify-center gap-2">
        {SCENES.map((sc, i) => (
          <button key={sc.url} onClick={() => go(i)} aria-label={`Show: ${sc.prompt}`} className={cn("h-1.5 rounded-full transition-all duration-500", i === scene ? "w-10 bg-foreground" : "w-4 bg-border hover:bg-muted-foreground")} />
        ))}
      </div>
    </div>
  )
}

/** Background field of Senova icons that draw themselves; a spotlight follows the cursor and tints them. */
export function IconField({ names }: { names: string[] }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const cells = React.useMemo(() => {
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: 96 }, (_, i) => ({ name: names[i % names.length]!, x: (i % 16) * 6.4 + rnd() * 3, y: Math.floor(i / 16) * 16 + rnd() * 8, r: rnd() * 30 - 15, d: rnd() * 2.4 }))
      .filter((c) => c.x < 18 || c.x > 80 || c.y > 92)
  }, [names])
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); el.style.setProperty("--x", `${e.clientX - b.left}px`); el.style.setProperty("--y", `${e.clientY - b.top}px`) }
    window.addEventListener("pointermove", move)
    return () => window.removeEventListener("pointermove", move)
  }, [])
  const layer = (tint: boolean) => (
    <div aria-hidden className={cn("absolute inset-0", tint ? "text-primary [mask-image:radial-gradient(circle_240px_at_var(--x,-999px)_var(--y,-999px),black,transparent)]" : "text-foreground/[0.09] [mask-image:linear-gradient(to_bottom,black_30%,transparent_75%)]")}>
      {cells.map((c, i) => (
        <span key={i} className="absolute" style={{ left: `${c.x}%`, top: `${c.y}%`, transform: `rotate(${c.r}deg)` }}>
          <Ic name={c.name} size={26} strokeWidth={1.5} animate={tint ? false : "draw"} trigger="mount" style={{ ["--icon-delay" as string]: `${c.d}s`, ["--icon-dur" as string]: "1.6s" } as React.CSSProperties} variant={tint ? "duotone" : "outline"} />
        </span>
      ))}
    </div>
  )
  return <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden">{layer(false)}{layer(true)}</div>
}
