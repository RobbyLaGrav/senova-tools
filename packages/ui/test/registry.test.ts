// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Contract tests over every component, hook, example and block (BUILDING.md). Source text only: fast, no DOM.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync, existsSync } from "node:fs"
import { join } from "node:path"
import { parseMeta, parseImports, parseExports, stripHeader, firstDoc } from "../scripts/registry-lib.ts"

const root = new URL("..", import.meta.url).pathname
const dir = (d: string) => join(root, "src", d)
const files = (d: string, re = /\.tsx?$/) => (existsSync(dir(d)) ? readdirSync(dir(d)).filter((f) => re.test(f)) : [])
const read = (d: string, f: string) => readFileSync(join(dir(d), f), "utf8")
const slug = (f: string) => f.replace(/\.tsx?$/, "")

const metaSrc = readFileSync(join(dir("lib"), "meta.ts"), "utf8")
const listOf = (name: string) => [...metaSrc.match(new RegExp(`${name} = \\[([^\\]]+)\\]`))![1]!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!)
const COMPONENT_CATEGORIES = new Set(listOf("COMPONENT_CATEGORIES"))
const BLOCK_CATEGORIES = new Set(listOf("BLOCK_CATEGORIES"))
const ALLOWED = new Set(["react", "react-dom", "react-aria-components", "react-aria", "react-stately", "@internationalized/date", "class-variance-authority", "clsx", "tailwind-merge"])
const components = new Set(files("components").map(slug))
const hooks = new Set(files("hooks").map(slug))
const blocks = new Set(files("blocks").map(slug))

test("registry-lib parses meta, imports and exports", () => {
  const code = `// SPDX-License-Identifier: MIT\n// Copyright (c) 2026 X\n\nimport { a } from "react-aria-components"\nimport type { Meta } from "@/lib/meta"\nexport const meta = { title: "A {b}", description: "d's", category: "Inputs", tags: ["x"] } satisfies Meta\nexport function Foo() {}\nexport { Bar as Baz, type Q }\n/** The thing. */`
  assert.deepEqual(parseMeta(code), { title: "A {b}", description: "d's", category: "Inputs", tags: ["x"] })
  assert.deepEqual(parseImports(code).sort(), ["@/lib/meta", "react-aria-components"])
  assert.deepEqual(parseExports(code).sort(), ["Baz", "Foo"])
  assert.ok(stripHeader(code).startsWith("import"))
  assert.equal(firstDoc(code), "The thing.")
  assert.equal(parseMeta("export const x = 1"), null)
})

for (const [d, list] of [["components", files("components")], ["hooks", files("hooks")], ["examples", files("examples")], ["blocks", files("blocks")]] as const) {
  test(`${d}: header, imports and packages follow BUILDING.md`, () => {
    const problems: string[] = []
    for (const f of list) {
      const code = read(d, f)
      if (!code.startsWith("// SPDX-License-Identifier: MIT")) problems.push(`${f}: missing SPDX header`)
      for (const spec of parseImports(code)) {
        if (spec.startsWith(".")) problems.push(`${f}: relative import "${spec}"`)
        else if (spec.startsWith("@/")) {
          const ok = spec === "@/lib/utils" || (spec === "@/lib/meta" && (d === "examples" || d === "blocks")) ||
            (spec.startsWith("@/components/ui/") && components.has(spec.slice(16))) ||
            (spec.startsWith("@/hooks/") && hooks.has(spec.slice(8))) ||
            (d === "blocks" && spec.startsWith("@/components/blocks/") && blocks.has(spec.slice(20)))
          if (!ok) problems.push(`${f}: unresolved or forbidden import "${spec}"`)
        } else {
          const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!
          if (!ALLOWED.has(pkg)) problems.push(`${f}: package "${pkg}" is not allowed`)
        }
      }
      const topLevel = code.split("\n").filter((l) => /^\S/.test(l) && !/^(\/|\*)/.test(l) && !/=>|function/.test(l))
      if (topLevel.some((l) => /\b(window|document|localStorage)\./.test(l))) problems.push(`${f}: top-level window/document access`)
    }
    assert.deepEqual(problems, [])
  })
}

test("every example has valid meta and a default export, and matches a component or hook", () => {
  const problems: string[] = []
  for (const f of files("examples")) {
    const code = read("examples", f), m = parseMeta(code), s = slug(f)
    if (!m) problems.push(`${f}: no parsable meta`)
    else {
      if (!COMPONENT_CATEGORIES.has(m.category)) problems.push(`${f}: category "${m.category}" not in COMPONENT_CATEGORIES`)
      if (!m.agent) problems.push(`${f}: missing agent guidance`)
      if (/lorem ipsum/i.test(code)) problems.push(`${f}: lorem ipsum`)
    }
    if (!/export default function/.test(code)) problems.push(`${f}: no default export`)
    if (!components.has(s) && !hooks.has(s)) problems.push(`${f}: no src/components/${s}.tsx or src/hooks/${s}.ts`)
  }
  assert.deepEqual(problems, [])
})

test("every block has valid meta and a default export", () => {
  const problems: string[] = []
  for (const f of files("blocks")) {
    const code = read("blocks", f), m = parseMeta(code)
    if (!m) problems.push(`${f}: no parsable meta`)
    else if (!BLOCK_CATEGORIES.has(m.category)) problems.push(`${f}: category "${m.category}" not in BLOCK_CATEGORIES`)
    if (!/export default function/.test(code)) problems.push(`${f}: no default export`)
    if (/(src=\{?["'`]|url\(["']?)https?:\/\/[^"'`)\s]+\.(png|jpe?g|webp|gif|mp4)/i.test(code)) problems.push(`${f}: external media URL`)
  }
  assert.deepEqual(problems, [])
})

test("components export something and interactive ones are marked use client", () => {
  const problems: string[] = []
  for (const f of files("components")) {
    const code = read("components", f)
    if (!parseExports(code).length) problems.push(`${f}: exports nothing`)
    const interactive = /\buse(State|Effect|Ref|Context|Reducer|LayoutEffect|Callback|Memo|Id|SyncExternalStore)\b|\bon(Press|Click|Change)\b/.test(code)
    if (interactive && !/^\s*["']use client["']/m.test(stripHeader(code))) problems.push(`${f}: interactive but no "use client"`)
  }
  assert.deepEqual(problems, [])
})

test("site/src/generated/meta.json is up to date (run: npm run registry)", () => {
  const gen = JSON.parse(readFileSync(join(root, "site", "src", "generated", "meta.json"), "utf8")) as { examples: Record<string, unknown>; blocks: Record<string, unknown> }
  assert.deepEqual(Object.keys(gen.blocks).sort(), files("blocks").map(slug).sort())
  assert.deepEqual(Object.keys(gen.examples).sort(), files("examples").map(slug).filter((s) => components.has(s) || hooks.has(s)).sort())
})

test("site taxonomy lists every example exactly once, and nothing that doesn't exist", async () => {
  const { COMPONENT_SECTIONS } = await import("../site/src/taxonomy.ts")
  const listed = COMPONENT_SECTIONS.flatMap((s: { groups: { items: string[] }[] }) => s.groups.flatMap((g) => g.items))
  const dupes = listed.filter((s: string, i: number) => listed.indexOf(s) !== i)
  const examples = files("examples").map(slug)
  assert.deepEqual(dupes, [], "listed twice")
  assert.deepEqual(examples.filter((s) => !listed.includes(s)), [], "examples missing from site/src/taxonomy.ts")
  assert.deepEqual(listed.filter((s: string) => !examples.includes(s)), [], "taxonomy entries with no example")
})
