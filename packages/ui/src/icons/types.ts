// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Senova Icons source format. One file per set under src/icons/; scripts/build-icons.ts compiles them into
// src/components/icons.tsx (React), public/icons.json and the docs site's icon browser.

export interface IconDef {
  /** Search keywords and synonyms. */
  tags: string[]
  /**
   * SVG inner markup on a 24x24 grid, stroke-based (the renderer sets stroke="currentColor", fill="none",
   * round caps and joins). Allowed elements: path, circle, rect, line, polyline, polygon, ellipse.
   * Mark the soft background shape(s) for the duotone variant with data-duo, and small solid dots with data-fill.
   */
  body: string
  /** Overrides the set's category for this icon. */
  category?: string
}

export interface IconSet {
  category: string
  icons: Record<string, IconDef>
}
