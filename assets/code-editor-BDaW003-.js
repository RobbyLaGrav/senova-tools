var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import type { CodeLanguage } from "@/components/ui/code-block"
import { CodeEditor } from "@/components/ui/code-editor"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Code Editor",
  description: "A lightweight code editor with a synchronised highlight layer, line numbers, current-line highlight, Tab indenting, auto-indent and a language select.",
  category: "Inputs",
  tags: ["code", "editor", "syntax highlighting", "textarea", "json", "typescript", "css", "config"],
  agent: "Use for short snippets people edit in the browser: config JSON, webhooks, CSS overrides, small scripts. Controlled with \`value\` / \`onChange\` and \`language\` / \`onLanguageChange\`; \`languages\` lists the select options, \`height\` sizes it. Not a full IDE (no autocomplete or linting). For read-only code use CodeBlock.",
} satisfies Meta

const FILES: Record<string, { name: string; code: string }> = {
  ts: {
    name: "pricing.ts",
    code: \`// Monthly price in cents for a seat count
export function priceFor(seats: number, plan: "pro" | "team"): number {
  const base = plan === "team" ? 1800 : 1200
  if (seats > 50) {
    return Math.round(seats * base * 0.85)
  }
  return seats * base
}
\`,
  },
  json: {
    name: "webhook.json",
    code: \`{
  "url": "https://hooks.northwind.dev/billing",
  "events": ["invoice.paid", "invoice.failed"],
  "retries": 5,
  "active": true
}
\`,
  },
  css: {
    name: "theme.css",
    code: \`.checkout-card {
  border-radius: 12px;
  padding: 24px;
  color: #1f2937;
}
\`,
  },
}

export default function Example() {
  const [lang, setLang] = React.useState<CodeLanguage>("ts")
  const [files, setFiles] = React.useState(() => Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, f.code])))
  const [saved, setSaved] = React.useState(files)
  const code = files[lang] ?? ""
  let jsonError: string | null = null
  if (lang === "json") {
    try {
      JSON.parse(code)
    } catch (e) {
      jsonError = e instanceof Error ? e.message : "Invalid JSON"
    }
  }
  const dirty = code !== saved[lang]
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <CodeEditor
        value={code}
        onChange={(v) => setFiles((f) => ({ ...f, [lang]: v }))}
        language={lang}
        onLanguageChange={setLang}
        filename={\`\${FILES[lang]?.name ?? "untitled"}\${dirty ? " •" : ""}\`}
        height={232}
      />
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className={jsonError ? "font-medium text-destructive" : "text-muted-foreground"}>
          {jsonError ? \`JSON error: \${jsonError}\` : "Tab indents · Enter keeps indentation · Esc then Tab leaves"}
        </span>
        <Button
          size="sm"
          isDisabled={!dirty || !!jsonError}
          onPress={() => {
            setSaved((s) => ({ ...s, [lang]: code }))
            toast.success(\`Saved \${FILES[lang]?.name}\`, { description: \`\${code.split("\\n").length} lines\` })
          }}
        >
          Save
        </Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};