// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Shapes",
  icons: {
    "circle": { tags: ["round", "shape", "dot", "ring"], body: '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/>' },
    "square": { tags: ["box", "shape", "rectangle", "block"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/>' },
    "squircle": { tags: ["rounded square", "shape", "app icon", "superellipse"], body: '<path data-duo d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9z"/><path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9z"/>' },
    "triangle": { tags: ["shape", "delta", "polygon", "warning"], body: '<path data-duo d="M10.92 5.12Q12 3.2 13.08 5.12L20.12 17.58Q21.2 19.5 19 19.5L5 19.5Q2.8 19.5 3.88 17.58Z"/><path d="M10.92 5.12Q12 3.2 13.08 5.12L20.12 17.58Q21.2 19.5 19 19.5L5 19.5Q2.8 19.5 3.88 17.58Z"/>' },
    "diamond": { tags: ["rhombus", "shape", "gem", "polygon"], body: '<path data-duo d="M10.59 3.91Q12 2.5 13.41 3.91L20.09 10.59Q21.5 12 20.09 13.41L13.41 20.09Q12 21.5 10.59 20.09L3.91 13.41Q2.5 12 3.91 10.59Z"/><path d="M10.59 3.91Q12 2.5 13.41 3.91L20.09 10.59Q21.5 12 20.09 13.41L13.41 20.09Q12 21.5 10.59 20.09L3.91 13.41Q2.5 12 3.91 10.59Z"/>' },
    "pentagon": { tags: ["shape", "polygon", "five"], body: '<path data-duo d="M10.54 4.06Q12 3 13.46 4.06L19.67 8.58Q21.13 9.63 20.57 11.35L18.2 18.65Q17.64 20.37 15.84 20.37L8.16 20.37Q6.36 20.37 5.8 18.65L3.43 11.35Q2.87 9.63 4.33 8.58Z"/><path d="M10.54 4.06Q12 3 13.46 4.06L19.67 8.58Q21.13 9.63 20.57 11.35L18.2 18.65Q17.64 20.37 15.84 20.37L8.16 20.37Q6.36 20.37 5.8 18.65L3.43 11.35Q2.87 9.63 4.33 8.58Z"/>' },
    "hexagon": { tags: ["shape", "polygon", "six", "honeycomb"], body: '<path data-duo d="M10.44 3.5Q12 2.6 13.56 3.5L18.58 6.4Q20.14 7.3 20.14 9.1L20.14 14.9Q20.14 16.7 18.58 17.6L13.56 20.5Q12 21.4 10.44 20.5L5.42 17.6Q3.86 16.7 3.86 14.9L3.86 9.1Q3.86 7.3 5.42 6.4Z"/><path d="M10.44 3.5Q12 2.6 13.56 3.5L18.58 6.4Q20.14 7.3 20.14 9.1L20.14 14.9Q20.14 16.7 18.58 17.6L13.56 20.5Q12 21.4 10.44 20.5L5.42 17.6Q3.86 16.7 3.86 14.9L3.86 9.1Q3.86 7.3 5.42 6.4Z"/>' },
    "octagon": { tags: ["shape", "polygon", "eight", "stop"], body: '<path data-duo d="M14 3.32Q15.6 3.32 16.73 4.45L19.55 7.27Q20.68 8.4 20.68 10L20.68 14Q20.68 15.6 19.55 16.73L16.73 19.55Q15.6 20.68 14 20.68L10 20.68Q8.4 20.68 7.27 19.55L4.45 16.73Q3.32 15.6 3.32 14L3.32 10Q3.32 8.4 4.45 7.27L7.27 4.45Q8.4 3.32 10 3.32Z"/><path d="M14 3.32Q15.6 3.32 16.73 4.45L19.55 7.27Q20.68 8.4 20.68 10L20.68 14Q20.68 15.6 19.55 16.73L16.73 19.55Q15.6 20.68 14 20.68L10 20.68Q8.4 20.68 7.27 19.55L4.45 16.73Q3.32 15.6 3.32 14L3.32 10Q3.32 8.4 4.45 7.27L7.27 4.45Q8.4 3.32 10 3.32Z"/>' },
    "shapes": { tags: ["geometry", "objects", "design", "elements", "primitives"], body: '<path data-duo d="M11.37 4.02Q12 3 12.63 4.02L15.97 9.48Q16.6 10.5 15.4 10.5L8.6 10.5Q7.4 10.5 8.03 9.48Z"/><path d="M11.37 4.02Q12 3 12.63 4.02L15.97 9.48Q16.6 10.5 15.4 10.5L8.6 10.5Q7.4 10.5 8.03 9.48Z"/><circle data-duo cx="7.5" cy="16.5" r="4"/><circle cx="7.5" cy="16.5" r="4"/><rect data-duo x="13" y="12.5" width="8" height="8" rx="2"/><rect x="13" y="12.5" width="8" height="8" rx="2"/>' },
    "spline": { tags: ["curve", "bezier", "path", "vector", "line"], body: '<circle data-duo cx="5" cy="18.5" r="2"/><circle cx="5" cy="18.5" r="2"/><circle data-duo cx="19" cy="5.5" r="2"/><circle cx="19" cy="5.5" r="2"/><path d="M7 18.5c7 0 3-13 10-13"/>' },
    "dot": { tags: ["point", "bullet", "period", "small circle"], body: '<circle data-fill cx="12" cy="12" r="3"/>' },
    "asterisk": { tags: ["star", "required", "wildcard", "footnote"], body: '<path d="M12 4v16M5.07 8l13.86 8M18.93 8 5.07 16"/>' },
    "cylinder": { tags: ["database", "shape", "3d", "tube", "storage"], body: '<path data-duo d="M5 6.2a7 2.8 0 0 1 14 0V18a7 2.8 0 0 1-14 0z"/><ellipse cx="12" cy="6.2" rx="7" ry="2.8"/><path d="M5 6.2V18a7 2.8 0 0 0 14 0V6.2"/>' },
  },
} satisfies IconSet
