// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Builds everything agents and the shadcn CLI read, from the source files alone (nothing is executed):
//   public/r/<name>.json   shadcn-compatible registry items (npx shadcn add <url>)
//   public/r/index.json    the registry index
//   public/catalog.json    compact machine catalog (names, exports, guidance) used by the MCP server
//   public/llms.txt        llms.txt index;  public/llms-full.txt  every item with guidance and example code
//   src/index.ts           the package barrel
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { join, basename } from "node:path"
import { parseMeta, parseImports, parseExports, parseExportDocs, parseTypeExports, stripHeader, firstDoc, type ParsedMeta } from "./registry-lib.ts"

const root = new URL("..", import.meta.url).pathname
const SITE = process.env.SITE_URL ?? "https://robbylagrav.github.io/senova-tools"
const R = `${SITE}/r`
const src = (...p: string[]) => join(root, "src", ...p)
const ls = (dir: string, re: RegExp) => (existsSync(src(dir)) ? readdirSync(src(dir)).filter((f) => re.test(f)).sort() : [])

type Kind = "ui" | "block" | "hook" | "lib"
interface Item {
  name: string
  kind: Kind
  file: string
  code: string
  meta: ParsedMeta
  example?: string
  exports: string[]
}

const items: Item[] = []
const exampleFor = (slug: string) => (existsSync(src("examples", `${slug}.tsx`)) ? readFileSync(src("examples", `${slug}.tsx`), "utf8") : undefined)

for (const f of ls("components", /\.tsx?$/)) {
  const name = basename(f).replace(/\.tsx?$/, "")
  const code = readFileSync(src("components", f), "utf8")
  const example = exampleFor(name)
  const meta = (example && parseMeta(example)) || { title: titleCase(name), description: firstDoc(code) ?? `${titleCase(name)} component.`, category: "Utilities" }
  items.push({ name, kind: "ui", file: `components/${f}`, code, meta, example, exports: parseExports(code) })
}
for (const f of ls("hooks", /\.tsx?$/)) {
  const name = basename(f).replace(/\.tsx?$/, "")
  const code = readFileSync(src("hooks", f), "utf8")
  const example = exampleFor(name)
  const meta = (example && parseMeta(example)) || { title: name, description: firstDoc(code) ?? `${name} hook.`, category: "Hooks" }
  items.push({ name, kind: "hook", file: `hooks/${f}`, code, meta, example, exports: parseExports(code) })
}
for (const f of ls("blocks", /\.tsx$/)) {
  const name = basename(f).replace(/\.tsx$/, "")
  const code = readFileSync(src("blocks", f), "utf8")
  const meta = parseMeta(code)
  if (!meta) { console.warn(`skip blocks/${f}: no parsable meta`); continue }
  items.push({ name, kind: "block", file: `blocks/${f}`, code, meta, exports: parseExports(code) })
}
const utilsCode = readFileSync(src("lib", "utils.ts"), "utf8")

function titleCase(s: string) { return s.replace(/(^|-)(\w)/g, (_, d, c) => (d ? " " : "") + c.toUpperCase()) }

const SKIP_NPM = new Set(["react", "react-dom"])
function deps(code: string) {
  const npm = new Set<string>(), reg = new Set<string>()
  for (const spec of parseImports(code)) {
    if (spec === "@/lib/utils") reg.add(`${R}/utils.json`)
    else if (spec === "@/lib/meta") continue
    else if (spec.startsWith("@/components/ui/")) reg.add(`${R}/${spec.slice(16)}.json`)
    else if (spec.startsWith("@/components/blocks/")) reg.add(`${R}/${spec.slice(20)}.json`)
    else if (spec.startsWith("@/hooks/")) reg.add(`${R}/${spec.slice(8)}.json`)
    else if (!spec.startsWith(".") && !spec.startsWith("@/")) {
      const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!
      if (!SKIP_NPM.has(pkg)) npm.add(pkg)
    }
  }
  return { dependencies: [...npm].sort(), registryDependencies: [...reg].sort() }
}

// Blocks import `type { Meta } from "@/lib/meta"`. Inline the type so installed blocks need no extra file.
const shipCode = (code: string) =>
  code.replace(/import type \{ Meta \} from "@\/lib\/meta"\n/, "").replace(/\} satisfies Meta/g, "}")

