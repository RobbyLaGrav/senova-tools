// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors

import { useMemo, useSyncExternalStore } from "react"

/** sRGB colour with channels in 0..1. */
export type RGB = readonly [number, number, number]

let probe: CanvasRenderingContext2D | null | undefined

function getProbe() {
  if (probe === undefined) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    probe = canvas.getContext("2d", { willReadFrequently: true })
  }
  return probe
}

/**
 * Resolves any CSS colour the browser understands (hex, rgb, oklch, color-mix…)
 * to sRGB by painting one pixel. Theme tokens here are oklch, which shaders
 * can't read directly.
 */
export function parseCssColor(value: string, fallback: RGB): RGB {
  if (typeof document === "undefined" || !value) return fallback
  const ctx = getProbe()
  if (!ctx) return fallback
  ctx.fillStyle = "#010203"
  const sentinel = ctx.fillStyle
  ctx.fillStyle = value
  if (ctx.fillStyle === sentinel) return fallback // the browser rejected it
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillRect(0, 0, 1, 1)
  const data = ctx.getImageData(0, 0, 1, 1).data
  return [data[0] / 255, data[1] / 255, data[2] / 255]
}

export function hex(value: string): RGB {
  const n = Number.parseInt(value.replace("#", ""), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** sRGB → linear light, so shaders can blend colours without muddy midtones. */
export function toLinear(c: RGB): RGB {
  const f = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return [f(c[0]), f(c[1]), f(c[2])]
}

export const rgbCss = (c: RGB) =>
  `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`

// Theme changes (next-themes toggles a class on <html>) and OS scheme changes
// both re-read the tokens.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  const options = { attributes: true, attributeFilter: ["class", "style", "data-theme"] }
  observer.observe(document.documentElement, options)
  observer.observe(document.body, options)
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  media.addEventListener("change", onChange)
  return () => {
    observer.disconnect()
    media.removeEventListener("change", onChange)
  }
}

const SEPARATOR = "\u0000"

/** Live values of CSS custom properties (e.g. "--scribble-blue"). */
export function useCssVars(names: readonly string[]): string[] {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      const style = getComputedStyle(document.body)
      return names.map((name) => style.getPropertyValue(name).trim()).join(SEPARATOR)
    },
    () => "",
  )
  return useMemo(
    () => (snapshot ? snapshot.split(SEPARATOR) : names.map(() => "")),
    [snapshot, names],
  )
}

/** Live CSS colour tokens resolved to sRGB, with fallbacks for the server. */
export function useCssColors(names: readonly string[], fallbacks: readonly RGB[]): RGB[] {
  const values = useCssVars(names)
  return useMemo(
    () => values.map((value, i) => parseCssColor(value, fallbacks[i] ?? [0.5, 0.5, 0.5])),
    [values, fallbacks],
  )
}

export const BRAND_TOKENS = [
  "--scribble-blue",
  "--scribble-purple",
  "--scribble-orange",
  "--scribble-yellow",
  "--background",
  "--foreground",
] as const

export const BRAND_FALLBACKS: readonly RGB[] = [
  hex("#3f6ee8"),
  hex("#7a55d6"),
  hex("#ec6a2c"),
  hex("#f4c928"),
  hex("#ffffff"),
  hex("#0a0a0a"),
]

/** Brand palette + page background/foreground, live with the theme. */
export function useBrandColors() {
  const [blue, purple, orange, yellow, background, foreground] = useCssColors(
    BRAND_TOKENS,
    BRAND_FALLBACKS,
  )
  return useMemo(
    () => ({ blue, purple, orange, yellow, background, foreground }),
    [blue, purple, orange, yellow, background, foreground],
  )
}

/** Perceived lightness, used to tell whether the page is in dark mode. */
export const luminance = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
