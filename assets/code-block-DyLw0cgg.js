var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Tabs, TabList, Tab, TabPanel } from "react-aria-components"
import { FileCode as FileCode2, Terminal } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/ui/description-list"

export type CodeLanguage = "tsx" | "ts" | "jsx" | "js" | "json" | "bash" | "css" | "html" | "python" | "text"

export type TokenType = "plain" | "comment" | "string" | "number" | "keyword" | "function" | "type" | "tag" | "attr" | "property" | "punct"
export interface Token {
  type: TokenType
  value: string
}

const KEYWORDS: Record<string, string[]> = {
  js: "const let var function return if else for while do switch case break continue new this class extends super import export from default as async await try catch finally throw typeof instanceof in of void delete yield null undefined true false".split(" "),
  ts: "type interface enum implements private public protected readonly declare namespace keyof satisfies abstract unknown never any string number boolean".split(" "),
  python: "def return if elif else for while in not and or is import from as class with try except finally raise lambda yield pass None True False self async await".split(" "),
  bash: "if then else fi for do done case esac function export echo cd sudo npm npx pnpm yarn git curl".split(" "),
  css: "important media supports keyframes".split(" "),
}

/** Token colours. Uses theme tokens so code reads well in light and dark mode. */
export const tokenClass: Record<TokenType, string> = {
  plain: "",
  comment: "text-muted-foreground italic",
  string: "text-success",
  number: "text-primary",
  keyword: "text-chart-5",
  function: "text-info",
  type: "text-[color-mix(in_oklch,var(--color-warning)_65%,var(--color-foreground))]",
  tag: "text-destructive",
  attr: "text-chart-5",
  property: "text-info",
  punct: "text-foreground/55",
}

