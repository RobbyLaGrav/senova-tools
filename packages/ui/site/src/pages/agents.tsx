// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Bot, Braces, FileText, Plug, Terminal, Workflow } from "@/components/ui/icons"
import { all, REGISTRY_URL } from "@site/registry"
import { Code } from "@site/parts/preview"
import { withBase } from "@site/router"
import { cn } from "@/lib/utils"

const CLIENTS: Record<string, { lang?: string; code: string; note: string }> = {
  "Claude Code": { code: "claude mcp add senova-ui -- node ./node_modules/@senova/ui/mcp/server.ts\n\n# or straight from a clone of senova-tools\nclaude mcp add senova-ui -- node /path/to/senova-tools/packages/ui/mcp/server.ts", note: "Then ask: \"Use senova-ui to build a settings page with billing and team members.\"" },
  Cursor: { code: '// .cursor/mcp.json\n{\n  "mcpServers": {\n    "senova-ui": {\n      "command": "node",\n      "args": ["/path/to/senova-tools/packages/ui/mcp/server.ts"]\n    }\n  }\n}', note: "Cursor picks it up on restart. The tools show under MCP in settings." },
  "Klyroe / any MCP client": { code: '{\n  "senova-ui": {\n    "command": "node",\n    "args": ["/path/to/senova-tools/packages/ui/mcp/server.ts"],\n    "env": { "SENOVA_REGISTRY": "https://robbylagrav.github.io/senova-tools" }\n  }\n}', note: "SENOVA_REGISTRY makes the server read the hosted registry instead of local files." },
  "No MCP": { lang: "text", code: "Read https://robbylagrav.github.io/senova-tools/llms.txt for the index,\nhttps://robbylagrav.github.io/senova-tools/llms-full.txt for every item with code,\nor https://robbylagrav.github.io/senova-tools/catalog.json for structured data.", note: "Paste the llms.txt URL into any chat assistant's context." },
}

const TOOLS = [
  ["search_components", "query, kind?, limit?", "Find the right parts by intent: \"date range with presets\", \"crm pipeline\"."],
  ["list_components", "kind?, category?", "Everything in a category, e.g. all Overlays or all CRM blocks."],
  ["get_component", "name, includeSource?", "Usage guidance, exports, import path, install command, example and full source."],
  ["get_setup", "", "Project setup and the rules agents should follow (onPress, tokens, blocks first)."],
  ["get_recipe", "product", "Which pieces to combine for a CRM, dashboard, landing page, SaaS, store or AI app."],
]

const PROMPT = `You are building with Senova UI (React 19, TypeScript, react-aria-components, Tailwind v4).
- Before writing UI, call senova-ui.get_setup once, then get_recipe for the product type.
- Prefer an existing block or template over writing a screen from scratch; install with the given npx command.
- Read each component's "When to use" note before choosing it.
- React Aria components use onPress, and states are styled with data attributes (data-[selected]:...).
- Use semantic tokens only (bg-background, bg-card, text-muted-foreground, border, bg-primary). No raw hex colours.
- Every interactive element must be reachable and usable by keyboard. Don't rebuild what a component already does.`

export default function Agents() {
  const [client, setClient] = React.useState("Claude Code")
  const c = CLIENTS[client]!
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><Bot className="size-3.5" /> For coding agents</div>
      <h1 className="mt-5 text-5xl font-semibold tracking-tight">Give your agent the whole library.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Senova UI ships the context models need: a searchable MCP server, llms.txt, a JSON catalog and a shadcn-compatible registry. {all.length} items, each with a note on when to use it.</p>

      <h2 className="mt-14 flex items-center gap-2 text-2xl font-semibold tracking-tight"><Plug className="size-5 text-primary" /> Connect the MCP server</h2>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {Object.keys(CLIENTS).map((k) => <button key={k} onClick={() => setClient(k)} className={cn("rounded-full border px-3 py-1 text-sm", client === k ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{k}</button>)}
      </div>
      <Code className="mt-4" code={c.code} lang={c.lang} />
      <p className="mt-2 text-sm text-muted-foreground">{c.note}</p>

      <h2 className="mt-14 flex items-center gap-2 text-2xl font-semibold tracking-tight"><Workflow className="size-5 text-primary" /> Tools</h2>
      <div className="mt-4 overflow-hidden rounded-2xl border">
        {TOOLS.map(([n, a, d], i) => (
          <div key={n} className={cn("grid gap-1 p-4 sm:grid-cols-[220px_1fr]", i && "border-t")}>
            <div className="font-mono text-sm">{n}<span className="text-muted-foreground">({a})</span></div>
            <div className="text-sm text-muted-foreground">{d}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-14 flex items-center gap-2 text-2xl font-semibold tracking-tight"><FileText className="size-5 text-primary" /> System prompt snippet</h2>
      <p className="mt-2 text-sm text-muted-foreground">Drop this into your agent's instructions (AGENTS.md, CLAUDE.md, a Klyroe project rule).</p>
      <Code className="mt-4" code={PROMPT} lang="text" />

      <h2 className="mt-14 flex items-center gap-2 text-2xl font-semibold tracking-tight"><Braces className="size-5 text-primary" /> Static endpoints</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[["/llms.txt", "Index of every item, grouped, one line each with guidance."], ["/llms-full.txt", "Every item with install, import and full example code."], ["/catalog.json", "Structured: name, kind, category, exports, deps, install."], ["/r/index.json", "shadcn registry index. Items at /r/<name>.json."]].map(([p, d]) => (
          <a key={p} href={withBase(p!)} className="rounded-2xl border bg-card p-4 transition hover:border-primary/40"><div className="font-mono text-sm text-primary">{p}</div><div className="mt-1 text-sm text-muted-foreground">{d}</div></a>
        ))}
      </div>

      <h2 className="mt-14 flex items-center gap-2 text-2xl font-semibold tracking-tight"><Terminal className="size-5 text-primary" /> Install anything</h2>
      <Code className="mt-4" code={`npx shadcn@latest add ${REGISTRY_URL}/theme.json        # once\nnpx shadcn@latest add ${REGISTRY_URL}/data-grid.json\nnpx shadcn@latest add ${REGISTRY_URL}/template-crm-app.json`} />
    </main>
  )
}
