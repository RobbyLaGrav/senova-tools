var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CodeBlock, CodeTabs } from "@/components/ui/code-block"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Code Block",
  description: "Code display with filename tab, line numbers, highlighted lines, copy button, multi-file tabs and built-in token colouring.",
  category: "Data Display",
  tags: ["code", "snippet", "syntax highlighting", "pre", "copy", "docs", "terminal"],
  agent: "Use for code in docs, onboarding and API pages. CodeBlock \`code\`, \`language\` (tsx, ts, js, json, bash, css, html, python, text), \`filename\`, \`highlightLines\` ([3,4] or '3-5'), \`showLineNumbers\`, \`maxHeight\`, \`wrap\`. CodeTabs \`files\` for several files. Colouring is built in; no highlighter dependency.",
} satisfies Meta

const TSX = \`import { DataGrid } from "@/components/ui/data-grid"

// Customers with MRR, sortable and searchable
export function Customers({ rows }: { rows: Customer[] }) {
  const [selected, setSelected] = useState(new Set<string>())
  return (
    <DataGrid
      aria-label="Customers"
      rows={rows}
      columns={columns}
      defaultPageSize={25}
      onSelectionChange={setSelected}
    />
  )
}\`

const JSON_CODE = \`{
  "id": "evt_1Q9xLm",
  "type": "deal.won",
  "amount": 48000,
  "live": true,
  "owner": null
}\`

const SERVER = \`export async function POST(req: Request) {
  const event = await verify(req, process.env.WEBHOOK_SECRET)
  if (event.type === "deal.won") await notify(event)
  return new Response(null, { status: 204 })
}\`

export default function Example() {
  return (
    <div className="grid w-[880px] min-w-0 max-w-full grid-cols-1 items-start gap-5 *:min-w-0 @3xl:grid-cols-[1.35fr_1fr]">
      <CodeBlock filename="customers.tsx" code={TSX} highlightLines="9-14" />
      <div className="flex flex-col gap-5">
        <CodeBlock language="bash" filename="Terminal" showLineNumbers={false} code={\`npx shadcn add @senova/data-grid\\nnpm run dev -- --port 5173\`} />
        <CodeTabs
          files={[
            { filename: "event.json", language: "json", code: JSON_CODE, highlightLines: [3] },
            { filename: "route.ts", language: "ts", code: SERVER },
          ]}
        />
      </div>
    </div>
  )
}
`;export{e as default};