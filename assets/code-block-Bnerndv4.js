import{n as e,t}from"./code-block-CjmuAHe3.js";import{Al as n}from"./index-MpoHmKJ-.js";var r=n(),i={title:`Code Block`,description:`Code display with filename tab, line numbers, highlighted lines, copy button, multi-file tabs and built-in token colouring.`,category:`Data Display`,tags:[`code`,`snippet`,`syntax highlighting`,`pre`,`copy`,`docs`,`terminal`],agent:"Use for code in docs, onboarding and API pages. CodeBlock `code`, `language` (tsx, ts, js, json, bash, css, html, python, text), `filename`, `highlightLines` ([3,4] or '3-5'), `showLineNumbers`, `maxHeight`, `wrap`. CodeTabs `files` for several files. Colouring is built in; no highlighter dependency."},a=`import { DataGrid } from "@/components/ui/data-grid"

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
}`,o=`{
  "id": "evt_1Q9xLm",
  "type": "deal.won",
  "amount": 48000,
  "live": true,
  "owner": null
}`,s=`export async function POST(req: Request) {
  const event = await verify(req, process.env.WEBHOOK_SECRET)
  if (event.type === "deal.won") await notify(event)
  return new Response(null, { status: 204 })
}`;function c(){return(0,r.jsxs)(`div`,{className:`grid w-[880px] min-w-0 max-w-full grid-cols-1 items-start gap-5 *:min-w-0 @3xl:grid-cols-[1.35fr_1fr]`,children:[(0,r.jsx)(t,{filename:`customers.tsx`,code:a,highlightLines:`9-14`}),(0,r.jsxs)(`div`,{className:`flex flex-col gap-5`,children:[(0,r.jsx)(t,{language:`bash`,filename:`Terminal`,showLineNumbers:!1,code:`npx shadcn add @senova/data-grid
npm run dev -- --port 5173`}),(0,r.jsx)(e,{files:[{filename:`event.json`,language:`json`,code:o,highlightLines:[3]},{filename:`route.ts`,language:`ts`,code:s}]})]})]})}export{c as default,i as meta};