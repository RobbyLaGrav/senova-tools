// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Metadata every example and block exports. The docs site, the registry and llms.txt are generated from it.

export const COMPONENT_CATEGORIES = [
  "Actions", "Inputs", "Pickers", "Forms", "Overlays", "Navigation", "Data Display", "Feedback",
  "Layout", "Charts", "Media", "Typography", "Motion", "AI", "Collaboration", "Signature", "Mobile", "Utilities", "Hooks",
] as const

export const BLOCK_CATEGORIES = [
  "Marketing", "Application Shells", "Dashboard", "CRM", "Auth", "Settings", "E-commerce", "AI",
  "Communication", "Productivity", "Content", "Mobile apps", "Templates",
] as const

export type ComponentCategory = (typeof COMPONENT_CATEGORIES)[number]
export type BlockCategory = (typeof BLOCK_CATEGORIES)[number]

export interface Meta {
  /** Human title, e.g. "Date Range Picker". */
  title: string
  /** One sentence: what it is. */
  description: string
  category: ComponentCategory | BlockCategory
  /** Search keywords. */
  tags?: string[]
  /** Guidance for coding agents: when to use it, when not to, and the key props. */
  agent?: string
  /** Blocks: preferred preview height in px (default 640). */
  height?: number
  /** Mark as new on the site. */
  isNew?: boolean
}
