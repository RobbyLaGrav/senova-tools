var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowLeft, ArrowRight, BookOpen, Boxes, Code2, FileCode as FileCode2, FileText, Rocket, Search, Terminal, Zap } from "@/components/ui/icons"
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { CommandDialog, CommandGroup, CommandItem, useCommandShortcut } from "@/components/ui/command"
import { TableOfContents } from "@/components/ui/table-of-contents"
import { Callout } from "@/components/ui/callout"
import { CodeBlock, CodeTabs } from "@/components/ui/code-block"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { cn, scrollWithin } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Template: documentation site",
  description: "Prism docs, a complete documentation site: header with version switcher and ⌘K search across pages, grouped sidebar navigation, articles with code tabs, callouts and API tables, a scrollspy table of contents, and prev/next links.",
  category: "Templates",
  tags: ["template", "docs", "documentation", "developer", "sidebar", "search", "toc", "api reference", "app"],
  agent: "Starting point for product or API docs. Add pages to PAGES (id, group, title, description, sections with ids and JSX). Navigation is state-based; ⌘K searches page titles and section headings; the TOC tracks the scrolling article. Sidebar becomes an off-canvas sheet below md.",
  height: 860,
} satisfies Meta

interface Section { id: string; title: string; level?: 3; body: React.ReactNode }
interface Page { id: string; group: string; title: string; icon: React.ReactNode; description: string; sections: Section[]; badge?: string }

const P = ({ children }: { children: React.ReactNode }) => <p className="text-[15px] leading-7 text-foreground/85">{children}</p>
const C = ({ children }: { children: React.ReactNode }) => <code className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>

