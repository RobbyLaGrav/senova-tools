// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/site-motion.tsx).

import { MotionConfig, MotionGlobalConfig } from "motion/react"

// Review aid: add ?static to any page (e.g. /embed/<id>?static) to render every
// Motion animation in its finished state. Useful for screenshots and checking
// layout without waiting for entrances. Normal visits are unaffected.
if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("static")) {
  MotionGlobalConfig.skipAnimations = true
}

// Respect the visitor's reduced-motion setting for every Motion animation.
export function SiteMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
