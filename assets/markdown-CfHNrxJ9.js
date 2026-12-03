var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Markdown } from "@/components/ui/markdown"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Markdown",
  description: "A tiny, safe markdown renderer that builds React elements: no HTML strings, no dangerouslySetInnerHTML.",
  category: "Typography",
  tags: ["markdown", "md", "renderer", "chat", "ai", "rich text", "safe"],
  agent: "Render user or LLM markdown with <Markdown>{text}</Markdown>. Supports headings, bold/italic/strike, links (unsafe schemes dropped), images, inline code, fences, nested and task lists, blockquotes, tables, rules. Raw HTML is shown as text. Styled by Prose (size prop).",
} satisfies Meta

const source = \`## Deploy checklist

Here's what changed in **v2.8** and what to do *before* Friday:

1. Run \\\`pnpm db:migrate\\\` on staging first
2. Rotate the webhook secret
   - Old secrets stop working on **Dec 1**
   - See [the guide](https://example.com/docs/webhooks)
3. Announce in #releases

- [x] Changelog written
- [ ] Status page scheduled

> Heads up: the \\\`/v1/export\\\` endpoint is now ~~sync~~ async.

\\\`\\\`\\\`bash
curl -X POST https://api.example.com/v2/deploys \\\\
  -H "Authorization: Bearer $TOKEN"
\\\`\\\`\\\`

| Region | Status | Latency |
| :-- | :-: | --: |
| us-east | Live | 82 ms |
| eu-west | Rolling | 96 ms |

<script>alert("this is shown as text, never executed")<\/script>  [bad link](javascript:alert(1))\`

export default function Example() {
  return (
    <div className="w-full max-w-2xl rounded-2xl border bg-card p-6 shadow-xs">
      <Markdown size="sm">{source}</Markdown>
    </div>
  )
}
`;export{e as default};