const PAGES: Page[] = [
  { id: "intro", group: "Getting started", title: "Introduction", icon: <BookOpen />, description: "Prism is a type-safe image pipeline: resize, convert and optimise images at the edge with a single URL.", sections: [
    { id: "what", title: "What is Prism?", body: <><P>Prism turns any image URL into a fast, correctly sized, modern-format image. You describe transforms with URL parameters or the SDK, and Prism caches the result on 300 edge locations.</P><P>It replaces the resize Lambda, the CDN rules and the build-time scripts most teams glue together.</P></> },
    { id: "why", title: "Why Prism", body: <ul className="grid gap-3 sm:grid-cols-2">{[["Fast", "Median 38ms transform, cached forever after"], ["Typed", "End-to-end TypeScript types for every option"], ["Cheap", "Pay per unique transform, not per request"], ["Portable", "Works with any origin: S3, R2, GCS or HTTP"]].map(([t, d]) => <li key={t} className="rounded-xl border bg-card p-4"><p className="font-medium">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></li>)}</ul> },
    { id: "next", title: "Next steps", body: <Callout type="tip">New here? The <b>Quickstart</b> takes about five minutes and ends with an optimised image on your site.</Callout> },
  ] },
  { id: "install", group: "Getting started", title: "Installation", icon: <Terminal />, description: "Install the SDK and connect your first image origin.", sections: [
    { id: "pkg", title: "Install the package", body: <CodeTabs showLineNumbers={false} files={[{ filename: "npm", code: "npm install @prism/sdk", language: "bash" }, { filename: "pnpm", code: "pnpm add @prism/sdk", language: "bash" }, { filename: "yarn", code: "yarn add @prism/sdk", language: "bash" }]} /> },
    { id: "env", title: "Add your API key", body: <><P>Create a key in the dashboard under <b>Settings → API keys</b> and add it to your environment.</P><CodeBlock code={'PRISM_KEY="pk_live_••••••••••••"'} language="bash" filename=".env.local" showLineNumbers={false} /><Callout type="warning" title="Keep keys server-side">Never expose a live key in client bundles. Use signed URLs for browsers.</Callout></> },
    { id: "origin", title: "Connect an origin", body: <P>Prism needs read access to wherever your originals live. Add an origin with <C>prism origins add</C> or in the dashboard; S3, R2 and GCS buckets are detected automatically.</P> },
  ] },
  { id: "quickstart", group: "Getting started", title: "Quickstart", icon: <Rocket />, description: "Serve your first optimised image in five minutes.", sections: [
    { id: "create", title: "Create a client", body: <CodeBlock filename="lib/prism.ts" language="ts" code={\`import { createPrism } from "@prism/sdk"\\n\\nexport const prism = createPrism({\\n  key: process.env.PRISM_KEY!,\\n  origin: "s3://acme-uploads",\\n})\`} /> },
    { id: "transform", title: "Transform an image", body: <><P>Build a URL with the options you need. Prism picks AVIF or WebP based on the browser automatically.</P><CodeBlock filename="app/page.tsx" language="tsx" highlightLines="4-6" code={\`import { prism } from "@/lib/prism"\\n\\nexport default function Hero() {\\n  const src = prism.url("hero.jpg", {\\n    width: 1200, quality: 80, fit: "cover",\\n  })\\n  return <img src={src} alt="Product hero" />\\n}\`} /></> },
    { id: "verify", title: "Verify", body: <Callout type="note">Open the network tab: the response should be <C>image/avif</C> with an <C>x-prism-cache: HIT</C> header on the second request.</Callout> },
  ] },
  { id: "transforms", group: "Guides", title: "Transforms", icon: <Zap />, description: "Every resize, crop and format option, with examples.", sections: [
    { id: "resize", title: "Resizing", body: <P>Pass <C>width</C>, <C>height</C> or both. With both set, <C>fit</C> controls how the image fills the box: <C>cover</C>, <C>contain</C> or <C>fill</C>.</P> },
    { id: "focal", title: "Smart cropping", body: <P>Set <C>gravity: "auto"</C> to crop around faces and salient objects, or pass a focal point like <C>{"{ x: 0.3, y: 0.6 }"}</C>.</P> },
    { id: "formats", title: "Formats", body: <P>Prism negotiates AVIF, WebP and JPEG via the <C>Accept</C> header. Force one with <C>format: "webp"</C>.</P> },
  ] },
  { id: "caching", group: "Guides", title: "Caching", icon: <Boxes />, description: "How edge caching, invalidation and signed URLs work.", sections: [
    { id: "edge", title: "Edge cache", body: <P>Transformed images are cached on first request at the nearest edge and replicated on demand. Cache keys include every transform option.</P> },
    { id: "purge", title: "Purging", body: <CodeBlock language="bash" showLineNumbers={false} code="prism purge hero.jpg --all-variants" /> },
  ] },
  { id: "client", group: "API reference", title: "createPrism()", icon: <Code2 />, badge: "API", description: "Create a configured Prism client.", sections: [
    { id: "sig", title: "Signature", body: <CodeBlock language="ts" showLineNumbers={false} code={\`function createPrism(options: PrismOptions): PrismClient\`} /> },
    { id: "opts", title: "Options", body: (
      <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-[520px] text-sm"><thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-medium">Name</th><th className="px-4 py-2.5 font-medium">Type</th><th className="px-4 py-2.5 font-medium">Description</th></tr></thead><tbody className="divide-y">
        {[["key", "string", "Your API key. Required."], ["origin", "string", "Default origin URL, e.g. s3://bucket."], ["defaults", "TransformOptions", "Options applied to every URL."], ["signUrls", "boolean", "Sign URLs so they can't be tampered with. Default true."]].map(([n, t, d]) => <tr key={n}><td className="px-4 py-3 font-mono text-[13px] text-primary">{n}</td><td className="px-4 py-3 font-mono text-xs text-muted-foreground">{t}</td><td className="px-4 py-3 text-muted-foreground">{d}</td></tr>)}
      </tbody></table></div>
    ) },
    { id: "returns", title: "Returns", body: <P>A <C>PrismClient</C> with <C>url()</C>, <C>srcSet()</C> and <C>purge()</C> methods.</P> },
  ] },
  { id: "url", group: "API reference", title: "client.url()", icon: <FileCode2 />, badge: "API", description: "Build a signed transform URL for one image.", sections: [
    { id: "url-sig", title: "Signature", body: <CodeBlock language="ts" showLineNumbers={false} code={\`url(path: string, options?: TransformOptions): string\`} /> },
    { id: "url-ex", title: "Example", body: <CodeBlock language="ts" code={\`prism.url("team/ava.jpg", { width: 96, height: 96, fit: "cover", gravity: "face" })\\n// → https://img.prism.dev/acme/team/ava.jpg?w=96&h=96&fit=cover&g=face&s=9f2c…\`} /> },
  ] },
]
const GROUPS = [...new Set(PAGES.map((p) => p.group))]

function NavLink({ page, active, onSelect }: { page: Page; active: boolean; onSelect: () => void }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} icon={page.icon} onPress={() => { onSelect(); if (isMobile) setOpenMobile(false) }}>
        <span className="flex-1 truncate">{page.title}</span>
        {page.badge ? <span className="rounded border px-1 font-mono text-[9px] text-sidebar-foreground/60">{page.badge}</span> : null}
      </SidebarMenuButton>
      <Toaster />
    </SidebarMenuItem>
  )
}

export default function TemplateDocsSite() {
  const [pageId, setPageId] = React.useState("quickstart")
  const [cmd, setCmd] = React.useState(false)
  const [version, setVersion] = React.useState("v3")
  const [helpful, setHelpful] = React.useState<boolean | null>(null)
  const scroller = React.useRef<HTMLElement>(null)
  useCommandShortcut(() => setCmd((o) => !o))
  const idx = PAGES.findIndex((p) => p.id === pageId)
  const page = PAGES[idx]
  const prev = PAGES[idx - 1], next = PAGES[idx + 1]
  const go = (id: string, section?: string) => {
    setPageId(id); setHelpful(null)
    requestAnimationFrame(() => {
      if (section) scrollWithin(document.getElementById(\`ds-\${section}\`), "start")
      else scroller.current?.scrollTo({ top: 0 })
    })
  }

  return (
    <SidebarProvider className="h-svh min-h-[600px] flex-col" keyboardShortcut={false}>
      <header className="z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-3 sm:px-5">
        <span className="md:hidden"><SidebarTrigger /></span>
        <span className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-chart-5 via-info to-chart-2 text-white"><svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden><path d="M8 1 15 13H1z" /></svg></span>
          Prism<span className="font-normal text-muted-foreground">Docs</span>
        </span>
        <Select aria-label="Version" selectedKey={version} onSelectionChange={(k) => setVersion(String(k))} className="hidden sm:flex [&_button]:h-7 [&_button]:min-w-0 [&_button]:px-2 [&_button]:text-xs">
          <SelectItem id="v3">v3.4 (latest)</SelectItem><SelectItem id="v2">v2.x</SelectItem>
        </Select>
        <div className="flex-1" />
        <AriaButton onPress={() => setCmd(true)} className="flex h-8 items-center gap-2 rounded-lg border bg-muted/40 px-2.5 text-sm text-muted-foreground outline-none data-[hovered]:bg-muted data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring sm:w-64">
          <Search className="size-4" /><span className="hidden flex-1 text-left sm:block">Search documentation…</span><kbd className="hidden rounded border bg-background px-1.5 font-mono text-[10px] sm:inline">⌘K</kbd>
        </AriaButton>
        <nav aria-label="Site" className="hidden items-center gap-4 text-sm text-muted-foreground lg:flex"><span>Guides</span><span>API</span><span>Changelog</span></nav>
        <Button variant="ghost" size="icon-sm" aria-label="GitHub" onPress={() => toast("Opening prism-ui/prism on GitHub", { description: "12.4k stars · MIT licence" })}><GitHubIcon /></Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <Sidebar collapsible="offcanvas" aria-label="Documentation" className="border-r-0">
          <SidebarHeader className="pt-4 md:hidden"><span className="px-2 font-semibold">Prism Docs</span></SidebarHeader>
          <SidebarContent className="py-3">
            {GROUPS.map((g) => (
              <SidebarGroup key={g}>
                <SidebarGroupLabel>{g}</SidebarGroupLabel>
                <SidebarMenu>{PAGES.filter((p) => p.group === g).map((p) => <NavLink key={p.id} page={p} active={p.id === pageId} onSelect={() => go(p.id)} />)}</SidebarMenu>
              </SidebarGroup>
            ))}
          </SidebarContent>
        </Sidebar>
        <SidebarInset ref={scroller} className="border-l md:border-l-0">
          <div className="mx-auto flex w-full max-w-6xl gap-10 px-4 py-8 sm:px-8">
            <article key={page.id} className="min-w-0 flex-1 animate-fade-in">
              <Breadcrumbs items={[{ id: "docs", label: "Docs" }, { id: "group", label: page.group }, { id: "page", label: page.title }]} />
              <h1 className="mt-4 flex items-center gap-3 text-4xl font-semibold tracking-tight">{page.title}{page.badge ? <Badge variant="outline" size="sm" className="font-mono">{page.badge}</Badge> : null}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{page.description}</p>
              {version === "v2" ? <Callout type="warning" title="You're viewing v2 docs" className="mt-6">v2 is in maintenance mode. <AriaButton onPress={() => setVersion("v3")} className="font-medium underline underline-offset-4 outline-none">Switch to v3.4</AriaButton></Callout> : null}
              <div className="mt-10 max-w-3xl space-y-10">
                {page.sections.map((s) => (
                  <section key={s.id} className="space-y-4">
                    <h2 id={\`ds-\${s.id}\`} className="group scroll-mt-6 text-2xl font-semibold tracking-tight">{s.title}<a href={\`#ds-\${s.id}\`} aria-label={\`Link to \${s.title}\`} className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">#</a></h2>
                    {s.body}
                  </section>
                ))}
              </div>
              <div className="mt-14 flex max-w-3xl flex-col gap-3 border-t pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  {helpful === null ? <>Was this page helpful?<Button variant="outline" size="xs" onPress={() => setHelpful(true)}>Yes</Button><Button variant="outline" size="xs" onPress={() => setHelpful(false)}>No</Button></> : <span className="text-foreground">Thanks for the feedback!</span>}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground"><GitHubIcon className="size-3.5" />Edit on GitHub · Updated Nov 24, 2026</span>
              </div>
              <div className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
                {prev ? <AriaButton onPress={() => go(prev.id)} className="group rounded-xl border p-4 text-left outline-none transition-colors data-[hovered]:border-primary/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="size-3" />Previous</span><span className="mt-1 block font-medium">{prev.title}</span></AriaButton> : <span />}
                {next ? <AriaButton onPress={() => go(next.id)} className="group rounded-xl border p-4 text-right outline-none transition-colors data-[hovered]:border-primary/40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"><span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next<ArrowRight className="size-3" /></span><span className="mt-1 block font-medium">{next.title}</span></AriaButton> : null}
              </div>
            </article>
            <aside className="hidden w-52 shrink-0 xl:block">
              <div className="sticky top-8">
                <TableOfContents key={page.id} items={page.sections.map((s) => ({ id: \`ds-\${s.id}\`, label: s.title }))} root={scroller} offset={40} />
                <div className="mt-8 rounded-xl border bg-muted/40 p-4 text-sm">
                  <p className="font-medium">Need help?</p>
                  <p className="mt-1 text-xs text-muted-foreground">Ask in our Discord or open a support ticket.</p>
                </div>
              </div>
            </aside>
          </div>
        </SidebarInset>
      </div>
      <CommandDialog isOpen={cmd} onOpenChange={setCmd} placeholder="Search docs…" onAction={(k) => { const [pid, sid] = String(k).split("#"); go(pid, sid) }}>
        {GROUPS.map((g) => (
          <CommandGroup key={g} title={g}>
            {PAGES.filter((p) => p.group === g).flatMap((p) => [
              <CommandItem key={p.id} id={p.id} icon={<FileText />} description={p.description}>{p.title}</CommandItem>,
              ...p.sections.map((s) => <CommandItem key={\`\${p.id}#\${s.id}\`} id={\`\${p.id}#\${s.id}\`} icon={<span className="pl-1 text-muted-foreground">#</span>} keywords={[p.title]}>{\`\${p.title} › \${s.title}\`}</CommandItem>),
            ])}
          </CommandGroup>
        ))}
      </CommandDialog>
    </SidebarProvider>
  )
}
`;export{e as default};