const outR = join(root, "public", "r")
mkdirSync(outR, { recursive: true })
const typeOf = { ui: "registry:ui", block: "registry:block", hook: "registry:hook", lib: "registry:lib" } as const
const fileType = { ui: "registry:ui", block: "registry:component", hook: "registry:hook", lib: "registry:lib" } as const
const targetPath = (it: Item) =>
  it.kind === "ui" ? `components/ui/${basename(it.file)}` : it.kind === "block" ? `components/blocks/${basename(it.file)}` : `hooks/${basename(it.file)}`

const index: object[] = []
for (const it of items) {
  const d = deps(it.code)
  const json = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: it.name,
    type: typeOf[it.kind],
    title: it.meta.title,
    description: it.meta.description,
    ...d,
    registryDependencies: [...new Set([`${R}/theme.json`, ...d.registryDependencies])],
    files: [{ path: targetPath(it), type: fileType[it.kind], content: shipCode(it.code) }],
    categories: [it.meta.category],
    meta: { tags: it.meta.tags ?? [], agent: it.meta.agent ?? "", exports: it.exports, example: it.example ? stripHeader(shipCode(it.example)) : undefined, docs: `${SITE}/${it.kind === "block" ? "blocks" : "components"}/${it.name}` },
  }
  writeFileSync(join(outR, `${it.name}.json`), JSON.stringify(json, null, 2))
  index.push({ name: it.name, type: typeOf[it.kind], title: it.meta.title, description: it.meta.description, categories: [it.meta.category], files: [{ path: targetPath(it), type: fileType[it.kind] }] })
}

// utils + theme items
writeFileSync(join(outR, "utils.json"), JSON.stringify({
  $schema: "https://ui.shadcn.com/schema/registry-item.json", name: "utils", type: "registry:lib", title: "Utils",
  description: "cn() class merging plus number formatting helpers.", dependencies: ["clsx", "tailwind-merge"],
  files: [{ path: "lib/utils.ts", type: "registry:lib", content: utilsCode }],
}, null, 2))
const themeCss = readFileSync(src("styles", "theme.css"), "utf8")
writeFileSync(join(outR, "theme.json"), JSON.stringify({
  $schema: "https://ui.shadcn.com/schema/registry-item.json", name: "theme", type: "registry:style", title: "Senova theme",
  description: "Senova UI design tokens: colours (light + dark), radius, shadows, fonts and motion keyframes.",
  dependencies: ["react-aria-components", "class-variance-authority", "clsx", "tailwind-merge"],
  registryDependencies: [`${R}/utils.json`],
  files: [{ path: "styles/senova.css", type: "registry:file", target: "styles/senova.css", content: themeCss }],
  docs: `Add @import "./styles/senova.css"; after @import "tailwindcss"; in your global CSS.`,
}, null, 2))
writeFileSync(join(outR, "index.json"), JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "senova", homepage: SITE, items: index }, null, 2))

// catalog.json: compact, for agents and the MCP server
const catalog = items.map((it) => ({
  name: it.name, kind: it.kind, title: it.meta.title, description: it.meta.description, category: it.meta.category,
  tags: it.meta.tags ?? [], agent: it.meta.agent ?? "", exports: it.exports,
  import: it.kind === "block" ? `@/components/blocks/${it.name}` : it.kind === "hook" ? `@/hooks/${it.name}` : `@/components/ui/${it.name}`,
  install: `npx shadcn@latest add ${R}/${it.name}.json`, url: `${R}/${it.name}.json`,
  ...deps(it.code),
}))
writeFileSync(join(root, "public", "catalog.json"), JSON.stringify({ name: "Senova UI", site: SITE, registry: R, generated: new Date().toISOString().slice(0, 10), items: catalog }))

