// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Text",
  icons: {
    "bold": { tags: ["strong", "format", "weight", "text style"], body: '<path d="M6.5 12h6a3.75 3.75 0 0 0 0-7.5h-6V20h7a4 4 0 0 0 0-8"/>' },
    "italic": { tags: ["slanted", "emphasis", "format", "oblique"], body: '<path d="M10 4.5h8M6 19.5h8M14.5 4.5l-5 15"/>' },
    "underline": { tags: ["format", "underscore", "text style"], body: '<path d="M7 4v6.5a5 5 0 0 0 10 0V4M5.5 20.25h13"/>' },
    "strikethrough": { tags: ["strike", "cross out", "deleted text", "format"], body: '<path d="M16.4 7.6C15.6 6 14 5 12 5 9.4 5 7.6 6.4 7.6 8.4c0 1.3.8 2.4 2.4 3.1"/><path d="M15.6 14.2c.6.6.9 1.3.9 2.1 0 2.1-2 3.4-4.6 3.4-2.1 0-3.9-1-4.7-2.6"/><path d="M4 12.25h16"/>' },
    "align-left": { tags: ["text align", "left", "paragraph", "format"], body: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>' },
    "align-center": { tags: ["text align", "center", "middle", "paragraph"], body: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>' },
    "align-right": { tags: ["text align", "right", "paragraph", "format"], body: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>' },
    "align-justify": { tags: ["text align", "justify", "block", "paragraph"], body: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>' },
    "type": { tags: ["text", "font", "typography", "letter"], body: '<path d="M5 7.5V5h14v2.5M12 5v14M9.5 19h5"/>' },
    "text-size": { tags: ["font size", "scale text", "typography"], body: '<path d="M3.5 6.5V4.5h10v2M8.5 4.5v15M14 11.5v-1.5h6.5v1.5M17.25 10v9.5"/>' },
    "baseline": { tags: ["font color", "text color", "letter", "typography"], body: '<path d="m6.5 16 5.5-12 5.5 12M8.5 11.6h7M4.5 20h15"/>' },
    "quote": { tags: ["quotation", "blockquote", "testimonial", "citation"], body: '<path data-duo d="M4.5 8.5A1.5 1.5 0 0 1 6 7h3a1.5 1.5 0 0 1 1.5 1.5V12H6a1.5 1.5 0 0 1-1.5-1.5z"/><path data-duo d="M13.5 8.5A1.5 1.5 0 0 1 15 7h3a1.5 1.5 0 0 1 1.5 1.5V12H15a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M10.5 12V8.5A1.5 1.5 0 0 0 9 7H6a1.5 1.5 0 0 0-1.5 1.5v2A1.5 1.5 0 0 0 6 12h4.5c0 2.8-1.6 4.6-4.5 5.2"/><path d="M19.5 12V8.5A1.5 1.5 0 0 0 18 7h-3a1.5 1.5 0 0 0-1.5 1.5v2A1.5 1.5 0 0 0 15 12h4.5c0 2.8-1.6 4.6-4.5 5.2"/>' },
    "heading": { tags: ["title", "header", "h", "section"], body: '<path d="M6 4.5v15M18 4.5v15M6 12h12"/>' },
    "heading-1": { tags: ["h1", "title", "header", "level 1"], body: '<path d="M4 6v12M12 6v12M4 12h8"/><path d="M15.75 11.5l2.75-2.25V18"/>' },
    "heading-2": { tags: ["h2", "subtitle", "header", "level 2"], body: '<path d="M4 6v12M12 6v12M4 12h8"/><path d="M15.5 11.6a2.3 2.3 0 0 1 4.5.6c0 2.3-4.5 3.4-4.5 5.8h4.5"/>' },
    "heading-3": { tags: ["h3", "subheading", "header", "level 3"], body: '<path d="M4 6v12M12 6v12M4 12h8"/><path d="M15.6 10.8a2.2 2.2 0 0 1 4.2.6c0 1.2-1 2-2.3 2 1.5 0 2.6.9 2.6 2.3a2.4 2.4 0 0 1-4.6.9"/>' },
    "list-ordered": { tags: ["numbered list", "steps", "sequence", "ol"], body: '<path d="M11 5.5h9M11 9h6M11 15h9M11 18.5h6"/><path d="M4.5 5.6 6.3 4.25v5.75"/><path d="M4.4 15.6a1.6 1.6 0 0 1 3.1.55c0 1.5-3.1 1.9-3.1 3.6h3.1"/>' },
    "list-checks": { tags: ["checklist", "tasks", "done items", "todo"], body: '<path d="M11 5.5h9M11 9h6M11 15h9M11 18.5h6"/><path d="m4 7.25 1.75 1.75L9 5.75M4 16.75l1.75 1.75L9 15.25"/>' },
    "list-todo": { tags: ["tasks", "checklist", "to do", "pending"], body: '<path d="M11 5.5h9M11 9h6M11 15h9M11 18.5h6"/><path d="m4 7.25 1.75 1.75L9 5.75"/><rect x="4" y="14.5" width="4.5" height="4.5" rx="1.25"/>' },
    "indent": { tags: ["increase indent", "tab", "nest", "paragraph"], body: '<path d="M4 5h16M11 10h9M11 14h9M4 19h16"/><path d="m4.5 9 3 3-3 3"/>' },
    "outdent": { tags: ["decrease indent", "unindent", "paragraph"], body: '<path d="M4 5h16M11 10h9M11 14h9M4 19h16"/><path d="m7.5 9-3 3 3 3"/>' },
    "wrap-text": { tags: ["word wrap", "line break", "text flow"], body: '<path d="M4 6h16M4 18h4"/><path d="M4 12h12.5a3 3 0 0 1 0 6H12"/><path d="m14 16-2 2 2 2"/>' },
    "text-cursor": { tags: ["caret", "input", "i-beam", "type"], body: '<path d="M9 4h1.5A1.5 1.5 0 0 1 12 5.5v13a1.5 1.5 0 0 1-1.5 1.5H9M15 4h-1.5A1.5 1.5 0 0 0 12 5.5M15 20h-1.5a1.5 1.5 0 0 1-1.5-1.5M10 12h4"/>' },
    "text-select": { tags: ["selection", "highlight text", "select all"], body: '<path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8M20 16v1.5a2.5 2.5 0 0 1-2.5 2.5H16M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16"/><path d="M8.5 10h7M8.5 14h4.5"/>' },
    "pilcrow": { tags: ["paragraph", "formatting marks", "section"], body: '<path data-duo d="M13 4.5h-2a4 4 0 0 0 0 8h2z"/><path d="M17 4.5v15M13 4.5v15M18.5 4.5H11a4 4 0 0 0 0 8h2"/>' },
    "subscript": { tags: ["chemical", "formula", "below", "format"], body: '<path d="m4.5 5.5 8 10M12.5 5.5l-8 10"/><path d="M15.2 16.3a2 2 0 0 1 3.9.5c0 1.6-3.9 2.2-3.9 4.2h3.9"/>' },
    "superscript": { tags: ["exponent", "power", "above", "format"], body: '<path d="m4.5 8.5 8 10M12.5 8.5l-8 10"/><path d="M15.2 5.3a2 2 0 0 1 3.9.5c0 1.6-3.9 2.2-3.9 4.2h3.9"/>' },
    "remove-formatting": { tags: ["clear format", "plain text", "reset style"], body: '<path d="M5 6.5v-2h12v2M11 4.5v15M9 19.5h4"/><path d="m15 14.5 5 5M20 14.5l-5 5"/>' },
  },
} satisfies IconSet
