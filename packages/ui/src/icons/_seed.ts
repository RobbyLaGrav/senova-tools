// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Style reference set. Every Senova icon follows these: 24 grid, 2px live-area padding, 1.75 stroke, round caps,
// softened corners (rx 2.5-3 on rectangles), and a data-duo shape for the duotone variant.
import type { IconSet } from "./types.ts"

export default {
  category: "Interface",
  icons: {
    "senova": { tags: ["logo", "brand"], category: "Brand", body: '<rect data-duo x="3" y="3" width="18" height="18" rx="5"/><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M15.5 8.3c-.9-.8-2.1-1.2-3.4-1.2-2.1 0-3.6 1.1-3.6 2.7 0 3.5 7 2.1 7 4.6 0 1-1.1 1.9-2.9 1.9-1.4 0-2.6-.5-3.6-1.4"/>' },
    "search": { tags: ["find", "magnifier", "lookup"], body: '<circle data-duo cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="M8 8.6a3.2 3.2 0 0 1 2.4-1.3"/>' },
    "settings": { tags: ["gear", "preferences", "cog"], body: '<path data-duo d="M12 3.5 14 5l2.4-.3 1 2.2 2.2 1-.3 2.4L20.5 12 19.3 14l.3 2.4-2.2 1-1 2.2-2.4-.3L12 20.5 10 19.3l-2.4.3-1-2.2-2.2-1 .3-2.4L3.5 12 4.7 10l-.3-2.4 2.2-1 1-2.2 2.4.3z"/><path d="M12 3.5 14 5l2.4-.3 1 2.2 2.2 1-.3 2.4L20.5 12 19.3 14l.3 2.4-2.2 1-1 2.2-2.4-.3L12 20.5 10 19.3l-2.4.3-1-2.2-2.2-1 .3-2.4L3.5 12 4.7 10l-.3-2.4 2.2-1 1-2.2 2.4.3z"/><circle cx="12" cy="12" r="3"/>' },
    "home": { tags: ["house", "start", "dashboard"], body: '<path data-duo d="M4.5 10.2 12 4l7.5 6.2V18a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z"/><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 9.8V18a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V9.8"/><path d="M10 20v-4.5a2 2 0 0 1 4 0V20"/>' },
    "check": { tags: ["done", "tick", "confirm"], body: '<path d="m4.5 12.5 4.8 4.8L19.5 7"/>' },
    "x": { tags: ["close", "cancel", "remove"], body: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>' },
    "plus": { tags: ["add", "new", "create"], body: '<path d="M12 5v14"/><path d="M5 12h14"/>' },
    "bell": { tags: ["notification", "alert", "reminder"], category: "Communication", body: '<path data-duo d="M6 10a6 6 0 0 1 12 0c0 4.5 1.8 6 2 6.5H4c.2-.5 2-2 2-6.5z"/><path d="M6 10a6 6 0 0 1 12 0c0 4.5 1.8 6 2 6.5H4c.2-.5 2-2 2-6.5z"/><path d="M10 19.5a2.2 2.2 0 0 0 4 0"/>' },
    "sparkles": { tags: ["ai", "magic", "new", "generate"], category: "AI", body: '<path data-duo d="M10 3.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z"/><path d="M10 3.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z"/><path d="M18 14.5c.3 1.6 1 2.4 2.5 2.7-1.5.3-2.2 1-2.5 2.6-.3-1.6-1-2.3-2.5-2.6 1.5-.3 2.2-1.1 2.5-2.7z"/><circle data-fill cx="18.5" cy="5" r="1"/>' },
  },
} satisfies IconSet
