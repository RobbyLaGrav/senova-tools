// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Arrows",
  icons: {
    // Straight arrows
    "arrow-right": { tags: ["next", "forward", "continue", "east"], body: '<path d="M4 12h15.5"/><path d="m13.5 6 6 6-6 6"/>' },
    "arrow-left": { tags: ["back", "previous", "return", "west"], body: '<path d="M20 12H4.5"/><path d="m10.5 6-6 6 6 6"/>' },
    "arrow-up": { tags: ["top", "north", "ascend", "raise"], body: '<path d="M12 20V4.5"/><path d="m6 10.5 6-6 6 6"/>' },
    "arrow-down": { tags: ["bottom", "south", "descend", "lower"], body: '<path d="M12 4v15.5"/><path d="m6 13.5 6 6 6-6"/>' },
    "arrow-up-right": { tags: ["diagonal", "northeast", "open", "trend"], body: '<path d="M6.5 17.5 17.5 6.5"/><path d="M9 6.5h8.5V15"/>' },
    "arrow-up-left": { tags: ["diagonal", "northwest", "back"], body: '<path d="M17.5 17.5 6.5 6.5"/><path d="M6.5 15V6.5H15"/>' },
    "arrow-down-right": { tags: ["diagonal", "southeast", "decline"], body: '<path d="M6.5 6.5l11 11"/><path d="M17.5 9v8.5H9"/>' },
    "arrow-down-left": { tags: ["diagonal", "southwest", "incoming"], body: '<path d="M17.5 6.5l-11 11"/><path d="M6.5 9v8.5H15"/>' },
    "arrow-right-left": { tags: ["swap", "exchange", "transfer", "switch", "horizontal"], body: '<path d="M4 8h15"/><path d="m15.5 4.5 3.5 3.5-3.5 3.5"/><path d="M20 16H5"/><path d="m8.5 12.5-3.5 3.5 3.5 3.5"/>' },
    "arrow-up-down": { tags: ["sort", "swap", "reorder", "vertical", "exchange"], body: '<path d="M8 19.5V5"/><path d="m4.5 8.5 3.5-3.5 3.5 3.5"/><path d="M16 4.5V19"/><path d="m12.5 15.5 3.5 3.5 3.5-3.5"/>' },
    "arrows-up-down": { tags: ["resize", "vertical", "height", "stretch"], body: '<path d="M12 4v16"/><path d="m8 7.5 4-3.5 4 3.5"/><path d="m8 16.5 4 3.5 4-3.5"/>' },
    "arrows-left-right": { tags: ["resize", "horizontal", "width", "stretch"], body: '<path d="M4 12h16"/><path d="M7.5 8 4 12l3.5 4"/><path d="m16.5 8 3.5 4-3.5 4"/>' },
    "move": { tags: ["drag", "pan", "reposition", "arrows", "four-way"], body: '<path d="M12 3.5v17M3.5 12h17"/><path d="m9.5 6 2.5-2.5L14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5 3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>' },
    "arrow-down-to-line": { tags: ["download", "bottom", "end", "save"], body: '<path d="M12 4v11.5"/><path d="m7 10.5 5 5 5-5"/><path d="M5 20h14"/>' },
    "arrow-up-to-line": { tags: ["top", "start", "upload", "beginning"], body: '<path d="M5 4h14"/><path d="M12 20V8.5"/><path d="m7 13.5 5-5 5 5"/>' },
    "arrow-right-to-line": { tags: ["end", "last", "collapse", "tab"], body: '<path d="M20 5v14"/><path d="M4 12h11.5"/><path d="m10.5 7 5 5-5 5"/>' },
    "arrow-left-to-line": { tags: ["start", "first", "home", "beginning"], body: '<path d="M4 5v14"/><path d="M20 12H8.5"/><path d="m13.5 7-5 5 5 5"/>' },

    // Arrows in circles
    "circle-arrow-right": { tags: ["next", "forward", "go", "proceed"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M8 12h7.5"/><path d="m12.5 8.5 3.5 3.5-3.5 3.5"/>' },
    "circle-arrow-left": { tags: ["back", "previous", "return"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M16 12H8.5"/><path d="M11.5 8.5 8 12l3.5 3.5"/>' },
    "circle-arrow-up": { tags: ["up", "top", "upgrade", "raise"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 16V8.5"/><path d="M8.5 11.5 12 8l3.5 3.5"/>' },
    "circle-arrow-down": { tags: ["down", "bottom", "download", "lower"], body: '<circle data-duo cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 8v7.5"/><path d="m8.5 12.5 3.5 3.5 3.5-3.5"/>' },

    // Chevrons
    "chevron-right": { tags: ["next", "forward", "expand", "caret"], body: '<path d="m9.5 6 6 6-6 6"/>' },
    "chevron-left": { tags: ["back", "previous", "collapse", "caret"], body: '<path d="m14.5 6-6 6 6 6"/>' },
    "chevron-up": { tags: ["collapse", "less", "up", "caret"], body: '<path d="m6 14.5 6-6 6 6"/>' },
    "chevron-down": { tags: ["expand", "more", "dropdown", "caret"], body: '<path d="m6 9.5 6 6 6-6"/>' },
    "chevrons-right": { tags: ["forward", "skip", "fast forward", "double"], body: '<path d="m6 6.5 5.5 5.5L6 17.5"/><path d="m12.5 6.5 5.5 5.5-5.5 5.5"/>' },
    "chevrons-left": { tags: ["rewind", "back", "skip", "double"], body: '<path d="M18 6.5 12.5 12l5.5 5.5"/><path d="M11.5 6.5 6 12l5.5 5.5"/>' },
    "chevrons-up": { tags: ["top", "collapse all", "double", "priority"], body: '<path d="m6.5 18 5.5-5.5 5.5 5.5"/><path d="M6.5 11.5 12 6l5.5 5.5"/>' },
    "chevrons-down": { tags: ["bottom", "expand all", "double", "scroll"], body: '<path d="m6.5 6 5.5 5.5L17.5 6"/><path d="m6.5 12.5 5.5 5.5 5.5-5.5"/>' },
    "chevrons-up-down": { tags: ["select", "sort", "dropdown", "combobox", "expand"], body: '<path d="M7.5 9 12 4.5 16.5 9"/><path d="m7.5 15 4.5 4.5 4.5-4.5"/>' },
    "chevrons-down-up": { tags: ["collapse", "fold", "compress", "vertical"], body: '<path d="M7.5 4 12 8l4.5-4"/><path d="M7.5 20 12 16l4.5 4"/><path d="M5 12h14"/>' },
    "chevrons-left-right": { tags: ["horizontal", "code", "expand", "resize"], body: '<path d="M9 7.5 4.5 12 9 16.5"/><path d="m15 7.5 4.5 4.5-4.5 4.5"/>' },
    "chevron-first": { tags: ["first", "start", "beginning", "pagination"], body: '<path d="m16.5 6-6 6 6 6"/><path d="M7.5 6v12"/>' },
    "chevron-last": { tags: ["last", "end", "pagination"], body: '<path d="m7.5 6 6 6-6 6"/><path d="M16.5 6v12"/>' },

    // Carets (solid triangles)
    "caret-down": { tags: ["dropdown", "triangle", "expand", "sort"], body: '<path data-fill d="M7 9.5h10L12 15z"/><path d="M7 9.5h10L12 15z"/>' },
    "caret-up": { tags: ["triangle", "collapse", "sort"], body: '<path data-fill d="M7 14.5h10L12 9z"/><path d="M7 14.5h10L12 9z"/>' },
    "caret-left": { tags: ["triangle", "previous", "back"], body: '<path data-fill d="M14.5 7v10L9 12z"/><path d="M14.5 7v10L9 12z"/>' },
    "caret-right": { tags: ["triangle", "next", "play", "expand"], body: '<path data-fill d="M9.5 7v10l5.5-5z"/><path d="M9.5 7v10l5.5-5z"/>' },

    // Corner arrows
    "corner-down-left": { tags: ["return", "enter", "reply", "newline"], body: '<path d="M19 4.5V11a3.5 3.5 0 0 1-3.5 3.5H5"/><path d="M9.5 10 5 14.5 9.5 19"/>' },
    "corner-down-right": { tags: ["indent", "forward", "subitem", "child"], body: '<path d="M5 4.5V11a3.5 3.5 0 0 0 3.5 3.5H19"/><path d="m14.5 10 4.5 4.5-4.5 4.5"/>' },
    "corner-up-left": { tags: ["reply", "back", "undo", "return"], body: '<path d="M19 19.5V13a3.5 3.5 0 0 0-3.5-3.5H5"/><path d="M9.5 14 5 9.5 9.5 5"/>' },
    "corner-up-right": { tags: ["forward", "share", "redo", "send"], body: '<path d="M5 19.5V13a3.5 3.5 0 0 1 3.5-3.5H19"/><path d="M14.5 5 19 9.5 14.5 14"/>' },
    "corner-right-up": { tags: ["up", "turn", "rise"], body: '<path d="M4.5 19H11a3.5 3.5 0 0 0 3.5-3.5V5"/><path d="M10 9.5 14.5 5 19 9.5"/>' },
    "corner-right-down": { tags: ["down", "turn", "drop"], body: '<path d="M4.5 5H11a3.5 3.5 0 0 1 3.5 3.5V19"/><path d="m10 14.5 4.5 4.5 4.5-4.5"/>' },
    "corner-left-up": { tags: ["up", "turn", "back"], body: '<path d="M19.5 19H13a3.5 3.5 0 0 1-3.5-3.5V5"/><path d="M5 9.5 9.5 5 14 9.5"/>' },
    "corner-left-down": { tags: ["down", "turn", "drop"], body: '<path d="M19.5 5H13a3.5 3.5 0 0 0-3.5 3.5V19"/><path d="m5 14.5 4.5 4.5 4.5-4.5"/>' },

    // Rotation and cycles
    "rotate-cw": { tags: ["rotate", "clockwise", "turn", "redo", "spin"], body: '<path d="M20 12.6a8 8 0 1 1-2.34-5.66"/><path d="M17.7 3.4v3.5h-3.5"/>' },
    "rotate-ccw": { tags: ["rotate", "counterclockwise", "turn", "undo", "anticlockwise"], body: '<path d="M4 12.6a8 8 0 1 0 2.34-5.66"/><path d="M6.3 3.4v3.5h3.5"/>' },
    "refresh-cw": { tags: ["reload", "sync", "update", "retry", "renew"], body: '<path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3"/><path d="M17.3 3.2v3.5h-3.5"/><path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3"/><path d="M6.7 20.8v-3.5h3.5"/>' },
    "refresh-ccw": { tags: ["reload", "sync", "reset", "revert", "retry"], body: '<path d="M19.5 12a7.5 7.5 0 0 0-12.8-5.3"/><path d="M6.7 3.2v3.5h3.5"/><path d="M4.5 12a7.5 7.5 0 0 0 12.8 5.3"/><path d="M17.3 20.8v-3.5h-3.5"/>' },
    "repeat": { tags: ["loop", "cycle", "replay", "again"], body: '<path d="M4 11.5v-1A3.5 3.5 0 0 1 7.5 7H19"/><path d="m16 4 3 3-3 3"/><path d="M20 12.5v1a3.5 3.5 0 0 1-3.5 3.5H5"/><path d="m8 20-3-3 3-3"/>' },
    "repeat-2": { tags: ["loop", "retweet", "repost", "cycle", "recur"], body: '<path d="M4 17v-7a3 3 0 0 1 3-3h10"/><path d="m14 4 3 3-3 3"/><path d="M20 7v7a3 3 0 0 1-3 3H7"/><path d="m10 20-3-3 3-3"/>' },

    // Flow
    "split": { tags: ["fork", "branch", "diverge", "separate"], body: '<path d="M4 12h4.8a4 4 0 0 0 3.2-1.6l1.8-2.3A4 4 0 0 1 17 6.5h3M8.8 12a4 4 0 0 1 3.2 1.6l1.8 2.3a4 4 0 0 0 3.2 1.6h3"/><path d="m17 3.5 3 3-3 3M17 14.5l3 3-3 3"/>' },
    "merge": { tags: ["join", "combine", "converge", "unite"], body: '<path d="M4 6.5h3a4 4 0 0 1 3.2 1.6l1.8 2.3a4 4 0 0 0 3.2 1.6H20M4 17.5h3a4 4 0 0 0 3.2-1.6l1.8-2.3a4 4 0 0 1 3.2-1.6"/><path d="m16.5 8.5 3.5 3.5-3.5 3.5"/>' },
  },
} satisfies IconSet
