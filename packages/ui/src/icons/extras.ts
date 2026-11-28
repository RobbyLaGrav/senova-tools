// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Gap-fill icons drawn for names the library uses that the main sets left out.
import type { IconSet } from "./types.ts"

export default {
  category: "Objects",
  icons: {
    "binoculars": { tags: ["search", "explore", "lookout", "discover"], body: '<circle data-duo cx="7" cy="16" r="4"/><circle data-duo cx="17" cy="16" r="4"/><circle cx="7" cy="16" r="4"/><circle cx="17" cy="16" r="4"/><path d="M5 12.6 6.5 6a2 2 0 0 1 3.9.4V13"/><path d="M19 12.6 17.5 6a2 2 0 0 0-3.9.4V13"/><path d="M10.4 10h3.2"/>' },
    "ghost": { tags: ["empty", "halloween", "spooky", "hidden"], category: "Symbols", body: '<path data-duo d="M5 20V11a7 7 0 0 1 14 0v9l-2.3-1.6L14.3 20 12 18.4 9.7 20l-2.4-1.6z"/><path d="M5 20V11a7 7 0 0 1 14 0v9l-2.3-1.6L14.3 20 12 18.4 9.7 20l-2.4-1.6z"/><circle data-fill cx="9.5" cy="10.5" r="1.1"/><circle data-fill cx="14.5" cy="10.5" r="1.1"/>' },
    "life-buoy": { tags: ["help", "support", "rescue", "lifesaver"], category: "Status", body: '<circle data-duo cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="m5.6 5.6 3.9 3.9"/><path d="m14.5 14.5 3.9 3.9"/><path d="m18.4 5.6-3.9 3.9"/><path d="m9.5 14.5-3.9 3.9"/>' },
    "image-off": { tags: ["no image", "broken", "missing", "placeholder"], category: "Media", body: '<path data-duo d="M6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11A2.5 2.5 0 0 1 6.5 4z"/><path d="M8 4h9.5A2.5 2.5 0 0 1 20 6.5V16"/><path d="M18.6 19.6a2.5 2.5 0 0 1-1.1.4h-11A2.5 2.5 0 0 1 4 17.5v-11c0-.4.1-.8.3-1.1"/><path d="m4.5 16.5 4-4 3 3"/><circle cx="15" cy="9" r="1.4"/><path d="m3 3 18 18"/>' },
    "smile-plus": { tags: ["add reaction", "emoji", "react"], category: "People", body: '<path data-duo d="M20 12a8 8 0 1 1-8-8"/><path d="M20.5 12A8.5 8.5 0 1 1 12 3.5"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle data-fill cx="9" cy="10" r="1"/><circle data-fill cx="14" cy="10" r="1"/><path d="M19 2.5v5"/><path d="M16.5 5h5"/>' },
    "sword": { tags: ["battle", "game", "attack", "fight"], body: '<path data-duo d="M19.5 3.5 20.5 3.5 20.5 4.5 10 15l-1-1z"/><path d="M14 3.5h6.5V10L10 20.5"/><path d="M14 3.5 3.5 14"/><path d="m6.5 13 4.5 4.5"/><path d="m4.5 17.5 2 2"/><path d="M7 19.5 4.5 22"/>' },
    "vote": { tags: ["ballot", "election", "poll", "choose"], category: "Business", body: '<path data-duo d="M4 14h16v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z"/><path d="M4 14h16v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z"/><path d="M7 14V5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5V14"/><path d="m9.5 9 2 2 3.5-3.5"/><path d="M4 17h16"/>' },
    "mountain": { tags: ["landscape", "peak", "outdoors", "summit"], category: "Nature", body: '<path data-duo d="M2.5 19.5 9 8.5l3.5 5.5 2.5-3.5 6.5 9z"/><path d="M2.5 19.5 9 8.5l3.5 5.5 2.5-3.5 6.5 9z"/><path d="m7.3 11.4 1.7 1.3 1.6-1.4"/>' },
    "file-signature": { tags: ["contract", "sign", "agreement", "document"], category: "Files", body: '<path data-duo d="M6.5 3H13l5 5v11.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z"/><path d="M18 11V8l-5-5H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11"/><path d="M13 3v5h5"/><path d="M8 16.5c1-1.5 1.8-1.8 2.2-1 .4.8.8.8 1.5 0"/><path d="m14 19 5.5-5.5a1.4 1.4 0 0 1 2 2L16 21h-2z"/>' },
    "pizza": { tags: ["food", "slice", "lunch", "restaurant"], category: "Food & Drink", body: '<path data-duo d="M3.5 6.5a20 20 0 0 1 17 0L12 21z"/><path d="M3.5 6.5a20 20 0 0 1 17 0L12 21z"/><path d="M5 9.5a17 17 0 0 1 14 0"/><circle data-fill cx="10" cy="12.5" r="1.1"/><circle data-fill cx="14" cy="13" r="1"/><circle data-fill cx="12" cy="16.5" r="1"/>' },
  },
} satisfies IconSet
