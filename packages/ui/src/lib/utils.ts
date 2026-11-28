// SPDX-License-Identifier: AGPL-3.0-or-later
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
