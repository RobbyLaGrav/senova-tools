// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/visuals/hero-backdrop.tsx).

import * as React from "react"


import { useCalm } from "@site/brand/motion-prefs"

// The WebGL code (shader + renderer) is its own chunk, fetched after the page
// is idle, on every screen size (the renderer caps DPR at 1 and the pixel count).
const RibbonCanvas = React.lazy(() => import("@site/brand/ribbon-canvas"))

// Film grain drawn with CSS gradients: three offset dot lattices at prime pitches, so the texture
// doesn't read as a grid. It used to be an SVG feTurbulence tile, but browsers count a full-bleed
// background image as the page's "largest contentful paint", and rasterising that filter on a slow
// phone CPU landed seconds after the headline, holding the homepage's LCP back. Gradients aren't
// LCP candidates and draw with the first paint.
const grain = [
  "radial-gradient(circle at 30% 40%, rgb(0 0 0 / 0.9) 0.6px, transparent 1px) 0 0 / 3px 3px",
  "radial-gradient(circle at 70% 20%, rgb(255 255 255 / 0.8) 0.5px, transparent 1px) 1px 2px / 5px 5px",
  "radial-gradient(circle at 50% 80%, rgb(0 0 0 / 0.7) 0.7px, transparent 1.1px) 2px 1px / 7px 7px",
].join(", ")

// Fade the whole backdrop into the page colour towards the bottom, so the
// sections below start on a clean page.
const fade = "linear-gradient(to bottom, #000 0%, #000 52%, transparent 100%)"

/**
 * The hero's backdrop: a CSS brand-gradient (server rendered, so first paint
 * already has colour) with the ribbon shader fading in on top once it has
 * drawn a frame, on phones too (same site everywhere); reduced motion and
 * `?static` get one still shader frame. Sits at z -2, under the binary trail.
 */
export function HeroBackdrop({ className }: { className?: string }) {
  const calm = useCalm()
  const [idle, setIdle] = React.useState(false)

  React.useEffect(() => {
    if (idle) return
    // Let the headline and fonts paint first.
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 1200 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(() => setIdle(true), 400)
    return () => clearTimeout(id)
  }, [idle])

  return (
    <div
      aria-hidden="true"
      className={className ?? "pointer-events-none absolute inset-x-0 top-0 z-[-2] h-full overflow-hidden"}
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    >
      <div className="absolute inset-0" style={{ background: "var(--hero-fallback)" }} />
      {idle && (
        <React.Suspense fallback={null}>
          <RibbonCanvas animate={!calm} />
        </React.Suspense>
      )}
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-multiply dark:opacity-[0.1] dark:mix-blend-screen"
        style={{ background: grain }}
      />
    </div>
  )
}
