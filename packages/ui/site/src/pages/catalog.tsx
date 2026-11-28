// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Monitor, Tablet, Smartphone, ExternalLink, Search } from "@/components/ui/icons"
import { components, blocks, groupBy, installCommand, type Entry } from "@site/registry"
import { COMPONENT_CATEGORIES, BLOCK_CATEGORIES } from "@/lib/meta"
import { A } from "@site/router"
import { withBase } from "@site/router"
import { Render, Code, useRaw, stripHeader, CopyButton } from "@site/parts/preview"
import { cn } from "@/lib/utils"

function Sidebar({ list, current, base, order }: { list: Entry[]; current?: string; base: string; order: readonly string[] }) {
  const groups = groupBy(list)
  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r py-6 pr-4 lg:block">
      {order.filter((c) => groups.has(c)).map((cat) => (
        <div key={cat} className="mb-5">
          <div className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">{cat} <span className="font-normal">{groups.get(cat)!.length}</span></div>
          {groups.get(cat)!.map((e) => (
            <A key={e.slug} href={`${base}/${e.slug}`} className={cn("block truncate rounded-md px-2 py-1 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground", current === e.slug && "bg-accent font-medium text-foreground")}>{e.meta.title}</A>
          ))}
        </div>
      ))}
    </aside>
  )
}

