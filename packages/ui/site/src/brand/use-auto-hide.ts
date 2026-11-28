// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/use-auto-hide.ts).

import * as React from "react"
import { useMotionValueEvent, useScroll } from "motion/react"

type Options = {
  // Always visible above this scroll position (px). Defaults to most of the first screen.
  revealTop?: () => number
  // Always visible within this distance (px) of the bottom of the page.
  revealBottom?: number
  // Ignore scroll jitter smaller than this (px).
  tolerance?: number
}

// Hide-on-scroll-down, show-on-scroll-up state for a sticky header.
// Visible at the top of the page, near the bottom, and whenever the user
// scrolls up.
export function useAutoHide({
  revealTop = () => window.innerHeight * 0.75,
  revealBottom = 240,
  tolerance = 6,
}: Options = {}) {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = React.useState(false)

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0
    const delta = current - previous
    const nearBottom =
      current + window.innerHeight >= document.documentElement.scrollHeight - revealBottom

    if (current < revealTop() || nearBottom) setHidden(false)
    else if (delta > tolerance) setHidden(true)
    else if (delta < -tolerance) setHidden(false)
  })

  return [hidden, setHidden] as const
}
