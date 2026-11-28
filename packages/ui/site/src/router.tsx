// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RouterProvider } from "react-aria-components"

// The site can be served from a sub-path (GitHub Pages: /senova-tools/). Routes are written as "/components";
// withBase adds the deploy base for real URLs and usePath strips it again.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "")
export const withBase = (to: string) => (to.startsWith("/") && !to.startsWith("//") ? BASE + to : to)

const listeners = new Set<() => void>()
export function navigate(to: string) {
  if (to.startsWith("http")) { window.location.href = to; return }
  const [path, hash] = to.split("#")
  if (path && withBase(path) !== window.location.pathname + window.location.search) {
    window.history.pushState(null, "", withBase(to))
    window.scrollTo(0, 0)
  } else if (hash) window.history.pushState(null, "", withBase(to))
  listeners.forEach((l) => l())
  if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }))
}
window.addEventListener("popstate", () => listeners.forEach((l) => l()))

export function usePath() {
  return React.useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => (BASE && window.location.pathname.startsWith(BASE) ? window.location.pathname.slice(BASE.length) || "/" : window.location.pathname),
  )
}

export function AppRouter({ children }: { children: React.ReactNode }) {
  return <RouterProvider navigate={navigate} useHref={withBase}>{children}</RouterProvider>
}

/** Plain anchor that routes client-side. */
export function A({ href, onClick, ...props }: React.ComponentProps<"a">) {
  return (
    <a href={href ? withBase(href) : href} {...props} onClick={(e) => {
      onClick?.(e)
      if (e.defaultPrevented || !href || href.startsWith("http") || e.metaKey || e.ctrlKey || e.button !== 0) return
      e.preventDefault(); navigate(href)
    }} />
  )
}
