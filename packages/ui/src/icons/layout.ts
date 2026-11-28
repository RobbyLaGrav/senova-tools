// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import type { IconSet } from "./types.ts"

export default {
  category: "Layout",
  icons: {
    // Window size
    "maximize-2": { tags: ["expand", "fullscreen", "enlarge", "open"], body: '<path d="M14.5 4H20v5.5M20 4l-6 6"/><path d="M9.5 20H4v-5.5M4 20l6-6"/>' },
    "minimize-2": { tags: ["collapse", "exit fullscreen", "reduce", "shrink"], body: '<path d="M14 4.5V10h5.5M14 10l6-6"/><path d="M10 19.5V14H4.5M10 14l-6 6"/>' },
    "maximize": { tags: ["fullscreen", "expand", "corners", "fit"], body: '<path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"/>' },
    "minimize": { tags: ["exit fullscreen", "collapse", "corners", "reduce"], body: '<path d="M9 4v2.5A2.5 2.5 0 0 1 6.5 9H4M15 4v2.5A2.5 2.5 0 0 0 17.5 9H20M9 20v-2.5A2.5 2.5 0 0 0 6.5 15H4M15 20v-2.5a2.5 2.5 0 0 1 2.5-2.5H20"/>' },
    "expand": { tags: ["enlarge", "fullscreen", "grow", "scale"], body: '<path d="M15 4h5v5M20 4l-5 5"/><path d="M9 4H4v5M4 4l5 5"/><path d="M15 20h5v-5M20 20l-5-5"/><path d="M9 20H4v-5M4 20l5-5"/>' },
    "shrink": { tags: ["reduce", "compress", "collapse", "scale"], body: '<path d="M14.5 5v4.5H19M14.5 9.5 20 4"/><path d="M9.5 5v4.5H5M9.5 9.5 4 4"/><path d="M14.5 19v-4.5H19M14.5 14.5 20 20"/><path d="M9.5 19v-4.5H5M9.5 14.5 4 20"/>' },

    // Page layouts
    "layout-dashboard": { tags: ["dashboard", "overview", "widgets", "panels", "home"], body: '<rect data-duo x="3.5" y="3.5" width="7" height="9" rx="2"/><rect data-duo x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="3.5" width="7" height="9" rx="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="15.5" width="7" height="5" rx="2"/>' },
    "layout-grid": { tags: ["grid", "tiles", "apps", "gallery", "blocks"], body: '<rect data-duo x="3.5" y="3.5" width="7" height="7" rx="2"/><rect data-duo x="13.5" y="13.5" width="7" height="7" rx="2"/><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>' },
    "layout-template": { tags: ["template", "page", "blocks", "wireframe"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="6.5" rx="2.5"/><rect x="3.5" y="3.5" width="17" height="6.5" rx="2.5"/><rect x="3.5" y="13" width="8.5" height="7.5" rx="2.5"/><rect x="15" y="13" width="5.5" height="7.5" rx="2"/>' },
    "layout-list": { tags: ["list", "rows", "items", "feed"], body: '<rect data-duo x="3.5" y="4" width="6.5" height="6.5" rx="2"/><rect data-duo x="3.5" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="3.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="3.5" y="13.5" width="6.5" height="6.5" rx="2"/><path d="M13.5 5.5h7M13.5 9h4.5M13.5 15h7M13.5 18.5h4.5"/>' },
    "layout-panel-left": { tags: ["layout", "split", "sidebar", "master detail"], body: '<rect data-duo x="3.5" y="3.5" width="8" height="17" rx="2.5"/><rect x="3.5" y="3.5" width="8" height="17" rx="2.5"/><rect x="14.5" y="3.5" width="6" height="7" rx="2"/><rect x="14.5" y="13.5" width="6" height="7" rx="2"/>' },
    "grid-2x2": { tags: ["grid", "quadrants", "table", "four"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 3.5v17M3.5 12h17"/>' },
    "grid-3x3": { tags: ["grid", "table", "cells", "nine", "matrix"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>' },

    // Panels
    "panel-left": { tags: ["sidebar", "drawer", "navigation", "aside"], body: '<path data-duo d="M6.5 3.5H10v17H6.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 3.5v17"/>' },
    "panel-right": { tags: ["sidebar", "inspector", "details", "aside"], body: '<path data-duo d="M14 3.5h3.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M14 3.5v17"/>' },
    "panel-top": { tags: ["header", "toolbar", "banner", "top bar"], body: '<path data-duo d="M3.5 10V6.5a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3V10z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 10h17"/>' },
    "panel-bottom": { tags: ["footer", "console", "terminal", "drawer"], body: '<path data-duo d="M3.5 14h17v3.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 14h17"/>' },
    "sidebar": { tags: ["navigation", "menu", "panel", "nav"], body: '<path data-duo d="M6.5 3.5H10v17H6.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 3.5v17"/><path d="M6.2 7.5h1M6.2 10.5h1M6.2 13.5h1"/>' },
    "panel-left-close": { tags: ["collapse sidebar", "hide panel", "close drawer"], body: '<path data-duo d="M6.5 3.5H10v17H6.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 3.5v17"/><path d="M16.5 9 13.5 12l3 3"/>' },
    "panel-left-open": { tags: ["expand sidebar", "show panel", "open drawer"], body: '<path data-duo d="M6.5 3.5H10v17H6.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 3.5v17"/><path d="m14 9 3 3-3 3"/>' },
    "panel-right-close": { tags: ["collapse panel", "hide inspector", "close"], body: '<path data-duo d="M14 3.5h3.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M14 3.5v17"/><path d="m7.5 9 3 3-3 3"/>' },
    "panel-right-open": { tags: ["expand panel", "show inspector", "open"], body: '<path data-duo d="M14 3.5h3.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M14 3.5v17"/><path d="M10 9 7 12l3 3"/>' },

    // Columns, rows, boards
    "columns-2": { tags: ["split", "columns", "side by side", "compare"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 3.5v17"/>' },
    "columns-3": { tags: ["columns", "three", "layout", "board"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.2 3.5v17M14.8 3.5v17"/>' },
    "rows-2": { tags: ["rows", "split", "stack", "horizontal"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 12h17"/>' },
    "rows-3": { tags: ["rows", "three", "stack", "list"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 9.2h17M3.5 14.8h17"/>' },
    "kanban-square": { tags: ["kanban", "board", "tasks", "project", "columns"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 7.5v8M12 7.5V12M16 7.5v6"/>' },
    "table-2": { tags: ["table", "spreadsheet", "data", "grid", "rows"], body: '<rect data-duo x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 9.5h17M3.5 15h17M10 3.5v17"/>' },
    "layers": { tags: ["stack", "levels", "depth", "overlay", "arrange"], body: '<path data-duo d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="M3.5 12 12 16.5 20.5 12"/><path d="M3.5 16 12 20.5 20.5 16"/>' },
    "list": { tags: ["bullets", "items", "unordered", "lines"], body: '<circle data-fill cx="4.8" cy="6" r="1.2"/><circle data-fill cx="4.8" cy="12" r="1.2"/><circle data-fill cx="4.8" cy="18" r="1.2"/><path d="M9 6h11M9 12h11M9 18h11"/>' },

    // Windows and frames
    "app-window": { tags: ["window", "browser", "application", "desktop"], body: '<rect data-duo x="2.5" y="4.5" width="19" height="15" rx="3"/><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="M2.5 9h19"/><path d="M6 6.8h.01M9 6.8h.01"/>' },
    "picture-in-picture": { tags: ["pip", "overlay", "floating", "mini player", "video"], body: '<path d="M20.5 10.5v-3a3 3 0 0 0-3-3h-11a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3H10"/><rect data-duo x="13" y="13.5" width="8.5" height="6" rx="2"/><rect x="13" y="13.5" width="8.5" height="6" rx="2"/>' },
    "square-dashed": { tags: ["selection", "marquee", "placeholder", "dashed", "area"], body: '<path d="M3.5 8V6.5a3 3 0 0 1 3-3H8M16 3.5h1.5a3 3 0 0 1 3 3V8M20.5 16v1.5a3 3 0 0 1-3 3H16M8 20.5H6.5a3 3 0 0 1-3-3V16"/><path d="M10.5 3.5h3M10.5 20.5h3M3.5 10.5v3M20.5 10.5v3"/>' },
    "frame": { tags: ["artboard", "canvas", "crop marks", "board"], body: '<path d="M8 3.5v17M16 3.5v17M3.5 8h17M3.5 16h17"/>' },
  },
} satisfies IconSet
