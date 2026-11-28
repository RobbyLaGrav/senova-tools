// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
// Discovers every example and block by file name. Adding a file is all it takes to publish it on the site.
import type { ComponentType } from "react"
import type { Meta } from "@/lib/meta"

type Loader = () => Promise<{ default: ComponentType }>
type RawLoader = () => Promise<string>

const exampleMeta = import.meta.glob<Meta>("../../src/examples/*.tsx", { eager: true, import: "meta" })
const blockMeta = import.meta.glob<Meta>("../../src/blocks/*.tsx", { eager: true, import: "meta" })
const exampleLoaders = import.meta.glob<{ default: ComponentType }>("../../src/examples/*.tsx")
const blockLoaders = import.meta.glob<{ default: ComponentType }>("../../src/blocks/*.tsx")
const exampleRaw = import.meta.glob<string>("../../src/examples/*.tsx", { query: "?raw", import: "default" })
const blockRaw = import.meta.glob<string>("../../src/blocks/*.tsx", { query: "?raw", import: "default" })
const componentRaw = import.meta.glob<string>(["../../src/components/*.tsx", "../../src/hooks/*.ts", "../../src/hooks/*.tsx"], { query: "?raw", import: "default" })

export interface Entry {
  slug: string
  kind: "component" | "block"
  meta: Meta
  load: Loader
  example: RawLoader
  /** Raw source files to show (component source for components, the block file for blocks). */
  sources: { name: string; load: RawLoader }[]
}

const slugOf = (path: string) => path.split("/").pop()!.replace(/\.tsx?$/, "")
const findSource = (slug: string) => {
  for (const [p, load] of Object.entries(componentRaw)) if (slugOf(p) === slug) return { name: p.replace("../../src/", ""), load }
  return null
}

const build = (metas: Record<string, Meta>, loaders: Record<string, Loader>, raws: Record<string, RawLoader>, kind: Entry["kind"]): Entry[] =>
  Object.entries(metas)
    .filter(([, m]) => m && m.title)
    .map(([path, meta]) => {
      const slug = slugOf(path)
      const src = kind === "component" ? findSource(slug) : null
      return {
        slug, kind, meta, load: loaders[path], example: raws[path],
        sources: kind === "block" ? [{ name: `blocks/${slug}.tsx`, load: raws[path] }] : src ? [src] : [],
      }
    })
    .sort((a, b) => a.meta.title.localeCompare(b.meta.title))

export const components = build(exampleMeta, exampleLoaders, exampleRaw, "component")
export const blocks = build(blockMeta, blockLoaders, blockRaw, "block")
export const all = [...components, ...blocks]
export const bySlug = new Map(all.map((e) => [`${e.kind}:${e.slug}`, e]))
export const sourceCount = Object.keys(componentRaw).length

export function groupBy(list: Entry[]) {
  const map = new Map<string, Entry[]>()
  for (const e of list) map.set(e.meta.category, [...(map.get(e.meta.category) ?? []), e])
  return map
}

export const REGISTRY_URL = "https://ui.senovasys.com/r"
export const installCommand = (slug: string) => `npx shadcn@latest add ${REGISTRY_URL}/${slug}.json`
