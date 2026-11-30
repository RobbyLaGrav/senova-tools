// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// How the docs site organises the library: sections (the component categories, in reading order) split into small
// named groups of related items. The sidebar, the index pages, breadcrumbs, prev/next and "Related" all read this,
// so one edit here reorganises the whole site. test/registry.test.ts checks that every example appears exactly once.
// Plain data, no JSX: the node test imports it directly.

export interface Group { name: string; items: string[] }
export interface Section { name: string; blurb: string; groups: Group[] }

export const COMPONENT_SECTIONS: Section[] = [
  {
    name: "Actions",
    blurb: "Buttons and toggles that do something when pressed.",
    groups: [
      { name: "Buttons", items: ["button", "button-group", "split-button", "fab", "copy-button", "hold-button", "like-button"] },
      { name: "Toggles", items: ["toggle-button", "toggle-group", "theme-toggle"] },
    ],
  },
  {
    name: "Inputs",
    blurb: "Fields for typing, choosing and adjusting values.",
    groups: [
      { name: "Text", items: ["text-field", "textarea-autosize", "input-group", "search-field", "password-field", "otp-field", "tag-field", "mention-textarea", "inline-edit", "slug-field"] },
      { name: "Numbers and ranges", items: ["number-field", "currency-field", "phone-field", "slider", "range-slider", "knob", "rating"] },
      { name: "Choices", items: ["checkbox", "checkbox-group", "checkbox-cards", "radio-group", "radio-cards", "switch", "segmented-control"] },
      { name: "Files and drawing", items: ["file-upload", "avatar-upload", "signature-pad"] },
      { name: "Filters and scheduling", items: ["range-histogram", "recurrence-picker", "duration-field", "time-range-field"] },
      { name: "Keyboard and labels", items: ["shortcut-recorder", "label-manager", "pin-pad"] },
      { name: "Editors", items: ["markdown-editor", "code-editor"] },
    ],
  },
  {
    name: "Pickers",
    blurb: "Choose from a list, a calendar or a colour space.",
    groups: [
      { name: "Lists", items: ["select", "combobox", "multi-select", "autocomplete", "list-box", "country-select", "timezone-select", "emoji-picker", "icon-picker", "tree-select"] },
      { name: "Date and time", items: ["date-picker", "date-range-picker", "datetime-picker", "date-field", "time-field", "calendar", "range-calendar", "month-picker"] },
      { name: "Colour", items: ["color-picker", "color-field", "color-area", "color-slider", "color-wheel", "color-swatch", "color-swatch-picker"] },
    ],
  },
  {
    name: "Forms",
    blurb: "Structure, sections and validation for whole forms.",
    groups: [
      { name: "Form structure", items: ["form", "fieldset", "form-error-summary", "field-array", "address-field", "autosave-indicator", "multi-step-form"] },
      { name: "Builders", items: ["invoice-line-items", "query-builder", "sort-builder"] },
    ],
  },
  {
    name: "Overlays",
    blurb: "Layers above the page: dialogs, menus, popovers and notifications.",
    groups: [
      { name: "Dialogs and panels", items: ["dialog", "alert-dialog", "wizard-dialog", "sheet", "drawer", "action-sheet", "lightbox", "peek-panel"] },
      { name: "Menus", items: ["menu", "context-menu", "menubar", "command"] },
      { name: "Popovers", items: ["popover", "hover-card", "tooltip", "confirm-popover"] },
      { name: "Notifications and guides", items: ["toast", "notification-center", "tour", "keyboard-shortcuts-dialog"] },
      { name: "Notices", items: ["cookie-consent", "changelog-popover"] },
    ],
  },
  {
    name: "Navigation",
    blurb: "Move around an app or a page.",
    groups: [
      { name: "App navigation", items: ["sidebar", "navbar", "mega-menu", "nav-rail", "bottom-nav", "dock", "workspace-switcher"] },
      { name: "In-page navigation", items: ["tabs", "breadcrumbs", "pagination", "stepper", "tree", "table-of-contents", "link", "deal-stage-stepper", "tabs-overflow", "anchor-nav"] },
      { name: "Action bars", items: ["command-bar", "filter-bar"] },
      { name: "Helpers", items: ["back-to-top", "skip-link"] },
    ],
  },
  {
    name: "Layout",
    blurb: "Page structure, grids and containers.",
    groups: [
      { name: "Page structure", items: ["app-shell", "page-header", "section-header", "container", "card", "split-view", "resizable", "sticky-action-bar"] },
      { name: "Grids and stacks", items: ["stack", "auto-grid", "bento-grid", "masonry", "aspect-ratio"] },
      { name: "Show and hide", items: ["accordion", "collapsible"] },
      { name: "Details", items: ["separator", "scroll-area", "toolbar"] },
    ],
  },
  {
    name: "Data Display",
    blurb: "Show records, schedules, people and code.",
    groups: [
      { name: "Tables and lists", items: ["table", "data-grid", "list", "grid-list", "virtual-list", "sortable-list", "description-list", "tag-group", "spreadsheet"] },
      { name: "Boards and schedules", items: ["kanban", "calendar-view", "week-view", "gantt", "timeline", "activity-feed", "org-chart"] },
      { name: "People and numbers", items: ["avatar", "user-card", "record-header", "badge", "stat", "countdown", "kpi-card", "property-grid", "leaderboard"] },
      { name: "Code and files", items: ["code-block", "json-viewer", "diff-viewer", "file-item"] },
    ],
  },
  {
    name: "Feedback",
    blurb: "Status, progress and loading states.",
    groups: [
      { name: "Messages", items: ["alert", "banner", "callout", "offline-banner", "inline-confirm", "result", "empty-state", "status-dot"] },
      { name: "Progress", items: ["progress", "progress-circle", "meter", "usage-meter", "upload-queue", "checklist"] },
      { name: "Loading", items: ["spinner", "skeleton", "loading-overlay"] },
      { name: "Surveys", items: ["nps-survey", "feedback-widget"] },
    ],
  },
  {
    name: "Charts",
    blurb: "Hand-built SVG charts with tooltips, legends and keyboard access.",
    groups: [
      { name: "Trends", items: ["line-chart", "area-chart", "sparkline"] },
      { name: "Comparisons", items: ["bar-chart", "combo-chart", "bar-list", "funnel-chart", "radar-chart", "scatter-chart"] },
      { name: "Parts of a whole", items: ["donut-chart", "pie-chart", "gauge", "bullet-chart", "activity-rings"] },
      { name: "Activity", items: ["heatmap", "cohort-table", "tracker"] },
      { name: "Building blocks", items: ["chart-card", "chart"] },
      { name: "Flows and hierarchy", items: ["sankey-chart", "treemap-chart"] },
    ],
  },
  {
    name: "Media",
    blurb: "Images, players, device frames, icons and illustrations.",
    groups: [
      { name: "Images", items: ["image", "gallery", "carousel", "image-compare", "image-cropper"] },
      { name: "Players", items: ["video-player", "audio-player"] },
      { name: "Frames", items: ["browser-frame", "device-frame"] },
      { name: "Icons and illustrations", items: ["icons", "spot"] },
      { name: "Codes", items: ["qr-code"] },
      { name: "Files", items: ["file-preview"] },
    ],
  },
  {
    name: "Typography",
    blurb: "Text styles and formatted values.",
    groups: [
      { name: "Text", items: ["typography", "prose", "markdown", "blockquote", "pull-quote", "footnotes", "highlight", "gradient-text", "truncate"] },
      { name: "Values", items: ["number", "relative-time", "kbd"] },
    ],
  },
  {
    name: "Motion",
    blurb: "Tasteful animation that steps aside for reduced motion.",
    groups: [
      { name: "Text effects", items: ["text-rotate", "typewriter", "word-reveal", "shimmer-text", "number-ticker"] },
      { name: "Surfaces", items: ["spotlight-card", "tilt-card", "border-beam", "magnetic"] },
      { name: "Backgrounds", items: ["aurora", "pattern-background", "meteors", "orbit"] },
      { name: "Sequences", items: ["marquee", "animated-list", "reveal", "confetti"] },
    ],
  },
  {
    name: "AI",
    blurb: "Interface parts for AI products: composers, streaming messages, tools and agents.",
    groups: [
      { name: "Composer", items: ["prompt-input", "suggestion-chips", "model-picker", "context-meter"] },
      { name: "Messages", items: ["chat-thread", "ai-message", "streaming-text", "citation", "ai-summary-card", "source-list"] },
      { name: "Agent", items: ["tool-call-card", "reasoning-trace", "agent-plan", "approval-card", "voice-orb", "suggestion-card", "change-preview", "provenance-tag", "confidence-meter"] },
    ],
  },
  {
    name: "Collaboration",
    blurb: "Multiplayer presence, discussion and scheduling.",
    groups: [
      { name: "Presence", items: ["presence-avatars", "live-cursors"] },
      { name: "Discussion", items: ["comment-thread", "reactions-bar", "comment-pin"] },
      { name: "Sharing", items: ["share-dialog"] },
      { name: "History", items: ["version-history"] },
      { name: "Scheduling", items: ["availability-grid", "slot-picker"] },
    ],
  },
  {
    name: "Signature",
    blurb: "The Senova brand's own effects: backdrops, hand-drawn marks and motion.",
    groups: [
      { name: "Backdrops", items: ["ribbon-backdrop", "binary-field", "grain", "cursor-glow"] },
      { name: "Hand-drawn", items: ["annotation", "scribble", "sticky-note"] },
      { name: "Brand motion", items: ["reactive-wordmark", "word-rise", "magnetic-button", "floating-window", "gradient-border-card"] },
    ],
  },
  {
    name: "Mobile",
    blurb: "Phone app patterns: screens, sheets, alerts and status, notifications, prompts, widgets, gestures, controls and in-car drive mode.",
    groups: [
      { name: "Screens and navigation", items: ["app-bar", "grouped-list", "mobile-search", "app-onboarding"] },
      { name: "Sheets", items: ["bottom-sheet", "share-sheet"] },
      { name: "Feedback", items: ["system-alert", "hud", "notification-banner", "haptics"] },
      { name: "Permissions and prompts", items: ["permission-prompt", "rating-prompt"] },
      { name: "Home and widgets", items: ["home-widget", "live-status"] },
      { name: "Gestures", items: ["swipe-row", "context-preview", "pull-to-refresh"] },
      { name: "Controls", items: ["wheel-picker", "app-stepper"] },
      { name: "Drive mode", items: ["car-display", "drive-list", "turn-card", "voice-prompt"] },
    ],
  },
  {
    name: "Utilities",
    blurb: "Plumbing for themes, portals and accessibility.",
    groups: [{ name: "Utilities", items: ["theme-provider", "portal", "client-only", "visually-hidden"] }],
  },
  {
    name: "Hooks",
    blurb: "Small React hooks the components use, ready for yours.",
    groups: [
      { name: "State", items: ["use-controllable-state", "use-disclosure", "use-local-storage", "use-debounce"] },
      { name: "Browser", items: ["use-media-query", "use-in-view", "use-scroll-progress", "use-mouse-position", "use-hotkeys", "use-copy-to-clipboard"] },
      { name: "Timers", items: ["use-interval", "use-countdown"] },
    ],
  },
]

