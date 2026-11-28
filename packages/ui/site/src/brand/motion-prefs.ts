// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/visuals/use-motion-prefs.ts).

import * as React from "react"
import { useReducedMotion } from "motion/react"

function subscribeQuery(query: string) {
  return (onChange: () => void) => {
    const media = window.matchMedia(query)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }
}

/** Live `matchMedia` result; false on the server and during hydration. */
export function useMediaQuery(query: string) {
  const subscribe = React.useMemo(() => subscribeQuery(query), [query])
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

const noop = () => () => {}

/** True when the page was opened with `?static` (review aid, see site-motion.tsx). */
export function useStaticMode() {
  return React.useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).has("static"),
    () => false,
  )
}

/** False during server render and hydration, true afterwards. */
export function useHydrated() {
  return React.useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
}

/**
 * Whether decorative motion should stop: a reduced-motion preference or
 * `?static`. Effects still render a finished, calm state when this is true.
 * Always false until hydration is done (the server can't know the
 * preference), so markup that depends on it never mismatches.
 */
export function useCalm() {
  const reduce = useReducedMotion() ?? false
  const still = useStaticMode()
  const hydrated = useHydrated()
  return hydrated && (reduce || still)
}

/** A mouse or trackpad (not touch): only these get tilt and hover depth. */
export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)")
}
