// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

const palm = "M9 14.5V6.5a1.3 1.3 0 0 1 2.6 0V11V4.8a1.3 1.3 0 0 1 2.6 0V11V5.6a1.3 1.3 0 0 1 2.6 0V11.5V8a1.3 1.3 0 0 1 2.6 0v6.5a6 6 0 0 1-6 6h-1.2a4.5 4.5 0 0 1-3.2-1.3l-4.1-4.4a1.5 1.5 0 0 1 2.1-2.1z"

export default {
  category: "Symbols",
  icons: {
    "hand-stop": { tags: ["stop", "halt", "high five", "palm", "raised hand"], body: `<path data-duo d="${palm}"/><path d="${palm}"/>` },
    "hand-wave": { tags: ["wave", "hello", "hi", "goodbye", "greeting"], body: `<path data-duo d="${palm}"/><path d="${palm}"/><path d="M4.5 7.5a6 6 0 0 1 1.8-3.8M3 4.8a8 8 0 0 1 1.5-2"/><path d="M21.5 4.5a6 6 0 0 0-1.6-2.2"/>` },
    "hand-point": { tags: ["point up", "pointer", "attention", "index finger", "one"], body: '<path data-duo d="M9 14V4.5a1.3 1.3 0 0 1 2.6 0v6a1.3 1.3 0 0 1 2.6 0v.5a1.3 1.3 0 0 1 2.6 0v.5a1.3 1.3 0 0 1 2.6 0v3a6 6 0 0 1-6 6h-1.2a4.5 4.5 0 0 1-3.2-1.3l-4.1-4.4a1.5 1.5 0 0 1 2.1-2.1z"/><path d="M9 14V4.5a1.3 1.3 0 0 1 2.6 0v6a1.3 1.3 0 0 1 2.6 0v.5a1.3 1.3 0 0 1 2.6 0v.5a1.3 1.3 0 0 1 2.6 0v3a6 6 0 0 1-6 6h-1.2a4.5 4.5 0 0 1-3.2-1.3l-4.1-4.4a1.5 1.5 0 0 1 2.1-2.1z"/>' },
    "clap": { tags: ["applause", "clapping", "bravo", "congrats", "well done"], body: `<path data-duo d="${palm}"/><path d="M6.5 11.5V8a1.3 1.3 0 0 1 2.5-.5"/><path d="${palm}"/><path d="M19.5 4.5 21 3M20.5 7l1.5-.3M17.5 3.5V2"/>` },
    "ok-hand": { tags: ["okay", "perfect", "fine", "agree", "gesture"], body: '<path data-duo d="M11 11V5.8a1.3 1.3 0 0 1 2.6 0V11V6.6a1.3 1.3 0 0 1 2.6 0v4.9V8.3a1.3 1.3 0 0 1 2.6 0V15a6 6 0 0 1-6 6h-2a5 5 0 0 1-5-5v-3.5A3.5 3.5 0 0 1 9.3 9c.8 0 1.4.3 1.7.7z"/><path d="M11 11V5.8a1.3 1.3 0 0 1 2.6 0V11V6.6a1.3 1.3 0 0 1 2.6 0v4.9V8.3a1.3 1.3 0 0 1 2.6 0V15a6 6 0 0 1-6 6h-2a5 5 0 0 1-5-5v-3.5A3.5 3.5 0 0 1 9.3 9c.8 0 1.4.3 1.7.7z"/><circle cx="9.3" cy="13.3" r="1.7"/>' },
    "peace": { tags: ["victory", "two", "peace sign", "gesture", "v sign"], body: '<path data-duo d="M9 12.5 7 5.6a1.3 1.3 0 0 1 2.5-.7l1.9 6.1L13 4.8a1.3 1.3 0 0 1 2.5.6L14 12a1.3 1.3 0 0 1 2.6 0v.3a1.3 1.3 0 0 1 2.4.7V15a6 6 0 0 1-6 6h-1.2a4.5 4.5 0 0 1-3.2-1.3l-3-3.4a1.5 1.5 0 0 1 2.2-2L9 15.5z"/><path d="M9 12.5 7 5.6a1.3 1.3 0 0 1 2.5-.7l1.9 6.1L13 4.8a1.3 1.3 0 0 1 2.5.6L14 12a1.3 1.3 0 0 1 2.6 0v.3a1.3 1.3 0 0 1 2.4.7V15a6 6 0 0 1-6 6h-1.2a4.5 4.5 0 0 1-3.2-1.3l-3-3.4a1.5 1.5 0 0 1 2.2-2L9 15.5z"/>' },
    "fist": { tags: ["power", "solidarity", "strength", "punch", "fist bump"], body: '<path data-duo d="M6 8.5a1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0v5a6 6 0 0 1-6 6h-1a5 5 0 0 1-5-5z"/><path d="M6 8.5a1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0v5a6 6 0 0 1-6 6h-1a5 5 0 0 1-5-5z"/><path d="M9 8.5v2.5M12 8.5v2.5M15 8.5v2.5"/><path d="M6 12.5h5.5a1.5 1.5 0 0 1 0 3H9"/>' },
    "ampersand": { tags: ["and", "symbol", "plus", "together"], body: '<path d="M18.5 20 8.8 9.6a3.2 3.2 0 1 1 4.2-.6L8.2 12.3a4.2 4.2 0 0 0 4.4 7.3c2-.6 3.7-2.6 4.6-5.3"/>' },
    "copyright": { tags: ["copyright", "legal", "rights", "license"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5a3.5 3.5 0 1 0 0 5"/>' },
    "registered": { tags: ["registered trademark", "legal", "brand", "r"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M9.5 16.5v-9h3a2.5 2.5 0 0 1 0 5h-3M12.5 12.5l2.5 4"/>' },
    "trademark": { tags: ["tm", "brand", "legal", "mark"], body: '<path d="M3 7h7M6.5 7v10"/><path d="M13 17V7l4 6 4-6v10"/>' },
    "section": { tags: ["paragraph", "legal", "clause", "law", "section sign"], body: '<path d="M15 6.5c-.5-1.5-1.7-2.5-3.2-2.5-1.8 0-3.3 1.1-3.3 2.7 0 3.6 7 3 7 6.6 0 1.4-1.2 2.4-2.7 2.7"/><path d="M9 17.5c.5 1.5 1.7 2.5 3.2 2.5 1.8 0 3.3-1.1 3.3-2.7 0-3.6-7-3-7-6.6 0-1.4 1.2-2.4 2.7-2.7"/>' },
    "equal": { tags: ["equals", "math", "same", "result"], body: '<path d="M5 9h14M5 15h14"/>' },
    "not-equal": { tags: ["unequal", "math", "different", "inequality"], body: '<path d="M5 9h14M5 15h14"/><path d="M16 4.5 8 19.5"/>' },
    "divide": { tags: ["division", "math", "split", "obelus"], body: '<path d="M5 12h14"/><circle data-fill cx="12" cy="6.5" r="1.5"/><circle data-fill cx="12" cy="17.5" r="1.5"/>' },
    "multiply": { tags: ["times", "math", "product", "multiplication"], body: '<path d="M7 7l10 10M17 7 7 17"/>' },
    "plus-minus": { tags: ["tolerance", "math", "approximately", "more or less"], body: '<path d="M12 4v9M7.5 8.5h9M7.5 18.5h9"/>' },
    "square-root": { tags: ["radical", "math", "root", "sqrt"], body: '<path d="M3 12.5h2.5L9 20l5-16h7"/>' },
    "pi": { tags: ["math", "constant", "circle", "greek"], body: '<path d="M4 7.5c1-1.5 2.5-2 4-2h12"/><path d="M9 5.5V19M15 5.5v11a2.5 2.5 0 0 0 2.5 2.5"/>' },
    "omega": { tags: ["ohm", "resistance", "greek", "last"], body: '<path d="M4 19.5h4.5v-1.7A7 7 0 1 1 15.5 17.8v1.7H20"/>' },
    "degree": { tags: ["temperature", "celsius", "angle", "weather"], body: '<circle cx="6" cy="7" r="2.5"/><path d="M19.5 9a5 5 0 1 0 0 7"/>' },
    "currency": { tags: ["money", "generic currency", "symbol", "exchange"], body: '<circle data-duo cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="5"/><path d="M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3"/>' },
    "shift": { tags: ["shift key", "keyboard", "uppercase", "modifier"], body: '<path data-duo d="M12 3.5 3.5 12.5H8V20h8v-7.5h4.5z"/><path d="M12 3.5 3.5 12.5H8V20h8v-7.5h4.5z"/>' },
    "caps-lock": { tags: ["capitals", "keyboard", "uppercase", "lock"], body: '<path data-duo d="M12 3.5 3.5 12H8v4h8v-4h4.5z"/><path d="M12 3.5 3.5 12H8v4h8v-4h4.5z"/><path d="M8 20h8"/>' },
    "enter-key": { tags: ["return", "enter", "keyboard", "submit", "new line"], body: '<path d="M19.5 5v6.5a2.5 2.5 0 0 1-2.5 2.5H5"/><path d="M9 10l-4 4 4 4"/>' },
  },
} satisfies IconSet
