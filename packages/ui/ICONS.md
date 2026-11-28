# Designing Senova Icons

Senova Icons is an original icon set. It must look like one family drawn by one hand, and it must not copy any existing set.

## Originality (non-negotiable)

Never reproduce path data from lucide, feather, heroicons, phosphor, tabler, material, bootstrap or any other set, from memory or otherwise. Draw every icon yourself from geometry on the grid. Familiar *concepts* and *names* are fine (a magnifier for search, `arrow-right`); the drawing is ours.

## The Senova style

- **Grid:** 24 × 24. Live area 2–22 (2px padding); most icons sit within 3–21. Centre optically.
- **Stroke:** renderer sets `stroke="currentColor"`, `stroke-width` 1.75, round caps and joins, `fill="none"`. Never set stroke or fill attributes yourself.
- **Shapes:** geometric, calm, friendly. Rectangles use `rx` 2.5–3 (soft corners, never sharp boxes). Arcs over hard angles where it reads well.
- **Signature detail:** where it suits the concept, a small accent: a short highlight stroke inside a shape (see `search`), a solid dot (`data-fill`) or a sparkle. Use it sparingly; the set must stay quiet.
- **Duotone layer:** almost every icon with a closed main shape includes that shape a second time first, marked `data-duo` (it renders as a soft 16% tint behind the strokes in duotone mode and is hidden in outline mode). Line-only icons (arrows, plus, x) have no duo layer.
- **Detail budget:** 2–5 elements. Must read clearly at 16px. No hairline gaps under 1.5px, no tiny text.
- **Consistency:** same visual weight and size across the set. Compare with neighbours in the browser, not in isolation.

## Format

One file per set: `src/icons/<set>.ts`.

```ts
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Arrows",
  icons: {
    "arrow-right": { tags: ["next", "forward", "continue"], body: '<path d="M4 12h15.5"/><path d="m13.5 6 6 6-6 6"/>' },
    "folder": { tags: ["directory"], category: "Files", body: '<path data-duo d="..."/><path d="..."/>' },
  },
} satisfies IconSet
```

- Names: kebab-case. The export name is the PascalCase form (`arrow-right` → `ArrowRight`, `bar-chart-3` → `BarChart3`, `grid-2x2` → `Grid2x2`). When a required name is given to you, use it exactly: the library's components import those names.
- Elements: `path circle rect line polyline polygon ellipse`, self-closing (`<path d="..."/>`). Attributes: geometry only (`d cx cy r rx ry x y width height x1 y1 x2 y2 points`) plus `data-duo` / `data-fill`. Single quotes around the body string, double quotes inside.
- 3–8 useful tags per icon (synonyms people search for).
- `src/icons/_seed.ts` is the style reference (search, settings, home, bell, sparkles, check, x, plus, senova): read it first and match it. Don't redefine those names.

## Check your work

From `packages/ui` (dev server already running on :5173; don't start or stop it):

1. `node scripts/build-icons.ts --check 2>&1 | grep -E "<your-file>|valid"`: fix every problem in your files. Never run it without `--check`.
2. Look at them large and small: screenshot `http://127.0.0.1:5173/icons?cat=<Category>&size=40` and `...&size=16`, plus `&duo=1`, with Playwright (`createRequire('/home/user/senova-tools/packages/ui/')('playwright')`, deviceScaleFactor 2), and open the PNGs with the Read tool. Fix anything lopsided, off-centre, too heavy, too detailed, unclear at 16px, or inconsistent with the seed set. Redraw the weak ones; that review loop is the job.
