// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { A, withBase } from "@site/router"
import { COMPONENT_SECTIONS, BLOCK_SECTIONS } from "@site/taxonomy"
import { Code } from "@site/parts/preview"
import { components, blocks, REGISTRY_URL } from "@site/registry"
import { cn } from "@/lib/utils"

const PAGE_GROUPS: { name: string; pages: [string, string][] }[] = [
  { name: "Getting started", pages: [["introduction", "Introduction"], ["installation", "Installation"], ["organisation", "How it's organised"]] },
  { name: "Customise", pages: [["theming", "Theming"], ["dark-mode", "Dark mode"]] },
  { name: "Guides", pages: [["accessibility", "Accessibility"], ["registry", "Registry and CLI"], ["contributing", "Contributing"]] },
]
const PAGES = PAGE_GROUPS.flatMap((g) => g.pages)
const hrefOf = (k: string) => (k === "introduction" ? "/docs" : `/docs/${k}`)

const idOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
function H2({ children }: { children: React.ReactNode }) { const id = typeof children === "string" ? idOf(children) : undefined; return <h2 id={id} className="mt-12 scroll-mt-24 text-2xl font-semibold tracking-tight">{children}</h2> }
function P({ children }: { children: React.ReactNode }) { return <p className="mt-4 leading-7 text-muted-foreground">{children}</p> }
function C({ children }: { children: React.ReactNode }) { return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">{children}</code> }

const CONTENT: Record<string, () => React.ReactNode> = {
  organisation: () => (
    <>
      <P>Components are grouped into sections, and each section into small groups of related parts, so you can find a picker next to the other pickers. Blocks are grouped by the kind of screen they make. The sidebar, the index pages and the Related links on every page all follow this map.</P>
      <H2>Components</H2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {COMPONENT_SECTIONS.map((sec) => (
          <a key={sec.name} href={withBase(`/components#${idOf(sec.name)}`)} className="rounded-xl border bg-card p-4 transition hover:border-primary/40">
            <div className="font-medium">{sec.name}</div>
            <div className="mt-0.5 text-sm text-muted-foreground">{sec.blurb}</div>
            <div className="mt-2 text-xs text-muted-foreground">{sec.groups.map((g) => g.name).join(" · ")}</div>
          </a>
        ))}
      </div>
      <H2>Blocks</H2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {BLOCK_SECTIONS.map((sec) => (
          <a key={sec.name} href={withBase(`/blocks#${idOf(sec.name)}`)} className="rounded-xl border bg-card p-4 transition hover:border-primary/40">
            <div className="font-medium">{sec.name}</div>
            <div className="mt-0.5 text-sm text-muted-foreground">{sec.blurb}</div>
          </a>
        ))}
      </div>
      <H2>Templates</H2>
      <P>Complete multi-screen apps built from the blocks: start from one of the <A href="/templates" className="text-primary">templates</A> and change the data and copy.</P>
    </>
  ),
  introduction: () => (
    <>
      <P>Senova UI is an open-source library of {components.length} components and hooks and {blocks.length} blocks for React. It is not a package you install and fight with. Like shadcn/ui, each item is source code you add to your project and own. Unlike most copy-paste kits, every interactive component is built on <a className="text-primary underline-offset-4 hover:underline" href="https://react-spectrum.adobe.com/react-aria/">React Aria</a>, so keyboard, screen reader, touch and international behaviour are handled properly.</P>
      <P>It goes further than primitives: a complete sidebar system, app shells, data grid, kanban, calendars, charts, and hundreds of blocks from landing sections to CRM screens and whole app templates. And it is built to be used by coding agents: an MCP server, llms.txt and a catalog with a "when to use" note on every item.</P>
      <H2>Principles</H2>
      <ul className="mt-4 grid gap-2 text-muted-foreground">
        {["Accessible by construction, not by checklist.", "Finished: real states, real motion, light and dark, phone to desktop.", "Own the code: plain TypeScript and Tailwind, no runtime theme engine.", "Compatible: shadcn token names and CLI, so it drops into existing projects.", "Agent native: every item documented for models as well as people."].map((t) => <li key={t} className="flex gap-2"><span className="text-primary">→</span>{t}</li>)}
      </ul>
    </>
  ),
  installation: () => (
    <>
      <P>You need React 19, TypeScript, Tailwind CSS v4 and an <C>@/*</C> import alias. Vite and Next.js both work. If the project is not set up for shadcn yet, run its init first.</P>
      <H2>1. Initialise (new projects)</H2>
      <Code className="mt-4" code="npx shadcn@latest init" />
      <H2>2. Add the Senova theme</H2>
      <Code className="mt-4" code={`npx shadcn@latest add ${REGISTRY_URL}/theme.json`} />
      <P>Then import it after Tailwind in your global stylesheet:</P>
      <Code className="mt-4" title="app.css" code={'@import "tailwindcss";\n@import "./styles/senova.css";'} />
      <P>For the default typefaces add Geist, Geist Mono and Instrument Serif from Google Fonts, or set <C>--font-sans</C> to your own.</P>
      <H2>3. Add components and blocks</H2>
      <Code className="mt-4" code={`npx shadcn@latest add ${REGISTRY_URL}/button.json\nnpx shadcn@latest add ${REGISTRY_URL}/data-grid.json ${REGISTRY_URL}/sidebar.json`} />
      <P>Dependencies (other components and npm packages) are installed for you. Files land in <C>components/ui</C>, <C>components/blocks</C> and <C>hooks</C>.</P>
      <H2>Next.js</H2>
      <P>Interactive files start with <C>"use client"</C>. For client-side routing in React Aria links, wrap your app in <C>RouterProvider</C> from react-aria-components with Next's router.</P>
    </>
  ),
  theming: () => (
    <>
      <P>All colour comes from CSS variables in OKLCH, with the same names shadcn/ui uses (<C>--primary</C>, <C>--muted-foreground</C>, <C>--border</C>...) plus <C>--success</C>, <C>--warning</C>, <C>--info</C>, <C>--chart-1..5</C>, <C>--sidebar-*</C> and a brand gradient <C>--brand-from</C> / <C>--brand-to</C>.</P>
      <H2>Built-in themes</H2>
      <P>Set <C>data-theme</C> on the html element: <C>ink</C>, <C>ocean</C>, <C>forest</C>, <C>violet</C>, <C>rose</C>, <C>amber</C>. Leave it off for the default Senova coral.</P>
      <Code className="mt-4" code={'<html data-theme="ocean" class="dark">'} />
      <H2>Your own</H2>
      <P>Override any token in <C>:root</C> and <C>.dark</C>. The <A href="/themes" className="text-primary">theme builder</A> generates the block for you. Radius scales from one variable, <C>--radius</C>.</P>
    </>
  ),
  "dark-mode": () => (
    <>
      <P>Dark mode is class based: add <C>dark</C> to the html element. Every token has a dark value, so components need no extra classes.</P>
      <P>The <A href="/components/theme-provider" className="text-primary">ThemeProvider</A> component handles light, dark and system preference with persistence, and <A href="/components/theme-toggle" className="text-primary">ThemeToggle</A> gives you the control.</P>
      <Code className="mt-4" code={'import { ThemeProvider } from "@/components/ui/theme-provider"\n\n<ThemeProvider defaultMode="system">\n  <App />\n</ThemeProvider>'} />
    </>
  ),
  accessibility: () => (
    <>
      <P>Interactive components use react-aria-components, which implements the WAI-ARIA Authoring Practices and is tested with VoiceOver, NVDA, JAWS and TalkBack. That includes focus management in overlays, roving focus in lists and grids, typeahead, accessible drag and drop, date and number formatting in many locales, and right-to-left support.</P>
      <P>Styling hooks into interaction state through data attributes such as <C>data-hovered</C>, <C>data-pressed</C>, <C>data-focus-visible</C> and <C>data-selected</C>. Focus rings only show for keyboard users. Motion respects <C>prefers-reduced-motion</C>.</P>
      <P>Your part: give every field a label (or aria-label), every icon-only button an aria-label, and keep colour contrast when you change the theme.</P>
    </>
  ),
  registry: () => (
    <>
      <P>Every item is published as a shadcn registry item at <C>{REGISTRY_URL}/&lt;name&gt;.json</C>, with its source, npm dependencies and registry dependencies. The index is at <C>/r/index.json</C>.</P>
      <P>Self host: run <C>npm run build</C> in <C>packages/ui</C> and serve <C>dist/site</C>. Set <C>SITE_URL</C> to your domain so registry links point at it.</P>
      <Code className="mt-4" code={"cd packages/ui\nSITE_URL=https://ui.example.com npm run build"} />
    </>
  ),
  contributing: () => (
    <>
      <P>Components, examples and blocks follow one contract, documented in <a className="text-primary" href="https://github.com/RobbyLaGrav/senova-tools/blob/main/packages/ui/BUILDING.md">BUILDING.md</a>: where files go, the meta every example exports, allowed dependencies, tokens and the quality bar. Adding a file is all it takes to publish it on the site, in the registry and in llms.txt.</P>
      <Code className="mt-4" code={"cd packages/ui\nnpm run dev            # docs site with every component\nnpm run smoke          # render everything in Chromium, report errors\nnode --test test/registry.test.ts  # contract tests"} />
    </>
  ),
}

function OnThisPage({ page }: { page: string }) {
  const [heads, setHeads] = React.useState<{ id: string; text: string }[]>([])
  React.useEffect(() => {
    setHeads([...document.querySelectorAll<HTMLHeadingElement>("[data-docs] h2[id]")].map((h) => ({ id: h.id, text: h.textContent ?? "" })))
  }, [page])
  if (heads.length < 2) return <div className="hidden w-44 shrink-0 xl:block" />
  return (
    <aside className="sticky top-20 hidden h-fit w-44 shrink-0 py-12 xl:block">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">On this page</div>
      {heads.map((h) => <a key={h.id} href={`#${h.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "start" }) }} className="block py-1 text-sm text-muted-foreground transition hover:text-foreground">{h.text}</a>)}
    </aside>
  )
}

export default function Docs({ page = "introduction" }: { page?: string }) {
  const key = PAGES.some(([k]) => k === page) ? page : "introduction"
  const i = PAGES.findIndex(([k]) => k === key)
  const [, title] = PAGES[i]!
  const group = PAGE_GROUPS.find((g) => g.pages.some(([k]) => k === key))!
  const prev = PAGES[i - 1], next = PAGES[i + 1]
  const Body = CONTENT[key]!
  return (
    <div className="mx-auto flex max-w-[1240px] gap-12 px-4 sm:px-6">
      <aside className="sticky top-20 hidden h-[calc(100vh-5rem)] w-52 shrink-0 overflow-y-auto py-10 md:block">
        {PAGE_GROUPS.map((g, gi) => (
          <div key={g.name} className={gi ? "mt-6" : undefined}>
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">{g.name}</div>
            {g.pages.map(([k, t]) => <A key={k} href={hrefOf(k)} aria-current={key === k ? "page" : undefined} className={cn("block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground", key === k && "bg-accent font-medium text-foreground")}>{t}</A>)}
          </div>
        ))}
        <div className="mb-2 mt-6 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">Browse</div>
        {[["/components", "Components"], ["/blocks", "Blocks"], ["/templates", "Templates"], ["/icons", "Icons"], ["/themes", "Themes"], ["/agents", "For agents"]].map(([h, t]) => <A key={h} href={h} className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">{t}</A>)}
      </aside>
      <main data-docs className="min-w-0 max-w-3xl flex-1 py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><A href="/docs" className="hover:text-foreground">Docs</A> / {group.name}</nav>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{title}</h1>
        <Body />
        <div className="mt-16 flex justify-between gap-4 border-t pt-6 text-sm">
          {prev ? <A href={hrefOf(prev[0])} className="text-muted-foreground hover:text-foreground"><span className="block text-xs opacity-70">Previous</span>← {prev[1]}</A> : <span />}
          {next ? <A href={hrefOf(next[0])} className="text-right text-muted-foreground hover:text-foreground"><span className="block text-xs opacity-70">Next</span>{next[1]} →</A> : <A href="/components" className="text-right text-muted-foreground hover:text-foreground"><span className="block text-xs opacity-70">Next</span>Browse components →</A>}
        </div>
      </main>
      <OnThisPage page={key} />
    </div>
  )
}
