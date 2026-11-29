// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Merge class names, letting later Tailwind utilities win over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Compose a React Aria render-prop className with extra classes. */
export function composeRenderProps<T>(
  className: string | ((values: T) => string) | undefined,
  fn: (className: string, values: T) => string,
): string | ((values: T) => string) {
  if (typeof className === "function") return (values: T) => fn(className(values), values)
  return ((values: T) => fn(className ?? "", values)) as (values: T) => string
}

/** Format a number compactly (12.4k, 3.1M). */
export function formatCompact(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)
}

/** Format a currency amount. */
export function formatCurrency(n: number, currency = "USD") {
  return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n)
}

/**
 * Scroll `el` into view inside its own scrolling box only. Unlike `el.scrollIntoView()`, this never scrolls the
 * page around it, or the page that embeds it in an iframe, so a chat that follows its newest message doesn't yank
 * the surrounding page. Pass `"end"` to stick to the bottom (chat), `"start"` to bring it to the top.
 */
export function scrollWithin(el: Element | null | undefined, block: "start" | "end" | "nearest" = "nearest", behavior: ScrollBehavior = "auto") {
  if (!el) return
  let box = el.parentElement
  while (box && box !== document.body && box !== document.documentElement) {
    const o = getComputedStyle(box).overflowY
    if ((o === "auto" || o === "scroll") && box.scrollHeight > box.clientHeight) break
    box = box.parentElement
  }
  const scroller = box && box !== document.body && box !== document.documentElement ? box : document.scrollingElement
  if (!scroller) return
  const r = el.getBoundingClientRect()
  const b = scroller === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect()
  let delta = 0
  if (block === "start") delta = r.top - b.top
  else if (block === "end") delta = r.bottom - b.bottom
  else if (r.top < b.top) delta = r.top - b.top
  else if (r.bottom > b.bottom) delta = r.bottom - b.bottom
  if (delta) scroller.scrollBy({ top: delta, behavior })
}
