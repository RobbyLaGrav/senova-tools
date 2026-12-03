var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { createPortal } from "react-dom"

export interface PortalProps {
  children: React.ReactNode
  /** Where to render. An element, a ref, or a function returning one. Default: document.body. */
  container?: Element | React.RefObject<Element | null> | (() => Element | null) | null
  /** Render in place instead of portalling. */
  disabled?: boolean
}

/**
 * Renders children into document.body (or \`container\`) after mount, escaping overflow and stacking contexts.
 * SSR-safe. React Aria overlays already portal themselves; use this for custom floating UI, toasts and backdrops.
 */
export function Portal({ children, container, disabled }: PortalProps) {
  const [target, setTarget] = React.useState<Element | null>(null)
  React.useLayoutEffect(() => {
    if (disabled) return
    const el = typeof container === "function" ? container() : container && "current" in container ? container.current : container
    setTarget(el ?? document.body)
  }, [container, disabled])
  if (disabled) return <>{children}</>
  return target ? createPortal(children, target) : null
}
`;export{e as default};