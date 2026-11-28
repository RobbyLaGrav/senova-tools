// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Actions",
  icons: {
    // Transfer
    "download": { tags: ["save", "export", "get", "fetch"], body: '<path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5 4.5-4.5"/><path d="M4 15v2.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V15"/>' },
    "upload": { tags: ["import", "send", "attach", "publish"], body: '<path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 15v2.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V15"/>' },
    "share": { tags: ["export", "send", "upload", "ios share"], body: '<path d="M12 3.5v11"/><path d="m8 7.5 4-4 4 4"/><path d="M8.5 10H7a2.5 2.5 0 0 0-2.5 2.5v5A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-5A2.5 2.5 0 0 0 17 10h-1.5"/>' },
    "share-2": { tags: ["share", "network", "connect", "social", "nodes"], body: '<circle data-duo cx="17.5" cy="5.5" r="2.5"/><circle data-duo cx="6.5" cy="12" r="2.5"/><circle data-duo cx="17.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m9.1 10.5 5.8-3.5M9.1 13.5l5.8 3.5"/>' },
    "external-link": { tags: ["open", "new tab", "outside", "launch", "visit"], body: '<path d="M10.5 5H7a2.5 2.5 0 0 0-2.5 2.5V17A2.5 2.5 0 0 0 7 19.5h9.5A2.5 2.5 0 0 0 19 17v-3.5"/><path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 11 13"/>' },
    "external-link-square": { tags: ["open", "new tab", "launch", "outbound"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 8h6v6"/><path d="M16 8l-7.5 7.5"/>' },

    // Links and pins
    "link": { tags: ["chain", "url", "hyperlink", "attach", "connect"], body: '<path d="M5.38 10.68 4.49 11.56a5.63 5.63 0 0 0 7.95 7.95l.89-.88"/><path d="m10.68 5.38.88-.89a5.63 5.63 0 0 1 7.95 7.95l-.88.89"/><path d="m9.2 14.8 5.6-5.6"/>' },
    "link-2": { tags: ["chain", "url", "hyperlink", "connect"], body: '<path d="M9 7.5H8a4.5 4.5 0 0 0 0 9h1"/><path d="M15 7.5h1a4.5 4.5 0 0 1 0 9h-1"/><path d="M8.5 12h7"/>' },
    "unlink": { tags: ["break link", "disconnect", "detach", "remove link"], body: '<path d="M9 7.5H8a4.5 4.5 0 0 0 0 9h1"/><path d="M15 7.5h1a4.5 4.5 0 0 1 0 9h-1"/><path d="M12 3.5v2M12 18.5v2"/>' },
    "pin": { tags: ["pushpin", "stick", "keep", "fasten", "favorite"], body: '<path data-duo d="M10 3.5h4v5l3.5 4.5h-11L10 8.5z"/><path d="M9 3.5h6"/><path d="M10 3.5v5L6.5 13h11L14 8.5v-5"/><path d="M12 13v7.5"/>' },
    "pin-off": { tags: ["unpin", "unstick", "remove pin", "detach"], body: '<path data-duo d="M10 3.5h4v5l3.5 4.5h-11L10 8.5z"/><path d="M9 3.5h6"/><path d="M10 3.5v5L6.5 13h11L14 8.5v-5"/><path d="M12 13v7.5"/><path d="m4 4 16 16"/>' },

    // Clipboard
    "copy": { tags: ["duplicate", "clone", "clipboard", "replicate"], body: '<rect data-duo x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/>' },
    "copy-check": { tags: ["copied", "duplicated", "clipboard done", "success"], body: '<rect data-duo x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="m11.8 14.6 1.9 1.9 3.6-3.8"/>' },
    "clipboard-paste": { tags: ["paste", "clipboard", "insert", "put"], body: '<path data-duo d="M7 5h10a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 7 5z"/><path d="M8.5 5H7a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17 5h-1.5"/><rect x="8.5" y="3" width="7" height="4" rx="1.5"/><path d="M12 10.5V17M9 14l3 3 3-3"/>' },

    // File operations
    "save": { tags: ["floppy", "disk", "store", "keep"], body: '<path data-duo d="M6 3.5h9.6a1 1 0 0 1 .7.3l3.9 3.9a1 1 0 0 1 .3.7V18a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5z"/><path d="M6 3.5h9.6a1 1 0 0 1 .7.3l3.9 3.9a1 1 0 0 1 .3.7V18a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5z"/><path d="M8 3.5V7a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V3.5"/><path d="M7.5 20.5V15a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v5.5"/>' },
    "trash": { tags: ["delete", "remove", "bin", "garbage", "discard"], body: '<path data-duo d="M5.5 6.5h13l-1 12.1a2 2 0 0 1-2 1.9h-7a2 2 0 0 1-2-1.9z"/><path d="M3.5 6.5h17"/><path d="M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5"/><path d="m5.5 6.5 1 12.1a2 2 0 0 0 2 1.9h7a2 2 0 0 0 2-1.9l1-12.1"/>' },
    "trash-2": { tags: ["delete", "remove", "bin", "garbage", "discard"], body: '<path data-duo d="M5.5 6.5h13l-1 12.1a2 2 0 0 1-2 1.9h-7a2 2 0 0 1-2-1.9z"/><path d="M3.5 6.5h17"/><path d="M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5"/><path d="m5.5 6.5 1 12.1a2 2 0 0 0 2 1.9h7a2 2 0 0 0 2-1.9l1-12.1"/><path d="M10 10.5v6M14 10.5v6"/>' },
    "archive": { tags: ["box", "store", "storage", "backup", "file away"], body: '<path data-duo d="M4.5 8.5h15v9a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5z"/><rect x="3" y="4" width="18" height="4.5" rx="1.5"/><path d="M4.5 8.5v9A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-9"/><path d="M10 12.5h4"/>' },
    "archive-restore": { tags: ["unarchive", "restore", "recover", "box"], body: '<path data-duo d="M4.5 8.5h15v9a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5z"/><rect x="3" y="4" width="18" height="4.5" rx="1.5"/><path d="M4.5 8.5v9A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-9"/><path d="M12 17v-5M9.5 14.5 12 12l2.5 2.5"/>' },
    "printer": { tags: ["print", "paper", "document", "output"], body: '<path data-duo d="M5.5 8h13a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 14.5v-4A2.5 2.5 0 0 1 5.5 8z"/><path d="M7 8V4.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1V8"/><path d="M7 17H5.5A2.5 2.5 0 0 1 3 14.5v-4A2.5 2.5 0 0 1 5.5 8h13a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5H17"/><path d="M7 14h10v5.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><circle data-fill cx="17.5" cy="11" r="1"/>' },

    // Editing
    "pencil": { tags: ["edit", "write", "draw", "modify", "rename"], body: '<path data-duo d="M15.5 5.5a2.47 2.47 0 0 1 3.5 3.5L9 19l-4.5 1 1-4.5z"/><path d="M15.5 5.5a2.47 2.47 0 0 1 3.5 3.5L9 19l-4.5 1 1-4.5z"/><path d="m13.5 7.5 3.5 3.5"/>' },
    "edit-3": { tags: ["edit", "pen", "write", "sign", "compose"], body: '<path data-duo d="M13.5 4.5a2.12 2.12 0 0 1 3 3L8 16l-4 1 1-4z"/><path d="M13.5 4.5a2.12 2.12 0 0 1 3 3L8 16l-4 1 1-4z"/><path d="M11.5 20h8.5"/>' },
    "square-pen": { tags: ["edit", "compose", "write", "new note"], body: '<path d="M11 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/><path data-duo d="M16.5 4.5a2.12 2.12 0 0 1 3 3L12 15l-3.5.5.5-3.5z"/><path d="M16.5 4.5a2.12 2.12 0 0 1 3 3L12 15l-3.5.5.5-3.5z"/>' },
    "eraser": { tags: ["erase", "clear", "rubber", "remove"], body: '<path data-duo d="M13.6 4.4a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L11 19H7.5l-3-3a2 2 0 0 1 0-2.8z"/><path d="M13.6 4.4a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L11 19H7.5l-3-3a2 2 0 0 1 0-2.8z"/><path d="m9 8.9 6.1 6.1"/><path d="M11 19h8.5"/>' },
    "highlighter": { tags: ["marker", "highlight", "emphasize", "pen"], body: '<path data-duo d="M14.5 4 20 9.5l-7 7L7.5 11z"/><path d="M14.5 4 20 9.5l-7 7L7.5 11z"/><path d="m7.5 11-2 4.5L8.5 18.5 13 16.5"/><path d="M3.5 20.5h4"/>' },
    "scissors": { tags: ["cut", "trim", "clip", "snip"], body: '<circle data-duo cx="6.5" cy="7" r="2.6"/><circle data-duo cx="6.5" cy="17" r="2.6"/><circle cx="6.5" cy="7" r="2.6"/><circle cx="6.5" cy="17" r="2.6"/><path d="m8.7 8.5 11.3 8M8.7 15.5l11.3-8"/>' },
    "crop": { tags: ["trim", "cut", "resize", "frame", "image"], body: '<path d="M7 3.5V15a2 2 0 0 0 2 2h11.5"/><path d="M3.5 7H15a2 2 0 0 1 2 2v11.5"/>' },
    "lasso": { tags: ["select", "freeform", "selection", "loop"], body: '<path d="M7.2 14.2C5.3 13.3 4.5 12 4.5 10.5c0-3 3.6-5.5 8-5.5s8 2.5 8 5.5-3.6 5.5-8 5.5c-1 0-2-.1-2.9-.4"/><path d="M9.6 15.6c-1.6-.2-2.6.6-2.4 1.8.2 1.1 1.3 1.3 1.6.4.4-1.2-1.2-1.6-2.3-.8-1 .7-1.4 1.9-1.5 3.2"/>' },

    // History
    "undo": { tags: ["back", "revert", "step back", "cancel"], body: '<path d="M9 15 4 10l5-5"/><path d="M4 10h10.5a5.5 5.5 0 0 1 5.5 5.5V19"/>' },
    "undo-2": { tags: ["back", "revert", "return", "previous"], body: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H15a4.5 4.5 0 0 1 0 9h-3.5"/>' },
    "redo": { tags: ["forward", "repeat", "step forward", "again"], body: '<path d="m15 15 5-5-5-5"/><path d="M20 10H9.5A5.5 5.5 0 0 0 4 15.5V19"/>' },
    "redo-2": { tags: ["forward", "repeat", "again", "next"], body: '<path d="m15 14 4.5-4.5L15 5"/><path d="M19.5 9.5H9a4.5 4.5 0 0 0 0 9h3.5"/>' },
  },
} satisfies IconSet
