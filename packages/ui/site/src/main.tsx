// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { cn } from "@/lib/utils"
import { AppRouter, usePath } from "@site/router"
import { Header, Footer } from "@site/parts/shell"
import { SiteBinaryField } from "@site/brand/binary-field"
import { SiteMotion } from "@site/brand/site-motion"
import { reloadForNewBuild } from "@site/parts/preview"
import { components, blocks } from "@site/registry"
import { icons } from "@/components/ui/icons"
import { ComponentsIndex, ComponentPage, BlocksIndex, BlockPage, View, NotFound } from "@site/pages/catalog"

const Home = React.lazy(() => import("@site/pages/home"))
const Docs = React.lazy(() => import("@site/pages/docs"))
const Themes = React.lazy(() => import("@site/pages/themes"))
const Agents = React.lazy(() => import("@site/pages/agents"))
const Templates = React.lazy(() => import("@site/pages/templates"))
const Icons = React.lazy(() => import("@site/pages/icons"))
// Local redesign lab (not linked): /lab/a to /lab/d
const LAB: Record<string, React.LazyExoticComponent<() => React.JSX.Element>> = {
  a: React.lazy(() => import("@site/lab/a-workbench")),
  b: React.lazy(() => import("@site/lab/b-editorial")),
  c: React.lazy(() => import("@site/lab/c-wall")),
  d: React.lazy(() => import("@site/lab/d-atelier")),
  e: React.lazy(() => import("@site/lab/e-obsidian")),
  f: React.lazy(() => import("@site/lab/f-blueprint")),
}

const COUNTS = { components: components.filter((c) => c.meta.category !== "Hooks").length, blocks: blocks.length, icons: Object.keys(icons).length }

function Routes() {
  const path = usePath().replace(/\/+$/, "") || "/"
  const seg = path.split("/").filter(Boolean)
  if (seg[0] === "view") return <View kind={seg[1]} slug={seg[2]} />
  if (seg[0] === "lab" && seg[1] && LAB[seg[1]]) {
    const Lab = LAB[seg[1]]!
    return (
      <SiteMotion>
        <div className="relative isolate min-h-screen">
          <div className="site-brand"><SiteBinaryField /></div>
          <React.Suspense fallback={<div className="h-screen" />}><Lab /></React.Suspense>
        </div>
      </SiteMotion>
    )
  }
  let page: React.ReactNode
  if (path === "/") page = <Home />
  else if (seg[0] === "docs") page = <Docs page={seg[1] ?? "introduction"} />
  else if (seg[0] === "components") page = seg[1] ? <ComponentPage key={seg[1]} slug={seg[1]} /> : <ComponentsIndex />
  else if (seg[0] === "blocks") page = seg[1] ? <BlockPage key={seg[1]} slug={seg[1]} /> : <BlocksIndex />
  else if (seg[0] === "templates") page = seg[1] ? <BlockPage key={seg[1]} slug={seg[1]} base="/templates" /> : <Templates />
  else if (seg[0] === "themes") page = <Themes />
  else if (seg[0] === "icons") page = <Icons />
  else if (seg[0] === "agents") page = <Agents />
  else page = <NotFound />
  // Layering, as on the Senova Systems site (one stacking context, `isolate` on the root):
  //   z -2  page backdrops (the hero gradient), placed inside the page
  //   z -1  the binary cursor trail (fixed, whole window)
  //   auto  page content
  // The landing page takes the marketing site's page colour and type scale (.site-home, brand/brand.css).
  return (
    <SiteMotion>
      <div className={cn("relative isolate flex min-h-screen flex-col", path === "/" && "site-home bg-site text-ink")}>
        <div className="site-brand"><SiteBinaryField /></div>
        <Header />
        <div className="relative flex-1"><React.Suspense fallback={<div className="h-screen" />}>{page}</React.Suspense></div>
        <div className="relative z-10"><Footer counts={COUNTS} /></div>
      </div>
    </SiteMotion>
  )
}

// Vite fires this when a preloaded chunk 404s (the site was redeployed while the tab was open): reload once.
window.addEventListener("vite:preloadError", (e) => { if (reloadForNewBuild()) e.preventDefault() })

const container = document.getElementById("root")! as HTMLElement & { __root?: ReturnType<typeof createRoot> }
// Reuse the root across hot reloads so Vite HMR never calls createRoot twice on one container.
container.__root ??= createRoot(container)
container.__root.render(<React.StrictMode><AppRouter><Routes /></AppRouter></React.StrictMode>)
