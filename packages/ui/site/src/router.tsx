// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RouterProvider } from "react-aria-components"

const listeners = new Set<() => void>()
export function navigate(to: string) {
  if (to.startsWith("http")) { window.location.href = to; return }
  const [path, hash] = to.split("#")
  if (path && path !== window.location.pathname + window.location.search) {
    window.history.pushState(null, "", to)
    window.scrollTo(0, 0)
  } else if (hash) window.history.pushState(null, "", to)
  listeners.forEach((l) => l())
  if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }))
}
window.addEventListener("popstate", () => listeners.forEach((l) => l()))

export function usePath() {
  return React.useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => window.location.pathname,
  )
}

export function AppRouter({ children }: { children: React.ReactNode }) {
  return <RouterProvider navigate={navigate}>{children}</RouterProvider>
}

/** Plain anchor that routes client-side. */
export function A({ href, onClick, ...props }: React.ComponentProps<"a">) {
  return (
    <a href={href} {...props} onClick={(e) => {
      onClick?.(e)
      if (e.defaultPrevented || !href || href.startsWith("http") || e.metaKey || e.ctrlKey || e.button !== 0) return
      e.preventDefault(); navigate(href)
    }} />
  )
}