function Filter({ q, setQ, cats, cat, setCat, count, label }: { q: string; setQ: (s: string) => void; cats: string[]; cat: string; setCat: (s: string) => void; count: number; label: string }) {
  return (
    <div className="mb-8 flex flex-col gap-4">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filter ${count} ${label}…`} className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {["All", ...cats].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("rounded-full border px-3 py-1 text-xs transition", cat === c ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{c}</button>
        ))}
      </div>
    </div>
  )
}

const match = (e: Entry, q: string, cat: string) =>
  (cat === "All" || e.meta.category === cat) && (!q || (e.meta.title + " " + e.meta.description + " " + (e.meta.tags ?? []).join(" ")).toLowerCase().includes(q.toLowerCase()))

export function ComponentsIndex() {
  const [q, setQ] = React.useState(""); const [cat, setCat] = React.useState("All")
  const cats = COMPONENT_CATEGORIES.filter((c) => components.some((e) => e.meta.category === c))
  const list = components.filter((e) => match(e, q, cat))
  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      <Sidebar list={components} base="/components" order={COMPONENT_CATEGORIES} />
      <main className="min-w-0 flex-1 py-10">
        <h1 className="text-4xl font-semibold tracking-tight">Components</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{components.length} accessible primitives and patterns. Every one handles keyboard, screen readers, touch, RTL and dark mode.</p>
        <div className="mt-8"><Filter q={q} setQ={setQ} cats={cats} cat={cat} setCat={setCat} count={components.length} label="components" /></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => (
            <A key={e.slug} href={`/components/${e.slug}`} className="group overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="pointer-events-none relative flex h-52 items-center justify-center overflow-hidden bg-dots p-6 [&>*]:origin-center [&>*]:scale-[0.85]" inert>
                <Render entry={e} />
              </div>
              <div className="border-t px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-medium">{e.meta.title}{e.meta.isNew ? <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold text-primary">NEW</span> : null}</div>
                <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{e.meta.description}</div>
              </div>
            </A>
          ))}
        </div>
      </main>
    </div>
  )
}

function Tabs({ tabs, value, onChange }: { tabs: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-lg bg-muted p-0.5 text-sm">
      {tabs.map((t) => <button key={t} onClick={() => onChange(t)} className={cn("rounded-md px-3 py-1 transition", value === t ? "bg-background font-medium shadow-sm" : "text-muted-foreground hover:text-foreground")}>{t}</button>)}
    </div>
  )
}

function Install({ slug }: { slug: string }) {
  const cmd = installCommand(slug)
  return (
    <div className="flex items-center gap-2 overflow-hidden rounded-xl border bg-muted/40 px-3 py-2 font-mono text-xs">
      <span className="select-none text-muted-foreground">$</span><span className="flex-1 truncate">{cmd}</span><CopyButton text={cmd} />
    </div>
  )
}

export function ComponentPage({ slug }: { slug: string }) {
  const e = components.find((c) => c.slug === slug)
  const [tab, setTab] = React.useState("Preview")
  const example = useRaw(e?.example)
  const source = useRaw(e?.sources[0]?.load)
  if (!e) return <NotFound />
  const i = components.indexOf(e)
  const prev = components[i - 1], next = components[i + 1]
  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      <Sidebar list={components} current={slug} base="/components" order={COMPONENT_CATEGORIES} />
      <main className="min-w-0 flex-1 py-10">
        <div className="text-sm text-muted-foreground"><A href="/components" className="hover:text-foreground">Components</A> / {e.meta.category}</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{e.meta.title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{e.meta.description}</p>
        <div className="mt-8 flex items-center justify-between gap-4">
          <Tabs tabs={["Preview", "Code"]} value={tab} onChange={setTab} />
          <a href={withBase(`/view/components/${slug}`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">Open <ExternalLink className="size-3" /></a>
        </div>
        <div className="mt-3">
          {tab === "Preview" ? (
            <div className="flex min-h-[380px] items-center justify-center rounded-2xl border bg-dots p-10"><div className="w-full flex justify-center"><Render entry={e} /></div></div>
          ) : <Code code={stripHeader(example)} />}
        </div>
        <h2 className="mt-12 text-xl font-semibold tracking-tight">Installation</h2>
        <div className="mt-3"><Install slug={slug} /></div>
        {e.meta.agent ? (
          <>
            <h2 className="mt-12 text-xl font-semibold tracking-tight">Usage guidance</h2>
            <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm leading-relaxed"><span className="mr-2 rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">for agents</span>{e.meta.agent}</div>
          </>
        ) : null}
        {source ? (
          <>
            <h2 className="mt-12 text-xl font-semibold tracking-tight">Source</h2>
            <p className="mt-1 text-sm text-muted-foreground">Copy it into your project and make it yours.</p>
            <Code className="mt-3" title={e.sources[0].name} code={stripHeader(source)} />
          </>
        ) : null}
        <div className="mt-16 flex justify-between border-t pt-6 text-sm">
          {prev ? <A href={`/components/${prev.slug}`} className="text-muted-foreground hover:text-foreground">← {prev.meta.title}</A> : <span />}
          {next ? <A href={`/components/${next.slug}`} className="text-muted-foreground hover:text-foreground">{next.meta.title} →</A> : <span />}
        </div>
      </main>
    </div>
  )
}

export function BlocksIndex() {
  const [q, setQ] = React.useState(""); const [cat, setCat] = React.useState("All")
  const cats = BLOCK_CATEGORIES.filter((c) => blocks.some((e) => e.meta.category === c && c !== "Templates"))
  const list = blocks.filter((e) => e.meta.category !== "Templates" && match(e, q, cat))
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Blocks</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Production-ready sections and screens. Landing pages, dashboards, CRM, auth, settings, commerce and AI. Copy one, or ask your agent to.</p>
      <div className="mt-8"><Filter q={q} setQ={setQ} cats={cats} cat={cat} setCat={setCat} count={list.length} label="blocks" /></div>
      <div className="grid gap-6 md:grid-cols-2">
        {list.map((e) => <BlockCard key={e.slug} e={e} />)}
      </div>
    </main>
  )
}

export function BlockCard({ e, base = "/blocks" }: { e: Entry; base?: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)
  React.useEffect(() => {
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setVisible(true); io.disconnect() } }, { rootMargin: "400px" })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <A href={`${base}/${e.slug}`} className="group block">
      <div ref={ref} className="relative aspect-[16/10] overflow-hidden rounded-2xl border bg-muted/30 transition group-hover:shadow-lg">
        {visible ? <iframe title={e.meta.title} src={withBase(`/view/blocks/${e.slug}`)} loading="lazy" className="pointer-events-none absolute left-0 top-0 h-[250%] w-[250%] origin-top-left scale-[0.4] border-0" tabIndex={-1} /> : null}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div><div className="text-sm font-medium">{e.meta.title}</div><div className="text-xs text-muted-foreground">{e.meta.category}</div></div>
      </div>
    </A>
  )
}

export function BlockPage({ slug, base = "/blocks" }: { slug: string; base?: string }) {
  const e = blocks.find((c) => c.slug === slug)
  const [tab, setTab] = React.useState("Preview")
  const [width, setWidth] = React.useState("100%")
  const code = useRaw(e?.example)
  if (!e) return <NotFound />
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <div className="text-sm text-muted-foreground"><A href={base} className="hover:text-foreground">{base === "/templates" ? "Templates" : "Blocks"}</A> / {e.meta.category}</div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{e.meta.title}</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">{e.meta.description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Tabs tabs={["Preview", "Code"]} value={tab} onChange={setTab} />
        {tab === "Preview" ? (
          <div className="inline-flex rounded-lg bg-muted p-0.5">
            {[["100%", Monitor, "Desktop"], ["768px", Tablet, "Tablet"], ["390px", Smartphone, "Mobile"]].map(([w, I, l]) => {
              const Icon = I as typeof Monitor
              return <button key={w as string} aria-label={l as string} onClick={() => setWidth(w as string)} className={cn("rounded-md px-2.5 py-1.5", width === w ? "bg-background shadow-sm" : "text-muted-foreground")}><Icon className="size-4" /></button>
            })}
          </div>
        ) : null}
        <div className="ml-auto min-w-0 flex-1 sm:max-w-md"><Install slug={slug} /></div>
        <a href={withBase(`/view/blocks/${slug}`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">Full screen <ExternalLink className="size-3" /></a>
      </div>
      <div className="mt-4">
        {tab === "Preview" ? (
          <div className="flex justify-center rounded-2xl border bg-dots p-2">
            <iframe title={e.meta.title} src={withBase(`/view/blocks/${slug}`)} style={{ width, height: e.meta.height ?? 720 }} className="max-w-full rounded-xl border bg-background transition-[width] duration-300" />
          </div>
        ) : <Code code={stripHeader(code)} />}
      </div>
      {e.meta.agent ? <div className="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm"><span className="mr-2 rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">for agents</span>{e.meta.agent}</div> : null}
    </main>
  )
}

export function View({ kind, slug }: { kind: string; slug: string }) {
  const e = (kind === "blocks" ? blocks : components).find((c) => c.slug === slug)
  if (!e) return <NotFound />
  if (kind === "blocks") return <div id="view-root" data-slug={slug}><Render entry={e} /></div>
  return <div id="view-root" data-slug={slug} className="flex min-h-screen items-center justify-center p-10"><Render entry={e} /></div>
}

export function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-32 text-center"><div className="text-7xl font-semibold tracking-tighter text-gradient">404</div><p className="mt-4 text-muted-foreground">That page does not exist.</p><A href="/" className="mt-6 inline-block text-sm font-medium text-primary">Go home</A></main>
}
