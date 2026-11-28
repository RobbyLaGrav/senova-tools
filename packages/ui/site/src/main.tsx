// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { AppRouter, usePath } from "@site/router"
import { Header, Footer } from "@site/parts/shell"
import { ComponentsIndex, ComponentPage, BlocksIndex, BlockPage, View, NotFound } from "@site/pages/catalog"

const Home = React.lazy(() => import("@site/pages/home"))
const Docs = React.lazy(() => import("@site/pages/docs"))
const Themes = React.lazy(() => import("@site/pages/themes"))
const Agents = React.lazy(() => import("@site/pages/agents"))
const Templates = React.lazy(() => import("@site/pages/templates"))
const Icons = React.lazy(() => import("@site/pages/icons"))

function Routes() {
  const path = usePath().replace(/\/+$/, "") || "/"
  const seg = path.split("/").filter(Boolean)
  if (seg[0] === "view") return <View kind={seg[1]} slug={seg[2]} />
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
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-1"><React.Suspense fallback={<div className="h-screen" />}>{page}</React.Suspense></div>
      <Footer />
    </div>
  )
}

const container = document.getElementById("root")! as HTMLElement & { __root?: ReturnType<typeof createRoot> }
// Reuse the root across hot reloads so Vite HMR never calls createRoot twice on one container.
container.__root ??= createRoot(container)
container.__root.render(<React.StrictMode><AppRouter><Routes /></AppRouter></React.StrictMode>)
