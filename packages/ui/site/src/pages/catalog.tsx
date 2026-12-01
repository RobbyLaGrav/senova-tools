// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Monitor, Tablet, Smartphone, ExternalLink, Search, MousePointerClick, TextCursor, CalendarDays, ClipboardList, Layers, Compass, LayoutGrid, Table, Bell, BarChart3, Image as ImageIcon, Type, Sparkle, Bot, Users, PenTool, Wrench, Braces, Menu, Megaphone, PanelLeft, LayoutDashboard, Building2, ShoppingBag, Lock, Settings as SettingsIcon, MessageSquare, Kanban as KanbanIcon, FileText } from "@/components/ui/icons"
import { components, blocks, installCommand, REGISTRY_URL, GITHUB_TREE, type Entry } from "@site/registry"
import { SectionHeading, Lead, Prose, Steps, Step, MetaChips, Chip, PrevNext, OnThisPage, idOf } from "@site/parts/doc"
import { COMPONENT_SECTIONS, ORDERED_COMPONENT_SLUGS, BLOCK_SECTIONS, placeOf, blockGroup, blockGroupOrder } from "@site/taxonomy"
import { A, navigate } from "@site/router"
import { withBase } from "@site/router"
import { Render, Code, useRaw, stripHeader, CopyButton, Fit } from "@site/parts/preview"
import { cn, scrollWithin } from "@/lib/utils"

const slugId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
const bySlug = new Map(components.map((e) => [e.slug, e]))
/** Components in taxonomy reading order (anything missing from the taxonomy goes last). */
const ORDERED: Entry[] = [...ORDERED_COMPONENT_SLUGS.map((s) => bySlug.get(s)).filter(Boolean) as Entry[], ...components.filter((e) => !placeOf(e.slug))]
const HOOK_COUNT = components.filter((e) => e.meta.category === "Hooks").length
const entriesOf = (g: { items: string[] }) => g.items.map((s) => bySlug.get(s)).filter(Boolean) as Entry[]

export const SECTION_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  Actions: MousePointerClick, Inputs: TextCursor, Pickers: CalendarDays, Forms: ClipboardList, Overlays: Layers, Navigation: Compass,
  Layout: LayoutGrid, "Data Display": Table, Feedback: Bell, Charts: BarChart3, Media: ImageIcon, Typography: Type, Motion: Sparkle,
  AI: Bot, Collaboration: Users, Signature: PenTool, Mobile: Smartphone, Utilities: Wrench, Hooks: Braces,
}
/** "CRM: team feed grouped by day" → "Team feed grouped by day": the section already says which kind it is. */
const shortTitle = (t: string) => { const x = t.replace(/^[^:]{2,24}: /, ""); return x.charAt(0).toUpperCase() + x.slice(1) }
type NavSection = { name: string; blurb: string; icon: React.ComponentType<{ className?: string }>; groups: { name: string; items: Entry[] }[] }
type NavKind = "components" | "blocks"
const BLOCK_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  Marketing: Megaphone, "Application Shells": PanelLeft, Dashboard: LayoutDashboard, CRM: Building2, "E-commerce": ShoppingBag, Auth: Lock,
  Settings: SettingsIcon, AI: Bot, Communication: MessageSquare, Productivity: KanbanIcon, Content: FileText, "Mobile apps": Smartphone,
}
let navCache: Partial<Record<NavKind, NavSection[]>> = {}
function navSections(kind: NavKind): NavSection[] {
  return (navCache[kind] ??= kind === "components"
    ? COMPONENT_SECTIONS.map((sec) => ({ name: sec.name, blurb: sec.blurb, icon: SECTION_ICON[sec.name] ?? LayoutGrid, groups: sec.groups.map((g) => ({ name: g.name, items: entriesOf(g) })) }))
    : blockSections().map((sec) => ({ name: sec.name, blurb: sec.blurb, icon: BLOCK_ICON[sec.name] ?? LayoutGrid, groups: sec.groups.map(([name, items]) => ({ name, items })) })))
}
const NAV_COPY: Record<NavKind, { base: string; noun: string }> = { components: { base: "/components", noun: "components" }, blocks: { base: "/blocks", noun: "blocks" } }

