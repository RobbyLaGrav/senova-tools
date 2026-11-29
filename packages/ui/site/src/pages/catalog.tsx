// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Monitor, Tablet, Smartphone, ExternalLink, Search } from "@/components/ui/icons"
import { components, blocks, installCommand, type Entry } from "@site/registry"
import { COMPONENT_SECTIONS, ORDERED_COMPONENT_SLUGS, BLOCK_SECTIONS, placeOf, blockGroup, blockGroupOrder } from "@site/taxonomy"
import { A } from "@site/router"
import { withBase } from "@site/router"
import { Render, Code, useRaw, stripHeader, CopyButton } from "@site/parts/preview"
import { cn } from "@/lib/utils"

const slugId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
const bySlug = new Map(components.map((e) => [e.slug, e]))
/** Components in taxonomy reading order (anything missing from the taxonomy goes last). */
const ORDERED: Entry[] = [...ORDERED_COMPONENT_SLUGS.map((s) => bySlug.get(s)).filter(Boolean) as Entry[], ...components.filter((e) => !placeOf(e.slug))]
const HOOK_COUNT = components.filter((e) => e.meta.category === "Hooks").length
const entriesOf = (g: { items: string[] }) => g.items.map((s) => bySlug.get(s)).filter(Boolean) as Entry[]

/** Left navigation for components: sections that fold, with their groups as small labels. */
function Sidebar({ current }: { current?: string }) {
  const here = current ? placeOf(current)?.section.name : undefined
  const [q, setQ] = React.useState("")
  const ql = q.trim().toLowerCase()
  return (
    <aside className="sticky top-20 hidden h-[calc(100vh-5rem)] w-60 shrink-0 overflow-y-auto border-r py-6 pr-4 lg:block">
      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a component" aria-label="Find a component" className="h-8 w-full rounded-lg border bg-background pl-8 pr-2 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
      </div>
      <A href="/components" className={cn("mb-3 block rounded-md px-2 py-1 text-sm font-medium transition hover:bg-accent", !current && "bg-accent")}>Overview</A>
      {COMPONENT_SECTIONS.map((section) => {
        const groups = section.groups.map((g) => ({ g, items: entriesOf(g).filter((e) => !ql || e.meta.title.toLowerCase().includes(ql) || e.slug.includes(ql)) })).filter((x) => x.items.length)
        if (!groups.length) return null
        const count = groups.reduce((n, x) => n + x.items.length, 0)
        return (
          <details key={section.name} open={!!ql || section.name === here} className="group/sec mb-1">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80 hover:text-foreground [&::-webkit-details-marker]:hidden">
              <span>{section.name} <span className="font-normal">{count}</span></span>
              <span aria-hidden className="text-[10px] transition-transform group-open/sec:rotate-90">›</span>
            </summary>
            <div className="mb-3 mt-0.5">
              {groups.map(({ g, items }) => (
                <div key={g.name} className="mt-1.5">
                  {section.groups.length > 1 ? <div className="px-2 pb-0.5 pt-1 text-[11px] font-medium text-muted-foreground/70">{g.name}</div> : null}
                  {items.map((e) => (
                    <A key={e.slug} href={`/components/${e.slug}`} aria-current={current === e.slug ? "page" : undefined} className={cn("block truncate rounded-md px-2 py-1 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground", current === e.slug && "bg-accent font-medium text-foreground")}>{e.meta.title}</A>
                  ))}
                </div>
              ))}
            </div>
          </details>
        )
      })}
    </aside>
  )
}

function SearchBox({ q, setQ, placeholder }: { q: string; setQ: (s: string) => void; placeholder: string }) {
  return (
    <div className="relative max-w-md">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
    </div>
  )
}

/** Chips that jump to a section on the page. */
function JumpTo({ items }: { items: { name: string; count: number }[] }) {
  return (
    <nav aria-label="Sections" className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <a key={s.name} href={`#${slugId(s.name)}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(slugId(s.name))?.scrollIntoView({ behavior: "smooth", block: "start" }); history.replaceState(null, "", `#${slugId(s.name)}`) }} className="rounded-full border px-3 py-1 text-xs text-muted-foreground transition hover:text-foreground">
          {s.name} <span className="opacity-60">{s.count}</span>
        </a>
      ))}
    </nav>
  )
}

const match = (e: Entry, q: string) => !q || (e.meta.title + " " + e.meta.description + " " + (e.meta.tags ?? []).join(" ") + " " + e.slug).toLowerCase().includes(q.toLowerCase())

