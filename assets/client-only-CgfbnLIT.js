var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

const noop = () => () => {}

/** True on the client after hydration, false on the server and during hydration. No extra render on client-only apps. */
export function useIsClient() {
  return React.useSyncExternalStore(noop, () => true, () => false)
}

export interface ClientOnlyProps {
  /** Content that needs the browser (window, localStorage, canvas). A function is called only on the client. */
  children: React.ReactNode | (() => React.ReactNode)
  /** Rendered on the server and during hydration. Match the final size to avoid layout shift. */
  fallback?: React.ReactNode
}

/**
 * Renders children only in the browser, after hydration, with an optional fallback until then.
 * Use for widgets that read browser-only APIs; prefer fixing the hydration mismatch when you can.
 */
export function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  const isClient = useIsClient()
  if (!isClient) return <>{fallback}</>
  return <>{typeof children === "function" ? children() : children}</>
}
`;export{e as default};