// llms.txt + llms-full.txt
const ui = items.filter((i) => i.kind !== "block"), blocks = items.filter((i) => i.kind === "block")
const group = (list: Item[]) => {
  const m = new Map<string, Item[]>()
  for (const i of list) m.set(i.meta.category, [...(m.get(i.meta.category) ?? []), i])
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b))
}
const intro = `# Senova UI

> ${items.length} accessible React components, hooks and blocks (sections, screens and full apps). React 19, TypeScript, react-aria-components for behaviour and accessibility, Tailwind CSS v4 with shadcn-compatible tokens. Every item installs with \`npx shadcn@latest add ${R}/<name>.json\` and is plain source you own.

Setup (once): \`npx shadcn@latest add ${R}/theme.json\`, then import \`styles/senova.css\` after \`@import "tailwindcss";\`. Imports use \`@/components/ui/<name>\`, \`@/components/blocks/<name>\`, \`@/hooks/<name>\`, \`@/lib/utils\`.

Rules for agents: interactive React Aria components take \`onPress\` (not onClick) and are styled through data attributes (data-[hovered], data-[selected], ...). Use semantic tokens (bg-primary, text-muted-foreground, border, bg-card) not raw colours. Start pages from a block or template, then adjust. Each item below has an "agent" note on when to use it.

## Docs

- [Introduction](${SITE}/docs): what Senova UI is
- [Installation](${SITE}/docs/installation): Vite, Next.js, existing shadcn projects
- [Theming](${SITE}/docs/theming): tokens, themes, dark mode
- [Building with agents](${SITE}/agents): MCP server, catalog.json, recipes
- [Full reference](${SITE}/llms-full.txt): every item with guidance and example code
- [Catalog JSON](${SITE}/catalog.json): machine-readable index
`
const line = (i: Item) => `- [${i.meta.title}](${R}/${i.name}.json): ${i.meta.description}${i.meta.agent ? ` Agent: ${i.meta.agent}` : ""}`
const llms = intro + "\n## Components\n\n" + group(ui).map(([c, l]) => `### ${c}\n\n${l.map(line).join("\n")}`).join("\n\n") +
  "\n\n## Blocks\n\n" + group(blocks).map(([c, l]) => `### ${c}\n\n${l.map(line).join("\n")}`).join("\n\n") + "\n"
writeFileSync(join(root, "public", "llms.txt"), llms)
const full = intro + "\n" + items.map((i) => {
  const imp = i.kind === "block" ? `@/components/blocks/${i.name}` : i.kind === "hook" ? `@/hooks/${i.name}` : `@/components/ui/${i.name}`
  return `\n---\n\n## ${i.meta.title} (\`${i.name}\`, ${i.meta.category})\n\n${i.meta.description}\n\n${i.meta.agent ? `**When to use:** ${i.meta.agent}\n\n` : ""}Install: \`npx shadcn@latest add ${R}/${i.name}.json\`\nImport: \`import { ${i.exports.filter((e) => /^[A-Zu]/.test(e)).slice(0, 8).join(", ")} } from "${imp}"\`\n\n\`\`\`tsx\n${stripHeader(shipCode(i.kind === "block" ? i.code : i.example ?? i.code)).trim()}\n\`\`\`\n`
}).join("")
writeFileSync(join(root, "public", "llms-full.txt"), full)

// site metadata (lets the docs site code-split: components load only when shown)
const siteMeta = {
  examples: Object.fromEntries(items.filter((i) => i.kind !== "block" && i.example).map((i) => {
    const d = deps(i.code)
    return [i.name, { ...i.meta, file: i.file, exports: parseExportDocs(i.code), npm: d.dependencies, uses: d.registryDependencies.map((u) => u.split("/").pop()!.replace(/\.json$/, "")).filter((n) => n !== "utils" && n !== "theme"), aria: d.dependencies.some((n) => n.startsWith("react-aria") || n === "react-stately") }]
  })), blocks: Object.fromEntries(blocks.map((i) => [i.name, i.meta])) }
mkdirSync(join(root, "site", "src", "generated"), { recursive: true })
writeFileSync(join(root, "site", "src", "generated", "meta.json"), JSON.stringify(siteMeta))

// src/index.ts barrel (components + hooks). Name clashes keep the first export.
const seen = new Set<string>()
const barrel = ["// SPDX-License-Identifier: MIT", "// Copyright (c) 2026 Senova Systems LLC and contributors", "//", "// Generated by scripts/build-registry.ts. Do not edit.", 'export { cn, formatCompact, formatCurrency } from "./lib/utils.ts"']
for (const it of items.filter((i) => i.kind === "ui" || i.kind === "hook")) {
  const names = it.exports.filter((e) => !seen.has(e))
  names.forEach((n) => seen.add(n))
  const types = parseTypeExports(it.code).filter((e) => !seen.has(e))
  types.forEach((n) => seen.add(n))
  if (names.length) barrel.push(`export { ${names.join(", ")} } from "./${it.file}"`)
  if (types.length) barrel.push(`export type { ${types.join(", ")} } from "./${it.file}"`)
}
writeFileSync(src("index.ts"), barrel.join("\n") + "\n")

console.log(`registry: ${items.filter((i) => i.kind === "ui").length} components, ${items.filter((i) => i.kind === "hook").length} hooks, ${blocks.length} blocks -> public/r, catalog.json, llms.txt (${(llms.length / 1024).toFixed(0)} KB), llms-full.txt (${(full.length / 1024).toFixed(0)} KB)`)