function ComponentCard({ e }: { e: Entry }) {
  return (
    <A href={`/components/${e.slug}`} className="group overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="pointer-events-none relative flex h-52 items-center justify-center overflow-hidden bg-dots p-6 [&>*]:origin-center [&>*]:scale-[0.85]" inert>
        <Render entry={e} />
      </div>
      <div className="border-t px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium">{e.meta.title}{e.meta.isNew ? <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold text-primary">NEW</span> : null}</div>
        <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{e.meta.description}</div>
      </div>
    </A>
  )
}

/** Renders its children only once scrolled near, so the index doesn't mount 200 live previews at once. */
function WhenNear({ children, minHeight }: { children: React.ReactNode; minHeight: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    const io = new IntersectionObserver(([x]) => { if (x?.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: "600px" })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} style={on ? undefined : { minHeight }}>{on ? children : null}</div>
}

export function ComponentsIndex() {
  const [q, setQ] = React.useState("")
  const results = q ? ORDERED.filter((e) => match(e, q)) : []
  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      <Sidebar />
      <main className="min-w-0 flex-1 py-10">
        <h1 className="text-4xl font-semibold tracking-tight">Components</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{components.length - HOOK_COUNT} accessible components and {HOOK_COUNT} hooks in {COMPONENT_SECTIONS.length} sections, each split into small groups of related parts. Every one handles keyboard, screen readers, touch, RTL and dark mode.</p>
        <div className="mt-8 flex flex-col gap-4">
          <SearchBox q={q} setQ={setQ} placeholder={`Search ${components.length - HOOK_COUNT} components and ${HOOK_COUNT} hooks…`} />
          {!q ? <JumpTo items={COMPONENT_SECTIONS.map((s) => ({ name: s.name, count: s.groups.reduce((n, g) => n + entriesOf(g).length, 0) }))} /> : null}
        </div>
        {q ? (
          <section className="mt-8">
            <h2 className="mb-4 text-sm text-muted-foreground">{results.length} result{results.length === 1 ? "" : "s"} for “{q}”</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{results.map((e) => <ComponentCard key={e.slug} e={e} />)}</div>
          </section>
        ) : (
          COMPONENT_SECTIONS.map((section) => (
            <section key={section.name} id={slugId(section.name)} className="mt-14 scroll-mt-24">
              <h2 className="text-2xl font-semibold tracking-tight">{section.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{section.blurb}</p>
              {section.groups.map((g) => (
                <div key={g.name} className="mt-6">
                  {section.groups.length > 1 ? <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">{g.name}</h3> : null}
                  <WhenNear minHeight={280}>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{entriesOf(g).map((e) => <ComponentCard key={e.slug} e={e} />)}</div>
                  </WhenNear>
                </div>
              ))}
            </section>
          ))
        )}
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

/** "On this page" for long detail pages, shown beside the content on wide screens. */
function OnThisPage({ items }: { items: string[] }) {
  return (
    <aside className="sticky top-20 hidden h-fit w-44 shrink-0 py-10 xl:block">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">On this page</div>
      {items.map((t) => (
        <a key={t} href={`#${slugId(t)}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(slugId(t))?.scrollIntoView({ behavior: "smooth", block: "start" }) }} className="block py-1 text-sm text-muted-foreground transition hover:text-foreground">{t}</a>
      ))}
    </aside>
  )
}

function H2({ children }: { children: string }) {
  return <h2 id={slugId(children)} className="mt-12 scroll-mt-24 text-xl font-semibold tracking-tight">{children}</h2>
}

export function ComponentPage({ slug }: { slug: string }) {
  const e = components.find((c) => c.slug === slug)
  const [tab, setTab] = React.useState("Preview")
  const example = useRaw(e?.example)
  const source = useRaw(e?.sources[0]?.load)
  if (!e) return <NotFound />
  const place = placeOf(slug)
  const i = ORDERED.indexOf(e)
  const prev = ORDERED[i - 1], next = ORDERED[i + 1]
  const related = place ? entriesOf(place.group).filter((x) => x.slug !== slug) : []
  const sections = ["Preview", "Installation", ...(e.meta.agent ? ["Usage guidance"] : []), ...(source ? ["Source"] : []), ...(related.length ? ["Related"] : [])]
  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      <Sidebar current={slug} />
      <main className="min-w-0 flex-1 py-10">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <A href="/components" className="hover:text-foreground">Components</A>
          {place ? <> / <a href={withBase(`/components#${slugId(place.section.name)}`)} className="hover:text-foreground">{place.section.name}</a>{place.section.groups.length > 1 ? <> / {place.group.name}</> : null}</> : <> / {e.meta.category}</>}
        </nav>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{e.meta.title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{e.meta.description}</p>
        <div id="preview" className="mt-8 flex scroll-mt-24 items-center justify-between gap-4">
          <Tabs tabs={["Preview", "Code"]} value={tab} onChange={setTab} />
          <a href={withBase(`/view/components/${slug}`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">Open <ExternalLink className="size-3" /></a>
        </div>
        <div className="mt-3">
          {tab === "Preview" ? (
            <div className="flex min-h-[380px] items-center justify-center rounded-2xl border bg-dots p-10"><div className="w-full flex justify-center"><Render entry={e} /></div></div>
          ) : <Code code={stripHeader(example)} />}
        </div>
        <H2>Installation</H2>
        <div className="mt-3"><Install slug={slug} /></div>
        {e.meta.agent ? (
          <>
            <H2>Usage guidance</H2>
            <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm leading-relaxed"><span className="mr-2 rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">for agents</span>{e.meta.agent}</div>
          </>
        ) : null}
        {source ? (
          <>
            <H2>Source</H2>
            <p className="mt-1 text-sm text-muted-foreground">Copy it into your project and make it yours.</p>
            <Code className="mt-3" title={e.sources[0].name} code={stripHeader(source)} />
          </>
        ) : null}
        {related.length ? (
          <>
            <H2>Related</H2>
            <p className="mt-1 text-sm text-muted-foreground">More in {place!.group.name.toLowerCase()}.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((r) => (
                <A key={r.slug} href={`/components/${r.slug}`} className="rounded-xl border bg-card px-4 py-3 transition hover:border-primary/40 hover:shadow-sm">
                  <div className="text-sm font-medium">{r.meta.title}</div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{r.meta.description}</div>
                </A>
              ))}
            </div>
          </>
        ) : null}
        <div className="mt-16 flex justify-between gap-4 border-t pt-6 text-sm">
          {prev ? <A href={`/components/${prev.slug}`} className="text-muted-foreground hover:text-foreground"><span className="block text-xs opacity-70">Previous</span>← {prev.meta.title}</A> : <span />}
          {next ? <A href={`/components/${next.slug}`} className="text-right text-muted-foreground hover:text-foreground"><span className="block text-xs opacity-70">Next</span>{next.meta.title} →</A> : <span />}
        </div>
      </main>
      <OnThisPage items={sections} />
    </div>
  )
}

const BLOCK_LIST = blocks.filter((e) => e.meta.category !== "Templates")
function blockSections() {
  return BLOCK_SECTIONS.map((s) => {
    const inSection = BLOCK_LIST.filter((e) => e.meta.category === s.name)
    const groups = new Map<string, Entry[]>()
    for (const e of inSection) { const g = blockGroup(e.slug, s.name); groups.set(g, [...(groups.get(g) ?? []), e]) }
    return { ...s, count: inSection.length, groups: [...groups.entries()].sort(([a], [b]) => blockGroupOrder(a) - blockGroupOrder(b)) }
  }).filter((s) => s.count)
}

export function BlocksIndex() {
  const [q, setQ] = React.useState("")
  const sections = React.useMemo(blockSections, [])
  const results = q ? BLOCK_LIST.filter((e) => match(e, q)) : []
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Blocks</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{BLOCK_LIST.length} production-ready sections and screens in {sections.length} sections: landing pages, dashboards, CRM, auth, settings, commerce and AI. Copy one, or ask your agent to. Whole apps are under <A href="/templates" className="text-primary underline-offset-4 hover:underline">Templates</A>.</p>
      <div className="mt-8 flex flex-col gap-4">
        <SearchBox q={q} setQ={setQ} placeholder={`Search ${BLOCK_LIST.length} blocks…`} />
        {!q ? <JumpTo items={sections.map((s) => ({ name: s.name, count: s.count }))} /> : null}
      </div>
      {q ? (
        <section className="mt-8">
          <h2 className="mb-4 text-sm text-muted-foreground">{results.length} result{results.length === 1 ? "" : "s"} for “{q}”</h2>
          <div className="grid gap-6 md:grid-cols-2">{results.map((e) => <BlockCard key={e.slug} e={e} />)}</div>
        </section>
      ) : (
        sections.map((s) => (
          <section key={s.name} id={slugId(s.name)} className="mt-14 scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-tight">{s.name} <span className="text-base font-normal text-muted-foreground">{s.count}</span></h2>
            <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
            {s.groups.map(([g, list]) => (
              <div key={g} className="mt-6">
                {s.groups.length > 1 ? <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">{g} <span className="font-normal">{list.length}</span></h3> : null}
                <div className="grid gap-6 md:grid-cols-2">{list.map((e) => <BlockCard key={e.slug} e={e} />)}</div>
              </div>
            ))}
          </section>
        ))
      )}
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
        <div><div className="text-sm font-medium">{e.meta.title}</div><div className="text-xs text-muted-foreground">{e.meta.category === "Marketing" ? blockGroup(e.slug, e.meta.category) : e.meta.category}</div></div>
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
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><A href={base} className="hover:text-foreground">{base === "/templates" ? "Templates" : "Blocks"}</A>{base === "/templates" ? null : <> / <a href={withBase(`/blocks#${slugId(e.meta.category)}`)} className="hover:text-foreground">{e.meta.category}</a>{e.meta.category === "Marketing" ? <> / {blockGroup(e.slug, e.meta.category)}</> : null}</>}</nav>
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
      <RelatedBlocks e={e} base={base} />
    </main>
  )
}

function RelatedBlocks({ e, base }: { e: Entry; base: string }) {
  const group = blockGroup(e.slug, e.meta.category)
  const list = blocks.filter((b) => b.slug !== e.slug && b.meta.category === e.meta.category && blockGroup(b.slug, b.meta.category) === group)
  if (!list.length) return null
  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold tracking-tight">More {group === e.meta.category ? e.meta.category : group.toLowerCase()}</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, 9).map((r) => (
          <A key={r.slug} href={`${base}/${r.slug}`} className="rounded-xl border bg-card px-4 py-3 transition hover:border-primary/40 hover:shadow-sm">
            <div className="text-sm font-medium">{r.meta.title}</div>
            <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{r.meta.description}</div>
          </A>
        ))}
      </div>
    </section>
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
