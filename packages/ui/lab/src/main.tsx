// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Senova lab: design directions for the next interface era, each a separate page over the same CRM scenario
// (data.ts). Hash routes keep it a single local page: #/field-notes, #/instrument, #/fluid, #/storybook, #/v1.
import * as React from "react"
import { createRoot } from "react-dom/client"
import "./styles.css"
import Index from "./index-page"

const PAGES: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  "v1": React.lazy(() => import("./directions/v1")),
  "daylight": React.lazy(() => import("./directions/daylight")),
  "daylight-app": React.lazy(() => import("./directions/daylight-app")),
  "daylight-credits": React.lazy(() => import("./directions/daylight-credits")),
  "field-notes": React.lazy(() => import("./directions/field-notes")),
  "instrument": React.lazy(() => import("./directions/instrument")),
  "fluid": React.lazy(() => import("./directions/fluid")),
  "storybook": React.lazy(() => import("./directions/storybook")),
}

function useHash() {
  const [h, setH] = React.useState(location.hash)
  React.useEffect(() => { const on = () => { setH(location.hash); scrollTo(0, 0) }; addEventListener("hashchange", on); return () => removeEventListener("hashchange", on) }, [])
  return h.replace(/^#\/?/, "")
}

function App() {
  const route = useHash()
  const Page = PAGES[route]
  if (!Page) return <Index />
  return <React.Suspense fallback={null}><Page /></React.Suspense>
}

createRoot(document.getElementById("root")!).render(<App />)
