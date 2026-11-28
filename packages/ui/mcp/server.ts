// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Senova UI MCP server: lets coding agents (Claude Code, Cursor, Klyroe, ...) search the library, read component
// source, examples and usage guidance, and get install commands. Speaks MCP over stdio (JSON-RPC 2.0, one message
// per line). No dependencies.
//
//   claude mcp add senova-ui -- node /path/to/packages/ui/mcp/server.ts
//   SENOVA_REGISTRY=https://robbylagrav.github.io/senova-tools node mcp/server.ts     (read from the hosted registry instead of disk)
import { readFileSync, existsSync } from "node:fs"
import { createInterface } from "node:readline"
import { join } from "node:path"

const local = new URL("../public/", import.meta.url).pathname
const remote = process.env.SENOVA_REGISTRY?.replace(/\/$/, "")

async function readText(path: string): Promise<string> {
  if (remote) {
    const res = await fetch(`${remote}/${path}`)
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`)
    return res.text()
  }
  const p = join(local, path)
  if (!existsSync(p)) throw new Error(`${path} not found. Run "npm run registry" in packages/ui first.`)
  return readFileSync(p, "utf8")
}

interface CatalogItem { name: string; kind: string; title: string; description: string; category: string; tags: string[]; agent: string; exports: string[]; import: string; install: string; dependencies: string[]; registryDependencies: string[] }
let catalog: CatalogItem[] | null = null
async function items() { return (catalog ??= JSON.parse(await readText("catalog.json")).items as CatalogItem[]) }

function score(it: CatalogItem, q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const hay = { name: it.name, title: it.title.toLowerCase(), tags: it.tags.join(" ").toLowerCase(), body: `${it.description} ${it.agent} ${it.category}`.toLowerCase() }
  let s = 0
  for (const w of words) {
    if (hay.name === w) s += 12
    if (hay.name.includes(w)) s += 5
    if (hay.title.includes(w)) s += 4
    if (hay.tags.includes(w)) s += 3
    if (hay.body.includes(w)) s += 1
  }
  return s
}

const brief = (i: CatalogItem) => `${i.name} [${i.kind}, ${i.category}] ${i.title}: ${i.description}`

const SETUP = `# Using Senova UI in a project

1. Tailwind CSS v4 + React 19 + TypeScript project with the "@/*" path alias (Vite or Next.js). If it is not a shadcn project yet: npx shadcn@latest init
2. Install the theme once: npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/theme.json
   then in your global CSS, after @import "tailwindcss";  add  @import "./styles/senova.css";
3. Add items: npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/<name>.json  (dependencies come along automatically)
4. Import: @/components/ui/<name>, @/components/blocks/<name>, @/hooks/<name>

Rules:
- React Aria components: use onPress (not onClick); style states with data attributes (data-[hovered]:, data-[selected]:, data-[focus-visible]:).
- Use semantic tokens (bg-background, bg-card, text-muted-foreground, border, bg-primary) not raw colours, so themes and dark mode work.
- Build pages from blocks: pick an Application Shell, then Dashboard/CRM/Settings blocks, then adjust data and copy.
- Every catalog item has an "agent" note saying when to use it. Read it before choosing.
- Themes: set data-theme="ink|ocean|forest|violet|rose|amber" on <html>; dark mode: class "dark" on <html>.`

const RECIPES: Record<string, string> = {
  crm: "CRM: template-crm-app (whole app) or compose app-shell/sidebar + crm-* blocks (contacts table on data-grid, pipeline on kanban, contact detail, activity-feed) + dashboard stat cards. Forms: form, text-field, select, combobox, date-picker. Overlays: sheet for record detail, command for ⌘K.",
  dashboard: "Dashboard: app-shell or sidebar + page-header + chart-card tiles (line-chart, area-chart, bar-chart, donut-chart) + stat KPIs + data-grid for recent records + date-range-picker for the period.",
  landing: "Landing page: a navbar-* block, a hero-* block, logos-*, features-* (2-3), testimonials-*, pricing-*, faq-*, cta-*, footer-*. Keep one accent; alternate section backgrounds.",
  saas: "SaaS app: auth-* blocks for login/signup, onboarding, app-shell with sidebar, settings-* blocks, billing with usage-meter, toast for feedback, command palette.",
  ecommerce: "Store: navbar, product grid (commerce-* blocks), product detail, cart sheet, checkout form, order confirmation result.",
  ai: "AI app: ai-* blocks (chat interface, prompt input, streaming message), shimmer-text for thinking states, sidebar for history, code-block for code answers.",
}

const tools = [
  { name: "search_components", description: "Search Senova UI components, hooks and blocks by intent or keyword (e.g. 'date range', 'pricing table', 'crm pipeline'). Returns the best matches with one-line descriptions.", inputSchema: { type: "object", properties: { query: { type: "string" }, kind: { type: "string", enum: ["ui", "hook", "block"] }, limit: { type: "number" } }, required: ["query"] } },
  { name: "list_components", description: "List every item, optionally filtered by kind (ui | hook | block) or category (e.g. Inputs, Overlays, Charts, Marketing, CRM, Dashboard, Templates).", inputSchema: { type: "object", properties: { kind: { type: "string", enum: ["ui", "hook", "block"] }, category: { type: "string" } } } },
  { name: "get_component", description: "Get one item: usage guidance, exports, import path, install command, dependencies, the example, and the full source code.", inputSchema: { type: "object", properties: { name: { type: "string" }, includeSource: { type: "boolean", description: "default true" } }, required: ["name"] } },
  { name: "get_setup", description: "How to set up a project to use Senova UI, plus the rules agents should follow.", inputSchema: { type: "object", properties: {} } },
  { name: "get_recipe", description: "Which components and blocks to combine for a kind of product: crm, dashboard, landing, saas, ecommerce, ai.", inputSchema: { type: "object", properties: { product: { type: "string" } }, required: ["product"] } },
]

async function call(name: string, args: Record<string, unknown>): Promise<string> {
  const all = await items()
  if (name === "search_components") {
    const q = String(args.query ?? ""), limit = Number(args.limit ?? 12)
    const hits = all.filter((i) => !args.kind || i.kind === args.kind).map((i) => [score(i, q), i] as const).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, limit)
    return hits.length ? hits.map(([, i]) => `- ${brief(i)}${i.agent ? `\n  when: ${i.agent}` : ""}`).join("\n") : `No matches for "${q}". Try list_components.`
  }
  if (name === "list_components") {
    const list = all.filter((i) => (!args.kind || i.kind === args.kind) && (!args.category || i.category.toLowerCase() === String(args.category).toLowerCase()))
    return `${list.length} items\n` + list.map((i) => `- ${brief(i)}`).join("\n")
  }
  if (name === "get_component") {
    const it = all.find((i) => i.name === args.name) ?? all.find((i) => i.title.toLowerCase() === String(args.name).toLowerCase())
    if (!it) return `Unknown item "${args.name}". Use search_components.`
    const reg = JSON.parse(await readText(`r/${it.name}.json`))
    const parts = [`# ${it.title} (${it.name})`, it.description, it.agent && `When to use: ${it.agent}`, `Import: import { ${it.exports.slice(0, 10).join(", ")} } from "${it.import}"`, `Install: ${it.install}`, it.dependencies.length && `npm deps: ${it.dependencies.join(", ")}`, it.registryDependencies.length && `Requires: ${it.registryDependencies.map((u) => u.split("/").pop()!.replace(".json", "")).join(", ")}`]
    if (reg.meta?.example) parts.push("## Example\n```tsx\n" + reg.meta.example.trim() + "\n```")
    if (args.includeSource !== false) for (const f of reg.files) parts.push(`## ${f.path}\n\`\`\`tsx\n${f.content.trim()}\n\`\`\``)
    return parts.filter(Boolean).join("\n\n")
  }
  if (name === "get_setup") return SETUP
  if (name === "get_recipe") {
    const k = String(args.product ?? "").toLowerCase()
    const key = Object.keys(RECIPES).find((r) => k.includes(r)) ?? (/(store|shop|commerce)/.test(k) ? "ecommerce" : /(chat|llm|assistant)/.test(k) ? "ai" : /(site|marketing|home)/.test(k) ? "landing" : null)
    return key ? RECIPES[key]! : `Recipes: ${Object.keys(RECIPES).join(", ")}.\n\n` + Object.values(RECIPES).join("\n\n")
  }
  throw new Error(`Unknown tool ${name}`)
}

const send = (msg: object) => process.stdout.write(JSON.stringify(msg) + "\n")
const rl = createInterface({ input: process.stdin })
rl.on("line", async (line) => {
  if (!line.trim()) return
  let msg: { id?: number | string; method?: string; params?: Record<string, any> }
  try { msg = JSON.parse(line) } catch { return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) }
  const { id, method, params } = msg
  if (id === undefined) return // notification
  try {
    if (method === "initialize") return send({ jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "senova-ui", version: "0.1.0" }, instructions: "Senova UI: accessible React components and blocks. Call get_setup once, search_components to choose, get_component to read source and usage." } })
    if (method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools } })
    if (method === "tools/call") {
      try { return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: await call(params!.name, params!.arguments ?? {}) }] } }) }
      catch (e) { return send({ jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: String((e as Error).message) }] } }) }
    }
    if (method === "ping") return send({ jsonrpc: "2.0", id, result: {} })
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } })
  } catch (e) {
    send({ jsonrpc: "2.0", id, error: { code: -32603, message: String((e as Error).message) } })
  }
})
