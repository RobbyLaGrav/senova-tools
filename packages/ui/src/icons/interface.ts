// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Interface",
  icons: {
    // Basics and menus
    "minus": { tags: ["subtract", "remove", "less", "dash", "collapse"], body: '<path d="M5 12h14"/>' },
    "more-horizontal": { tags: ["menu", "options", "overflow", "dots", "ellipsis"], body: '<circle data-fill cx="5.5" cy="12" r="1.6"/><circle data-fill cx="12" cy="12" r="1.6"/><circle data-fill cx="18.5" cy="12" r="1.6"/>' },
    "more-vertical": { tags: ["menu", "options", "overflow", "kebab", "dots"], body: '<circle data-fill cx="12" cy="5.5" r="1.6"/><circle data-fill cx="12" cy="12" r="1.6"/><circle data-fill cx="12" cy="18.5" r="1.6"/>' },
    "ellipsis": { tags: ["more", "dots", "truncate", "continue", "loading"], body: '<circle data-fill cx="6" cy="12" r="1.15"/><circle data-fill cx="12" cy="12" r="1.15"/><circle data-fill cx="18" cy="12" r="1.15"/>' },
    "ellipsis-vertical": { tags: ["more", "dots", "kebab", "options"], body: '<circle data-fill cx="12" cy="6" r="1.15"/><circle data-fill cx="12" cy="12" r="1.15"/><circle data-fill cx="12" cy="18" r="1.15"/>' },
    "menu": { tags: ["hamburger", "navigation", "lines", "drawer", "bars"], body: '<path d="M4 6.5h16"/><path d="M4 12h16"/><path d="M4 17.5h16"/>' },
    "grip-vertical": { tags: ["drag", "handle", "reorder", "dots", "move"], body: '<circle data-fill cx="9" cy="6" r="1.3"/><circle data-fill cx="15" cy="6" r="1.3"/><circle data-fill cx="9" cy="12" r="1.3"/><circle data-fill cx="15" cy="12" r="1.3"/><circle data-fill cx="9" cy="18" r="1.3"/><circle data-fill cx="15" cy="18" r="1.3"/>' },
    "grip-horizontal": { tags: ["drag", "handle", "reorder", "dots", "resize"], body: '<circle data-fill cx="6" cy="9" r="1.3"/><circle data-fill cx="12" cy="9" r="1.3"/><circle data-fill cx="18" cy="9" r="1.3"/><circle data-fill cx="6" cy="15" r="1.3"/><circle data-fill cx="12" cy="15" r="1.3"/><circle data-fill cx="18" cy="15" r="1.3"/>' },

    // Search and zoom
    "search-x": { tags: ["clear search", "no results", "not found", "cancel"], body: '<circle data-duo cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="m8.5 8.5 4 4M12.5 8.5l-4 4"/>' },
    "zoom-in": { tags: ["magnify", "enlarge", "scale up", "plus"], body: '<circle data-duo cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="M10.5 8v5M8 10.5h5"/>' },
    "zoom-out": { tags: ["shrink", "reduce", "scale down", "minus"], body: '<circle data-duo cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="M8 10.5h5"/>' },

    // Controls and filters
    "settings-2": { tags: ["preferences", "controls", "options", "tune", "adjust"], body: '<circle data-duo cx="14.5" cy="8" r="2.5"/><circle data-duo cx="9.5" cy="16" r="2.5"/><path d="M4 8h8M17 8h3M4 16h3M12 16h8"/><circle cx="14.5" cy="8" r="2.5"/><circle cx="9.5" cy="16" r="2.5"/>' },
    "sliders-horizontal": { tags: ["controls", "adjust", "filter", "settings", "equalizer"], body: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h10.5M18.5 18h1.5"/><path d="M15 4v4M9 10v4M16.5 16v4"/>' },
    "sliders-vertical": { tags: ["controls", "adjust", "mixer", "settings", "equalizer"], body: '<path d="M6 20v-9M6 7V4M12 20v-3M12 13V4M18 20v-10.5M18 5.5V4"/><path d="M4 9h4M10 15h4M16 7.5h4"/>' },
    "filter": { tags: ["funnel", "refine", "narrow", "sieve"], body: '<path data-duo d="M4.5 4.5h15a.6.6 0 0 1 .5 1L14 13v5.5l-4 2V13L4 5.5a.6.6 0 0 1 .5-1z"/><path d="M4.5 4.5h15a.6.6 0 0 1 .5 1L14 13v5.5l-4 2V13L4 5.5a.6.6 0 0 1 .5-1z"/>' },
    "filter-x": { tags: ["clear filter", "remove filter", "reset", "funnel"], body: '<path data-duo d="M4 4.5h13a.6.6 0 0 1 .5 1L12.5 12v5l-3.5 2v-7L3.5 5.5a.6.6 0 0 1 .5-1z"/><path d="M4 4.5h13a.6.6 0 0 1 .5 1L12.5 12v5l-3.5 2v-7L3.5 5.5a.6.6 0 0 1 .5-1z"/><path d="m15.5 14.5 5 5M20.5 14.5l-5 5"/>' },
    "list-filter": { tags: ["filter", "sort", "refine", "options"], body: '<path d="M4 7h16"/><path d="M7 12h10"/><path d="M10 17h4"/>' },
    "sort-asc": { tags: ["ascending", "order", "sort up", "smallest first"], body: '<path d="M7 19V5"/><path d="M3.5 8.5 7 5l3.5 3.5"/><path d="M13.5 6.5h3M13.5 12h5M13.5 17.5h7"/>' },
    "sort-desc": { tags: ["descending", "order", "sort down", "largest first"], body: '<path d="M7 5v14"/><path d="m3.5 15.5 3.5 3.5 3.5-3.5"/><path d="M13.5 6.5h7M13.5 12h5M13.5 17.5h3"/>' },

    // Visibility, session, state
    "eye": { tags: ["view", "show", "visible", "preview", "watch"], body: '<path data-duo d="M2.5 12C4.6 7.9 8 5.5 12 5.5s7.4 2.4 9.5 6.5c-2.1 4.1-5.5 6.5-9.5 6.5S4.6 16.1 2.5 12z"/><path d="M2.5 12C4.6 7.9 8 5.5 12 5.5s7.4 2.4 9.5 6.5c-2.1 4.1-5.5 6.5-9.5 6.5S4.6 16.1 2.5 12z"/><circle cx="12" cy="12" r="3"/>' },
    "eye-off": { tags: ["hide", "hidden", "invisible", "private", "mask"], body: '<path data-duo d="M2.5 12C4.6 7.9 8 5.5 12 5.5s7.4 2.4 9.5 6.5c-2.1 4.1-5.5 6.5-9.5 6.5S4.6 16.1 2.5 12z"/><path d="M8.2 6.4A9.6 9.6 0 0 1 12 5.5c4 0 7.4 2.4 9.5 6.5a12 12 0 0 1-2.2 3M15.8 17.6a9.6 9.6 0 0 1-3.8.9c-4 0-7.4-2.4-9.5-6.5a12 12 0 0 1 2.2-3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m4 4 16 16"/>' },
    "log-in": { tags: ["sign in", "enter", "login", "access"], body: '<path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14"/><path d="M4 12h11"/><path d="m11 8 4 4-4 4"/>' },
    "log-out": { tags: ["sign out", "exit", "logout", "leave"], body: '<path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10"/><path d="M9 12h11"/><path d="m16 8 4 4-4 4"/>' },
    "power": { tags: ["on", "off", "shutdown", "switch", "standby"], body: '<path d="M12 3.5V11"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>' },
    "toggle-left": { tags: ["switch", "off", "disabled", "control"], body: '<rect data-duo x="2.5" y="6.5" width="19" height="11" rx="5.5"/><rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><circle cx="8" cy="12" r="2.75"/>' },
    "toggle-right": { tags: ["switch", "on", "enabled", "control"], body: '<rect data-duo x="2.5" y="6.5" width="19" height="11" rx="5.5"/><rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><circle data-fill cx="16" cy="12" r="3.25"/>' },
    "plus-circle": { tags: ["add", "new", "create", "insert"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>' },
    "minus-circle": { tags: ["remove", "subtract", "delete", "less"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>' },
    "square-plus": { tags: ["add", "new", "create", "plus box"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 8v8M8 12h8"/>' },
    "square-minus": { tags: ["remove", "collapse", "minus box", "indeterminate"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 12h8"/>' },
    "square-check": { tags: ["checkbox", "checked", "done", "task", "selected"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8 12.3 2.8 2.8L16.2 9.5"/>' },
    "check-check": { tags: ["read", "seen", "delivered", "done all", "double check"], body: '<path d="m2.5 12.5 4.3 4.3L16 7.5"/><path d="m11.5 15.2 1.6 1.6L21.5 7.5"/>' },

    // Keys
    "command": { tags: ["cmd", "mac", "shortcut", "keyboard", "key"], body: '<path d="M9 6.5A2.5 2.5 0 1 0 6.5 9h11A2.5 2.5 0 1 0 15 6.5v11a2.5 2.5 0 1 0 2.5-2.5h-11A2.5 2.5 0 1 0 9 17.5z"/>' },
    "option": { tags: ["alt", "mac", "modifier", "keyboard", "key"], body: '<path d="M4 6h5l6 12h5"/><path d="M14 6h6"/>' },
    "delete": { tags: ["backspace", "erase", "remove", "clear", "key"], body: '<path data-duo d="M9.2 5h9.3A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5H9.2a2 2 0 0 1-1.5-.7L3 12l4.7-6.3a2 2 0 0 1 1.5-.7z"/><path d="M9.2 5h9.3A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5H9.2a2 2 0 0 1-1.5-.7L3 12l4.7-6.3a2 2 0 0 1 1.5-.7z"/><path d="m11.5 9.5 5 5M16.5 9.5l-5 5"/>' },
    "enter": { tags: ["return", "key", "submit", "newline", "keyboard"], body: '<rect data-duo x="3" y="4.5" width="18" height="15" rx="3"/><rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M16 8.5V11a2 2 0 0 1-2 2H8.5"/><path d="m10.5 10.5-2.5 2.5 2.5 2.5"/>' },
    "tab": { tags: ["key", "indent", "keyboard", "next field"], body: '<path d="M4 8h12M12.5 4.5 16 8l-3.5 3.5M20 4v8"/><path d="M20 16H8M11.5 12.5 8 16l3.5 3.5M4 12v8"/>' },
    "keyboard": { tags: ["type", "input", "keys", "shortcuts", "text entry"], body: '<rect data-duo x="2.5" y="5.5" width="19" height="13" rx="3"/><rect x="2.5" y="5.5" width="19" height="13" rx="3"/><path d="M6.5 9.5h.01M10 9.5h.01M14 9.5h.01M17.5 9.5h.01M8.2 12.5h.01M12 12.5h.01M15.8 12.5h.01"/><path d="M8.5 15.5h7"/>' },

    // Pointer and hand
    "mouse-pointer": { tags: ["cursor", "select", "arrow", "pointer", "click"], body: '<path data-duo d="M5 4.5 18.5 10l-5.7 2.3-2.3 5.7z"/><path d="M5 4.5 18.5 10l-5.7 2.3-2.3 5.7z"/><path d="m12.8 12.3 6 6"/>' },
    "mouse-pointer-click": { tags: ["click", "cursor", "select", "tap", "interact"], body: '<path data-duo d="M9 9l11 4.3-4.8 1.9-1.9 4.8z"/><path d="M9 9l11 4.3-4.8 1.9-1.9 4.8z"/><path d="M9 3.5V6M3.5 9H6M5.1 5.1l1.6 1.6"/>' },
    "hand": { tags: ["grab", "pan", "stop", "wave", "palm"], body: '<path data-duo d="M8 14V7a1.5 1.5 0 0 1 3 0V5.5a1.5 1.5 0 0 1 3 0V7a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v5c0 3.6-2.9 6.5-6.5 6.5h-1c-2.2 0-3.6-.9-4.9-2.6l-3.2-3.4a1.5 1.5 0 0 1 2.2-2z"/><path d="M8 14V7a1.5 1.5 0 0 1 3 0V5.5a1.5 1.5 0 0 1 3 0V7a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v5c0 3.6-2.9 6.5-6.5 6.5h-1c-2.2 0-3.6-.9-4.9-2.6l-3.2-3.4a1.5 1.5 0 0 1 2.2-2z"/><path d="M11 7v4.5M14 7v4.5M17 9v3"/>' },

    // Time and progress
    "history": { tags: ["recent", "past", "time", "log", "revert"], body: '<circle data-duo cx="12" cy="12" r="7.5"/><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M6.7 3.2v3.5h3.5"/><path d="M12 8v4l2.5 2.5"/>' },
    "loader": { tags: ["loading", "spinner", "wait", "busy", "progress"], body: '<path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/><path d="m6 6 2.1 2.1M15.9 15.9 18 18M6 18l2.1-2.1M15.9 8.1 18 6"/>' },
    "loader-circle": { tags: ["loading", "spinner", "wait", "busy", "pending"], body: '<path d="M20.5 12A8.5 8.5 0 1 1 12 3.5"/>' },
  },
} satisfies IconSet