/** A tiny, dependency-free tokenizer for common languages. Good enough for docs and UI snippets, not a full parser. */
export function tokenize(code: string, language: CodeLanguage = "tsx"): Token[] {
  if (language === "text") return [{ type: "plain", value: code }]
  const isJs = ["tsx", "ts", "jsx", "js"].includes(language)
  const isMarkup = language === "tsx" || language === "jsx" || language === "html"
  const kw = new Set([...(isJs ? KEYWORDS.js : []), ...(language === "ts" || language === "tsx" ? KEYWORDS.ts : []), ...(KEYWORDS[language] ?? [])])
  const rules: [TokenType, RegExp][] = [
    ...(isJs || language === "css" ? ([["comment", /\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\//y]] as [TokenType, RegExp][]) : []),
    ...(language === "bash" || language === "python" ? ([["comment", /#[^\\n]*/y]] as [TokenType, RegExp][]) : []),
    ...(language === "html" ? ([["comment", /<!--[\\s\\S]*?-->/y]] as [TokenType, RegExp][]) : []),
    ["string", /"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`/y],
    ...(isMarkup ? ([["tag", /<\\/?[A-Za-z][\\w.:-]*|\\/?>/y], ["attr", /[A-Za-z_:][\\w:-]*(?==)/y]] as [TokenType, RegExp][]) : []),
    ...(language === "css" ? ([["property", /[a-z-]+(?=\\s*:)/y], ["type", /[.#][A-Za-z][\\w-]*/y]] as [TokenType, RegExp][]) : []),
    ...(language === "bash" ? ([["attr", /--?[A-Za-z][\\w-]*/y]] as [TokenType, RegExp][]) : []),
    ["number", /\\b(?:0x[\\da-fA-F]+|\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?)(?:px|rem|em|ms|s|%)?\\b/y],
    ["plain", /[A-Za-z_$][\\w$]*/y],
    ["punct", /[{}()[\\];,.:=+\\-*/<>!&|?%^~@]+/y],
    ["plain", /\\s+|./y],
  ]
  const out: Token[] = []
  let pos = 0
  while (pos < code.length) {
    for (const [type, re] of rules) {
      re.lastIndex = pos
      const m = re.exec(code)
      if (!m || !m[0]) continue
      let t: TokenType = type
      const v = m[0]
      if (type === "plain" && /^[A-Za-z_$]/.test(v)) {
        const rest = code.slice(pos + v.length)
        if (kw.has(v)) t = "keyword"
        else if (/^\\s*\\(/.test(rest) && language !== "bash") t = "function"
        else if (/^[A-Z]/.test(v) && (isJs || language === "python")) t = "type"
        else if (language === "json" && (v === "true" || v === "false" || v === "null")) t = "keyword"
      }
      if (type === "string" && (language === "json" || isJs) && /^\\s*:/.test(code.slice(pos + v.length)) && language === "json") t = "property"
      const last = out[out.length - 1]
      if (last && last.type === t && (t === "plain" || t === "punct")) last.value += v
      else out.push({ type: t, value: v })
      pos += v.length
      break
    }
  }
  return out
}

/** Split tokens into lines (tokens spanning newlines are cut). */
export function tokenLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]]
  for (const tok of tokens) {
    const parts = tok.value.split("\\n")
    parts.forEach((p, i) => {
      if (i > 0) lines.push([])
      if (p) lines[lines.length - 1].push({ type: tok.type, value: p })
    })
  }
  return lines
}

/** Render one line of tokens. Exported for DiffViewer and other code displays. */
export function TokenLine({ tokens }: { tokens: Token[] }) {
  return (
    <>
      {tokens.length === 0 ? "​" : tokens.map((t, i) => (t.type === "plain" ? <React.Fragment key={i}>{t.value}</React.Fragment> : <span key={i} className={tokenClass[t.type]}>{t.value}</span>))}
    </>
  )
}

function parseLines(spec?: number[] | string) {
  const set = new Set<number>()
  if (!spec) return set
  if (Array.isArray(spec)) spec.forEach((n) => set.add(n))
  else
    spec.split(",").forEach((part) => {
      const [a, b] = part.split("-").map((x) => parseInt(x.trim(), 10))
      if (!Number.isNaN(a)) for (let i = a; i <= (Number.isNaN(b as number) || b == null ? a : b); i++) set.add(i)
    })
  return set
}

export interface CodeBlockProps extends Omit<React.ComponentProps<"div">, "children"> {
  code: string
  language?: CodeLanguage
  /** Shown in the header tab. */
  filename?: string
  showLineNumbers?: boolean
  /** Lines to emphasise: [3, 4] or "3-5,9". */
  highlightLines?: number[] | string
  /** Show the copy button. Default true. */
  copyable?: boolean
  /** Scroll vertically beyond this height. */
  maxHeight?: number | string
  /** Wrap long lines instead of scrolling horizontally. */
  wrap?: boolean
  /** Hide the header bar entirely. */
  hideHeader?: boolean
}

/** Code display with filename tab, line numbers, highlighted lines, copy button and built-in token colouring (no external highlighter). */
export function CodeBlock({ code, language = "tsx", filename, showLineNumbers = true, highlightLines, copyable = true, maxHeight, wrap, hideHeader, className, ...props }: CodeBlockProps) {
  const trimmed = code.replace(/\\n+$/, "")
  const lines = React.useMemo(() => tokenLines(tokenize(trimmed, language)), [trimmed, language])
  const hl = React.useMemo(() => parseLines(highlightLines), [highlightLines])
  const Icon = language === "bash" ? Terminal : FileCode2
  return (
    <div data-slot="code-block" className={cn("group/code relative overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      {!hideHeader ? (
        <div className="flex h-10 items-center justify-between gap-2 border-b bg-muted/50 pl-1.5 pr-2">
          <div className="flex h-full items-end">
            <span className="relative flex h-[calc(100%-6px)] items-center gap-1.5 rounded-t-lg border border-b-0 bg-card px-3 text-xs font-medium text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-card">
              <Icon aria-hidden className="size-3.5 text-muted-foreground" />
              {filename ?? language.toUpperCase()}
            </span>
          </div>
          {copyable ? <CopyButton getValue={() => trimmed} label="Copy code" className="size-7 opacity-100" /> : null}
        </div>
      ) : copyable ? (
        <CopyButton getValue={() => trimmed} label="Copy code" className="absolute right-2 top-2 z-[1] size-7 bg-card opacity-0 shadow-xs group-hover/code:opacity-100" />
      ) : null}
      <pre className={cn("overflow-auto py-3 font-mono text-[13px] leading-6 [scrollbar-width:thin]", wrap && "whitespace-pre-wrap break-words")} style={{ maxHeight }}>
        <code className="grid min-w-max">
          {lines.map((toks, i) => {
            const n = i + 1
            const on = hl.has(n)
            return (
              <span key={i} className={cn("relative flex pr-4", on ? "bg-primary/[0.08] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary" : "", wrap && "min-w-0")}>
                {showLineNumbers ? (
                  <span aria-hidden className={cn("sticky left-0 w-11 shrink-0 select-none pr-4 text-right tabular-nums", on ? "bg-transparent text-foreground/70" : "bg-card text-muted-foreground/50")}>
                    {n}
                  </span>
                ) : (
                  <span className="w-4 shrink-0" />
                )}
                <span className="flex-1">
                  <TokenLine tokens={toks} />
                </span>
              </span>
            )
          })}
        </code>
      </pre>
    </div>
  )
}

export interface CodeTabsProps extends Omit<React.ComponentProps<"div">, "children"> {
  files: { filename: string; code: string; language?: CodeLanguage; highlightLines?: number[] | string }[]
  showLineNumbers?: boolean
  maxHeight?: number | string
}

/** Several files in one block with accessible filename tabs (React Aria Tabs) and a copy button per file. */
export function CodeTabs({ files, showLineNumbers = true, maxHeight, className, ...props }: CodeTabsProps) {
  const [active, setActive] = React.useState(files[0]?.filename)
  const current = files.find((f) => f.filename === active) ?? files[0]
  return (
    <div data-slot="code-tabs" className={cn("overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <Tabs selectedKey={active} onSelectionChange={(k) => setActive(String(k))}>
        <div className="flex h-10 items-end justify-between gap-2 border-b bg-muted/50 pl-1.5 pr-2">
          <TabList aria-label="Files" className="flex h-full items-end gap-0.5">
            {files.map((f) => (
              <Tab
                key={f.filename}
                id={f.filename}
                className={cn(
                  "relative flex h-[calc(100%-6px)] cursor-default items-center gap-1.5 rounded-t-lg border border-b-0 border-transparent px-3 text-xs font-medium text-muted-foreground outline-none transition-colors",
                  "data-[hovered]:text-foreground data-[selected]:border-border data-[selected]:bg-card data-[selected]:text-foreground",
                  "data-[selected]:after:absolute data-[selected]:after:inset-x-0 data-[selected]:after:-bottom-px data-[selected]:after:h-px data-[selected]:after:bg-card",
                  "data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring",
                )}
              >
                <FileCode2 aria-hidden className="size-3.5" />
                {f.filename}
              </Tab>
            ))}
          </TabList>
          {current ? <CopyButton getValue={() => current.code.replace(/\\n+$/, "")} label="Copy code" className="mb-1.5 size-7 opacity-100" /> : null}
        </div>
        {files.map((f) => (
          <TabPanel key={f.filename} id={f.filename} className="outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
            <CodeBlock code={f.code} language={f.language} highlightLines={f.highlightLines} showLineNumbers={showLineNumbers} hideHeader copyable={false} maxHeight={maxHeight} className="rounded-none border-0 shadow-none" />
          </TabPanel>
        ))}
      </Tabs>
    </div>
  )
}
`;export{e as default};