/** Block sections: the block categories in reading order, with a one-line blurb. */
export const BLOCK_SECTIONS: { name: string; blurb: string }[] = [
  { name: "Marketing", blurb: "Landing-page sections: heroes, features, pricing, social proof and more." },
  { name: "Application Shells", blurb: "The frame of an app: sidebars, headers and split panes." },
  { name: "Dashboard", blurb: "Overview screens built from stats, charts and tables." },
  { name: "CRM", blurb: "Contacts, pipelines, deals, scheduling and invoicing." },
  { name: "E-commerce", blurb: "Storefronts, product pages, carts, checkout and admin." },
  { name: "Auth", blurb: "Sign in, sign up, verification and onboarding." },
  { name: "Settings", blurb: "Account, team, billing and preferences screens." },
  { name: "AI", blurb: "Chat, agents, prompts and model tooling." },
  { name: "Communication", blurb: "Mail, chat, calls, comments and notifications." },
  { name: "Productivity", blurb: "Boards, calendars, notes, files and planning." },
  { name: "Content", blurb: "About, blog, docs, help centre and status pages." },
  { name: "Mobile apps", blurb: "Complete phone apps with tab bars, pushed screens and sheets, shown in a device frame." },
]

/** Sub-groups for blocks, read from the slug's first word (hero-…, pricing-…). Categories without a match stay whole. */
const BLOCK_KINDS: Record<string, string> = {
  hero: "Heroes", features: "Features", logos: "Logo clouds", stats: "Stats", pricing: "Pricing", testimonials: "Testimonials",
  cta: "Calls to action", faq: "FAQ", navbar: "Navbars", footer: "Footers",
}
const BLOCK_KIND_ORDER = Object.values(BLOCK_KINDS)

export function blockGroup(slug: string, category: string): string {
  if (category !== "Marketing") return category
  return BLOCK_KINDS[slug.split("-")[0]!] ?? "More"
}

export function blockGroupOrder(group: string): number {
  const i = BLOCK_KIND_ORDER.indexOf(group)
  return i < 0 ? BLOCK_KIND_ORDER.length : i
}

/** Where a component sits: its section, group and position in reading order. */
export interface Place { section: Section; group: Group; order: number }
const places = new Map<string, Place>()
let n = 0
for (const section of COMPONENT_SECTIONS) for (const group of section.groups) for (const slug of group.items) places.set(slug, { section, group, order: n++ })
export const placeOf = (slug: string): Place | undefined => places.get(slug)
export const ORDERED_COMPONENT_SLUGS = [...places.keys()]