/**
 * Library navigator (components and blocks): a rail that always shows every section (icon + short name) beside a
 * panel with the chosen section's groups and items. Choosing a section in the rail only changes the panel, so
 * browsing never loses your place; search covers everything ("/" focuses it, arrows + Enter open a result).
 */
function Sidebar({ current, kind = "components" }: { current?: string; kind?: NavKind }) {
  return <aside aria-label={NAV_COPY[kind].noun} className="sticky top-0 hidden h-screen shrink-0 border-r lg:flex"><Navigator current={current} kind={kind} /></aside>
}

/** Phones and tablets: an inline "Browse" button that opens the navigator as a sheet. */
function MobileBrowse({ current, kind = "components", className, label }: { current?: string; kind?: NavKind; className?: string; label?: string }) {
  const [open, setOpen] = React.useState(false)
  const where = current ? navSections(kind).flatMap((sec) => sec.groups.map((g) => ({ sec, g }))).find(({ g }) => g.items.some((e) => e.slug === current)) : undefined
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("mb-5 flex h-10 w-full items-center gap-2 rounded-xl border bg-background px-3 text-sm font-medium lg:hidden", className)}>
        <Menu className="size-4 shrink-0" /> {label ?? `Browse ${NAV_COPY[kind].noun}`}
        {where ? <span className="ml-auto truncate text-xs font-normal text-muted-foreground">{where.sec.name}{where.g.name !== where.sec.name ? ` · ${where.g.name}` : ""}</span> : null}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Browse ${NAV_COPY[kind].noun}`} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false) }}>
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[min(340px,92vw)] animate-slide-in-left border-r bg-background shadow-2xl">
            <Navigator current={current} kind={kind} onNavigate={() => setOpen(false)} autoFocus />
          </div>
        </div>
      ) : null}
    </>
  )
}

function Navigator({ current, kind = "components", onNavigate, autoFocus }: { current?: string; kind?: NavKind; onNavigate?: () => void; autoFocus?: boolean }) {
  const sections = navSections(kind)
  const { base, noun } = NAV_COPY[kind]
  const here = current ? sections.find((sec) => sec.groups.some((g) => g.items.some((e) => e.slug === current)))?.name : undefined
  const [section, setSection] = React.useState(here ?? sections[0]!.name)
  const [q, setQ] = React.useState("")
  const [hi, setHi] = React.useState(0)
  const input = React.useRef<HTMLInputElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { if (here) setSection(here) }, [here])
  React.useEffect(() => { if (autoFocus) input.current?.focus() }, [autoFocus])
  React.useEffect(() => {
    if (autoFocus) return // the sheet's own copy shouldn't steal "/" from the page
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable && input.current?.offsetParent) { e.preventDefault(); input.current?.focus() }
    }
    addEventListener("keydown", on); return () => removeEventListener("keydown", on)
  }, [autoFocus])
  React.useEffect(() => { scrollWithin(list.current?.querySelector("[aria-current=page]"), "nearest") }, [current, section])

  const ql = q.trim().toLowerCase()
  const results = React.useMemo(() => {
    if (!ql) return []
    const out: { e: Entry; where: string; score: number }[] = []
    for (const sec of sections) for (const g of sec.groups) for (const e of g.items) {
      const t = e.meta.title.toLowerCase()
      const score = t.startsWith(ql) ? 0 : t.includes(ql) ? 1 : e.slug.includes(ql) ? 2 : (e.meta.description + " " + (e.meta.tags ?? []).join(" ")).toLowerCase().includes(ql) ? 3 : -1
      if (score >= 0) out.push({ e, where: g.name === sec.name ? sec.name : `${sec.name} · ${g.name}`, score })
    }
    return out.sort((a, b) => a.score - b.score || a.e.meta.title.localeCompare(b.e.meta.title)).slice(0, 40)
  }, [ql, sections])
  React.useEffect(() => setHi(0), [ql])
  const go = (slug: string) => { navigate(`${base}/${slug}`); setQ(""); onNavigate?.() }
  const sec = sections.find((x) => x.name === section) ?? sections[0]!
  const count = (x: NavSection) => x.groups.reduce((n, g) => n + g.items.length, 0)

  return (
    <div className="flex h-full min-h-0 w-full">
      <nav aria-label="Sections" className="flex w-[76px] shrink-0 flex-col items-stretch gap-0.5 overflow-y-auto overscroll-contain border-r bg-muted/30 px-1.5 py-3 [scrollbar-width:none]">
        <A href={base} onClick={onNavigate} title={`All ${noun}`} className={cn("flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[10.5px] font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground", !current && "text-foreground")}>
          <LayoutGrid className="size-[18px]" />All
        </A>
        <div className="mx-2 my-1 h-px bg-border" />
        {sections.map((x) => {
          const I = x.icon
          const on = x.name === section && !ql
          return (
            <button key={x.name} type="button" onClick={() => { setSection(x.name); setQ("") }} aria-pressed={on} title={`${x.name} · ${count(x)}`}
              className={cn("relative flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-center text-[10.5px] font-medium leading-tight outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring",
                on ? "bg-background dark:bg-input/40 text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
              <I className="size-[18px]" />
              <span className="line-clamp-2 break-words">{x.name}</span>
              {x.name === here ? <span aria-hidden className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" /> : null}
            </button>
          )
        })}
      </nav>

      <div className="flex min-w-0 w-[220px] flex-1 flex-col">
        <div className="p-3 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${noun}`} aria-label={`Search ${noun}`}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)) }
                else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)) }
                else if (e.key === "Enter" && results[hi]) go(results[hi]!.e.slug)
                else if (e.key === "Escape") { setQ(""); input.current?.blur() }
              }}
              className="h-9 w-full rounded-lg border bg-background pl-8 pr-8 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border px-1.5 font-mono text-[10px] text-muted-foreground">/</kbd>
          </div>
        </div>
        <div ref={list} className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
          {ql ? (
            results.length ? (
              <ul aria-label="Results" className="space-y-px">
                {results.map((r, i) => (
                  <li key={r.e.slug}>
                    <A href={`${base}/${r.e.slug}`} onClick={() => { setQ(""); onNavigate?.() }} onMouseEnter={() => setHi(i)}
                      className={cn("block rounded-md px-2 py-1.5 transition", i === hi ? "bg-accent text-foreground" : "text-muted-foreground")}>
                      <div className="truncate text-sm font-medium text-foreground">{r.e.meta.title}</div>
                      <div className="truncate text-[11px] text-muted-foreground">{r.where}</div>
                    </A>
                  </li>
                ))}
              </ul>
            ) : <p className="px-2 py-6 text-center text-sm text-muted-foreground">Nothing matches “{q}”.</p>
          ) : (
            <>
              <div className="px-2 pb-1 pt-1">
                <div className="flex items-baseline justify-between"><h2 className="text-sm font-semibold">{sec.name}</h2><span className="text-xs tabular-nums text-muted-foreground">{count(sec)}</span></div>
                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{sec.blurb}</p>
              </div>
              {sec.groups.map((g) => (
                <div key={g.name} className="mt-3">
                  {sec.groups.length > 1 ? <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{g.name}</div> : null}
                  {g.items.map((e) => (
                    <A key={e.slug} href={`${base}/${e.slug}`} onClick={onNavigate} aria-current={current === e.slug ? "page" : undefined} title={e.meta.title}
                      className={cn("block truncate rounded-md px-2 py-1 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground", current === e.slug && "bg-accent font-medium text-foreground")}>{shortTitle(e.meta.title)}</A>
                  ))}
                </div>
              ))}
              <a href={withBase(`${base}#${slugId(sec.name)}`)} onClick={onNavigate} className="mt-4 block px-2 text-xs text-muted-foreground hover:text-foreground">See {sec.name} on one page →</a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SearchBox({ q, setQ, placeholder }: { q: string; setQ: (s: string) => void; placeholder: string }) {
  return (
    <div className="relative max-w-xl">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-11 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/40" />
    </div>
  )
}

/** Tiles that jump to a section on the page: icon, name and count, so the whole library reads at a glance. */
function JumpTo({ items }: { items: { name: string; count: number }[] }) {
  return (
    <nav aria-label="Sections" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
      {items.map((s) => {
        const Icon = SECTION_ICON[s.name] ?? BLOCK_ICON[s.name] ?? LayoutGrid
        return (
          <a
            key={s.name}
            href={`#${slugId(s.name)}`}
            onClick={(ev) => { ev.preventDefault(); document.getElementById(slugId(s.name))?.scrollIntoView({ behavior: "smooth", block: "start" }); history.replaceState(null, "", `#${slugId(s.name)}`) }}
            className="group flex items-center gap-2.5 rounded-xl border bg-card px-3 py-2.5 text-sm transition hover:border-primary/35 hover:shadow-sm"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground transition group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-3.5" /></span>
            <span className="truncate font-medium">{s.name}</span>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">{s.count}</span>
          </a>
        )
      })}
    </nav>
  )
}

const match = (e: Entry, q: string) => !q || (e.meta.title + " " + e.meta.description + " " + (e.meta.tags ?? []).join(" ") + " " + e.slug).toLowerCase().includes(q.toLowerCase())

function ComponentCard({ e }: { e: Entry }) {
  // Tall examples stop shrinking at 55% and show their top part with a soft fade, instead of turning into a sliver.
  const [cropped, setCropped] = React.useState(false)
  return (
    <A href={`/components/${e.slug}`} className="group overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={cn("pointer-events-none relative h-52 overflow-hidden bg-dots p-5", cropped && "[mask-image:linear-gradient(to_bottom,#000_72%,transparent)]")} inert>
        <Fit className="size-full" minScale={0.55} onCropChange={setCropped}><div className="@container flex w-full justify-center p-1"><Render entry={e} /></div></Fit>
      </div>
      <div className="border-t px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium">{e.meta.title}{e.meta.isNew ? <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold text-primary">NEW</span> : null}</div>
        <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground" title={e.meta.description}>{e.meta.description}</div>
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
        <MobileBrowse />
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
            <section key={section.name} id={slugId(section.name)} className="mt-14 scroll-mt-6">
              <h2 className="text-2xl font-semibold tracking-tight">{section.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{section.blurb}</p>
              {section.groups.map((g) => (
                <div key={g.name} className="mt-6">
                  {section.groups.length > 1 ? <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g.name}</h3> : null}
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
      {tabs.map((t) => <button key={t} onClick={() => onChange(t)} className={cn("rounded-md px-3 py-1 transition", value === t ? "bg-background dark:bg-input/40 font-medium shadow-sm" : "text-muted-foreground hover:text-foreground")}>{t}</button>)}
    </div>
  )
}

function Install({ slug }: { slug: string }) {
  const cmd = installCommand(slug)
  return (
    <div className="flex items-center gap-2 overflow-hidden rounded-xl border bg-muted/40 px-3 py-2 font-mono text-xs">
      <span className="select-none text-muted-foreground">$</span><span className="flex-1 truncate" title={cmd}>{cmd}</span><CopyButton text={cmd} />
    </div>
  )
}

const titleOf = (slug: string) => bySlug.get(slug)?.meta.title ?? slug.replace(/(^|-)(\w)/g, (_, d: string, c: string) => (d ? " " : "") + c.toUpperCase())

export function ComponentPage({ slug }: { slug: string }) {
  const e = components.find((c) => c.slug === slug)
  const [tab, setTab] = React.useState("Preview")
  const [how, setHow] = React.useState("CLI")
  const [frame, setFrame] = React.useState<"fill" | "tablet" | "phone">("fill")
  const [scheme, setScheme] = React.useState<"page" | "light" | "dark">("page")
  const example = useRaw(e?.example)
  const source = useRaw(e?.sources[0]?.load)
  if (!e) return <NotFound />
  const m = e.meta
  const place = placeOf(slug)
  const i = ORDERED.indexOf(e)
  const prev = ORDERED[i - 1], next = ORDERED[i + 1]
  const related = place ? entriesOf(place.group).filter((x) => x.slug !== slug) : []
  const isHook = m.category === "Hooks"
  const importPath = isHook ? `@/hooks/${slug}` : `@/components/ui/${slug}`
  const exportsList = (m.exports ?? []).filter((x) => !/^[a-z]+Variants$|Styles$|^[a-z]/.test(x.name) || isHook)
  const helpers = (m.exports ?? []).filter((x) => !exportsList.includes(x))
  const importLine = exportsList.length ? `import { ${exportsList.slice(0, 6).map((x) => x.name).join(", ")} } from "${importPath}"` : ""
  const uses = (m.uses ?? []).filter((u) => u !== slug)
  const sections: string[] = ["Preview", "Installation", ...(importLine ? ["Usage"] : []), ...(m.agent ? ["When to use"] : []), ...(m.aria ? ["Accessibility"] : []), ...((m.exports ?? []).length ? ["API reference"] : []), ...(uses.length || (m.npm ?? []).length ? ["Dependencies"] : []), ...(related.length ? ["Related"] : [])]
  const n = (title: string) => sections.indexOf(title) + 1
  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      <Sidebar current={slug} />
      <main className="min-w-0 max-w-[52rem] flex-1 py-10">
        <MobileBrowse current={slug} />
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
          <A href="/components" className="hover:text-foreground">Components</A><span aria-hidden>/</span>
          {place ? <><a href={withBase(`/components#${slugId(place.section.name)}`)} className="hover:text-foreground">{place.section.name}</a>{place.section.groups.length > 1 ? <><span aria-hidden>/</span><span>{place.group.name}</span></> : null}</> : <span>{m.category}</span>}
        </nav>
        <h1 className="mt-3 text-[2.5rem] font-semibold leading-tight tracking-tight">{m.title}</h1>
        <Lead>{m.description}</Lead>
        <MetaChips>
          {m.aria ? <Chip tone="primary">React Aria</Chip> : null}
          {isHook ? <Chip>Hook</Chip> : <Chip>{m.file?.endsWith(".ts") ? "TypeScript" : "React + TypeScript"}</Chip>}
          {m.file ? <Chip href={`${GITHUB_TREE}/${m.file}`} external>Source <ExternalLink className="size-3" /></Chip> : null}
          <Chip href={`${REGISTRY_URL}/${slug}.json`} external>Registry JSON <ExternalLink className="size-3" /></Chip>
        </MetaChips>

        {!isHook ? <div className="mt-6 max-w-xl"><Install slug={slug} /></div> : null}

        <SectionHeading index={n("Preview")}>Preview</SectionHeading>
        <div className="mt-5 overflow-hidden rounded-2xl border bg-card">
          <div className="flex flex-wrap items-center gap-2 border-b bg-muted/30 px-2.5 py-2">
            <Tabs tabs={["Preview", "Code"]} value={tab} onChange={setTab} />
            {tab === "Preview" ? (
              <div className="ml-auto flex items-center gap-1">
                <div role="group" aria-label="Preview width" className="hidden items-center rounded-lg bg-muted p-0.5 sm:flex">
                  {([["fill", Monitor, "Full width"], ["tablet", Tablet, "Tablet width"], ["phone", Smartphone, "Phone width"]] as const).map(([k, Ic, label]) => (
                    <button key={k} type="button" aria-label={label} title={label} aria-pressed={frame === k} onClick={() => setFrame(k)} className={cn("grid size-7 place-items-center rounded-md transition", frame === k ? "bg-background dark:bg-input/40 text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}><Ic className="size-3.5" /></button>
                  ))}
                </div>
                <div role="group" aria-label="Preview colours" className="flex items-center rounded-lg bg-muted p-0.5 text-xs">
                  {([["page", "Auto"], ["light", "Light"], ["dark", "Dark"]] as const).map(([k, label]) => (
                    <button key={k} type="button" aria-pressed={scheme === k} onClick={() => setScheme(k)} className={cn("rounded-md px-2 py-1 transition", scheme === k ? "bg-background dark:bg-input/40 font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>{label}</button>
                  ))}
                </div>
                <a href={withBase(`/view/components/${slug}`)} target="_blank" rel="noreferrer" aria-label="Open in new tab" title="Open in new tab" className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><ExternalLink className="size-3.5" /></a>
              </div>
            ) : null}
          </div>
          {tab === "Preview" ? (
            <div className={cn("bg-dots p-6 transition-colors sm:p-10", scheme === "dark" && "dark", scheme === "light" && "light")} style={scheme === "page" ? undefined : { backgroundColor: "var(--background)", color: "var(--foreground)" }}>
              <div className="mx-auto transition-[max-width] duration-300" style={{ maxWidth: frame === "phone" ? 390 : frame === "tablet" ? 768 : undefined }}>
                <Fit mode="width" minHeight={220}><div className="@container flex min-h-[220px] w-full items-center justify-center text-foreground"><Render entry={e} /></div></Fit>
              </div>
            </div>
          ) : <Code className="rounded-none border-0" code={stripHeader(example)} title={`examples/${slug}.tsx`} />}
        </div>

        <SectionHeading index={n("Installation")}>Installation</SectionHeading>
        <div className="mt-5"><Tabs tabs={["CLI", "Manual"]} value={how} onChange={setHow} /></div>
        {how === "CLI" ? (
          <div className="mt-3"><Install slug={slug} /><Prose className="text-sm">Adds the file{uses.length ? `, the ${uses.length} part${uses.length === 1 ? "" : "s"} it uses` : ""} and its npm packages. First time? Install the theme once: <code>npx shadcn@latest add {REGISTRY_URL}/theme.json</code>.</Prose></div>
        ) : (
          <Steps>
            {(m.npm ?? []).length ? <Step title="Install the packages it needs"><Code className="mt-1" code={`npm install ${(m.npm ?? []).join(" ")}`} /></Step> : null}
            {uses.length ? <Step title="Add the parts it builds on">{uses.map((u, k) => <React.Fragment key={u}>{k ? ", " : ""}{bySlug.has(u) ? <A href={`/components/${u}`} className="text-primary underline-offset-4 hover:underline">{titleOf(u)}</A> : <span className="text-foreground">{titleOf(u)}</span>}</React.Fragment>)}. The CLI adds them for you.</Step> : null}
            <Step title={`Copy the source into ${isHook ? "hooks" : "components/ui"}/${m.file?.split("/").pop() ?? slug + ".tsx"}`}>{source ? <Code className="mt-1" title={m.file} code={stripHeader(source)} /> : null}</Step>
            <Step title="Check the import paths">Imports use <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">@/lib/utils</code> and <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">@/components/ui/…</code>, the same aliases as a shadcn project.</Step>
          </Steps>
        )}

        {importLine ? (
          <>
            <SectionHeading index={n("Usage")}>Usage</SectionHeading>
            <Code className="mt-5" code={importLine} />
            <Prose className="text-sm">The full working example is under <button onClick={() => { setTab("Code"); document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" }) }} className="font-medium text-foreground underline underline-offset-4">Code</button> in the preview above.</Prose>
          </>
        ) : null}

        {m.agent ? (
          <>
            <SectionHeading index={n("When to use")}>When to use</SectionHeading>
            <div className="mt-5 rounded-xl border-l-2 border-primary bg-primary/[0.04] px-5 py-4 text-[15px] leading-relaxed">{m.agent}</div>
            <p className="mt-2 font-hand text-base text-muted-foreground">coding agents read this note too</p>
          </>
        ) : null}

        {m.aria ? (
          <>
            <SectionHeading index={n("Accessibility")}>Accessibility</SectionHeading>
            <ul className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {["Built on React Aria: roles, labels and states follow WAI-ARIA patterns.", "Full keyboard support, with focus rings shown only for keyboard users.", "Works with screen readers, touch and pen, and in right-to-left layouts.", "Give it a visible label or an aria-label; icon-only buttons need aria-label."].map((t) => (
                <li key={t} className="flex gap-2.5 rounded-lg border bg-card px-3.5 py-2.5"><span aria-hidden className="mt-0.5 text-primary">✓</span>{t}</li>
              ))}
            </ul>
          </>
        ) : null}

        {(m.exports ?? []).length ? (
          <>
            <SectionHeading index={n("API reference")}>API reference</SectionHeading>
            <div className="mt-5 overflow-x-auto rounded-xl border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-medium">Export</th><th className="px-4 py-2.5 font-medium">What it is</th></tr></thead>
                <tbody>
                  {[...exportsList, ...helpers].map((x) => (
                    <tr key={x.name} className="border-t align-top">
                      <td className="whitespace-nowrap px-4 py-2.5"><code className="font-mono text-[13px] text-foreground">{x.name}</code>{helpers.includes(x) ? <span className="ml-2 text-[11px] text-muted-foreground">helper</span> : null}</td>
                      <td className="min-w-[15rem] px-4 py-2.5 text-muted-foreground">{x.doc || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Prose className="text-sm">Every component also accepts <code>className</code> and the props of the element or React Aria component it wraps.</Prose>
          </>
        ) : null}

        {uses.length || (m.npm ?? []).length ? (
          <>
            <SectionHeading index={n("Dependencies")}>Dependencies</SectionHeading>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              {uses.length ? <div><dt className="text-xs font-medium text-muted-foreground">Built on</dt><dd className="mt-2 flex flex-wrap gap-1.5">{uses.map((u) => <Chip key={u} href={bySlug.has(u) ? `/components/${u}` : undefined}>{titleOf(u)}</Chip>)}</dd></div> : null}
              {(m.npm ?? []).length ? <div><dt className="text-xs font-medium text-muted-foreground">npm packages</dt><dd className="mt-2 flex flex-wrap gap-1.5">{(m.npm ?? []).map((p) => <Chip key={p} href={`https://www.npmjs.com/package/${p}`} external>{p}</Chip>)}</dd></div> : null}
            </dl>
          </>
        ) : null}

        {related.length ? (
          <>
            <SectionHeading index={n("Related")}>Related</SectionHeading>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {related.map((r) => (
                <A key={r.slug} href={`/components/${r.slug}`} className="rounded-xl border bg-card px-4 py-3 transition hover:border-foreground/25">
                  <div className="text-sm font-medium">{r.meta.title}</div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground" title={r.meta.description}>{r.meta.description}</div>
                </A>
              ))}
            </div>
          </>
        ) : null}

        <PrevNext prev={prev ? { href: `/components/${prev.slug}`, title: prev.meta.title } : undefined} next={next ? { href: `/components/${next.slug}`, title: next.meta.title } : undefined} />
      </main>
      <OnThisPage items={sections.map((t) => ({ id: idOf(t), text: t }))} />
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
    <div className="flex">
    <Sidebar kind="blocks" />
    <main className="mx-auto min-w-0 max-w-[1400px] flex-1 px-4 py-10 sm:px-6">
      <MobileBrowse kind="blocks" />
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
          <section key={s.name} id={slugId(s.name)} className="mt-14 scroll-mt-6">
            <h2 className="text-2xl font-semibold tracking-tight">{s.name} <span className="text-base font-normal text-muted-foreground">{s.count}</span></h2>
            <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
            {s.groups.map(([g, list]) => (
              <div key={g} className="mt-6">
                {s.groups.length > 1 ? <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g} <span className="font-normal">{list.length}</span></h3> : null}
                <div className="grid gap-6 md:grid-cols-2">{list.map((e) => <BlockCard key={e.slug} e={e} />)}</div>
              </div>
            ))}
          </section>
        ))
      )}
    </main>
    </div>
  )
}

export function BlockCard({ e, base = "/blocks", detail = false }: { e: Entry; base?: string; detail?: boolean }) {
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
        <div><div className="text-sm font-medium">{detail ? shortTitle(e.meta.title) : e.meta.title}</div><div className="text-xs text-muted-foreground">{e.meta.category === "Marketing" ? blockGroup(e.slug, e.meta.category) : e.meta.category}</div></div>
      </div>
      {detail ? <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground" title={e.meta.description}>{e.meta.description}</p> : null}
    </A>
  )
}

export function BlockPage({ slug, base = "/blocks" }: { slug: string; base?: string }) {
  const e = blocks.find((c) => c.slug === slug)
  const [tab, setTab] = React.useState("Preview")
  const [width, setWidth] = React.useState("100%")
  const code = useRaw(e?.example)
  if (!e) return <NotFound />
  // Every block and template gets a window-sized frame: you scroll inside the block, never the page.
  return <AppPreviewPage e={e} base={base} tab={tab} setTab={setTab} width={width} setWidth={setWidth} code={code} />
}

const DEVICES: [string, typeof Monitor, string][] = [["100%", Monitor, "Desktop"], ["768px", Tablet, "Tablet"], ["390px", Smartphone, "Mobile"]]

/** Template / app-shell page: one compact toolbar and a frame that fills the rest of the window. */
function AppPreviewPage({ e, base, tab, setTab, width, setWidth, code }: { e: Entry; base: string; tab: string; setTab: (t: string) => void; width: string; setWidth: (w: string) => void; code: string }) {
  const frameRef = React.useRef<HTMLDivElement>(null)
  // Bring the frame to the top of the window on open, so the whole app is visible without scrolling the page.
  React.useEffect(() => { requestAnimationFrame(() => frameRef.current?.scrollIntoView({ block: "start" })) }, [e.slug])
  return (
    <main className="mx-auto max-w-[1600px] px-3 pb-10 sm:px-5">
      {/* Toolbar + frame share one window-height column, so however the toolbar wraps the frame never runs past the fold. */}
      <div ref={frameRef} className="flex h-svh min-h-[520px] flex-col pb-3">
      <div className="flex shrink-0 items-center gap-x-3 gap-y-2 py-2">
        {base === "/templates" ? null : <MobileBrowse kind="blocks" current={e.slug} label="Browse" className="mb-0 h-8 w-auto shrink-0 rounded-lg px-2.5 text-[13px] lg:flex [&>span]:hidden" />}
        <A href={base === "/templates" ? base : `${base}#${slugId(e.meta.category)}`} className={cn("shrink-0 text-sm text-muted-foreground hover:text-foreground", base !== "/templates" && "hidden sm:inline")}>← {base === "/templates" ? "Templates" : e.meta.category}</A>
        <h1 className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight" title={e.meta.title}>{e.meta.title}</h1>
        <div className="flex shrink-0 items-center gap-2">
          <Tabs tabs={["Preview", "Code"]} value={tab} onChange={setTab} />
          {tab === "Preview" ? (
            <div className="hidden rounded-lg bg-muted p-0.5 sm:inline-flex">
              {DEVICES.map(([w, Icon, l]) => <button key={w} aria-label={l} title={l} onClick={() => setWidth(w)} className={cn("rounded-md px-2.5 py-1.5", width === w ? "bg-background dark:bg-input/40 shadow-sm" : "text-muted-foreground")}><Icon className="size-4" /></button>)}
            </div>
          ) : null}
          <CopyButton text={installCommand(e.slug)} className="size-8 rounded-lg border" />
          <a href={withBase(`/view/blocks/${e.slug}`)} target="_blank" rel="noreferrer" aria-label="Full screen" className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs text-muted-foreground hover:text-foreground"><span className="hidden sm:inline">Full screen</span> <ExternalLink className="size-3" /></a>
        </div>
      </div>
      {tab === "Preview" ? (
        <div className="flex min-h-0 flex-1 justify-center rounded-2xl border bg-dots p-1.5 sm:p-2">
          <iframe title={e.meta.title} src={withBase(`/view/blocks/${e.slug}`)} style={{ width }} className="h-full max-w-full rounded-xl border bg-background transition-[width] duration-300" />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto rounded-2xl"><Code code={stripHeader(code)} /></div>
      )}
      </div>
      <div className="mx-auto mt-6 max-w-3xl">
        <p className="text-muted-foreground">{e.meta.description}</p>
        <div className="mt-4"><Install slug={e.slug} /></div>
        {e.meta.agent ? <div className="mt-4 rounded-xl border-l-2 border-primary bg-primary/[0.04] px-5 py-4 text-sm leading-relaxed">{e.meta.agent}</div> : null}
        {base === "/templates" ? null : <RelatedBlocks e={e} base={base} />}
      </div>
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
            <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground" title={r.meta.description}>{r.meta.description}</div>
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
  return <div id="view-root" data-slug={slug} className="flex min-h-screen items-center justify-center p-4 sm:p-10"><div className="@container flex w-full justify-center"><Render entry={e} /></div></div>
}

export function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-32 text-center"><div className="text-7xl font-semibold tracking-tighter text-gradient">404</div><p className="mt-4 text-muted-foreground">That page does not exist.</p><A href="/" className="mt-6 inline-block text-sm font-medium text-primary">Go home</A></main>
}
