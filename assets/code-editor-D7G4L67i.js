var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { TextArea } from "react-aria-components"
import { FileCode } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { TokenLine, tokenLines, tokenize, type CodeLanguage } from "@/components/ui/code-block"
import { CopyButton } from "@/components/ui/description-list"
import { Select, SelectItem } from "@/components/ui/select"

export const CODE_LANGUAGE_NAMES: Partial<Record<CodeLanguage, string>> = {
  ts: "TypeScript", tsx: "TSX", js: "JavaScript", json: "JSON", css: "CSS", html: "HTML", bash: "Shell", python: "Python", text: "Plain text",
}

export interface CodeEditorProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Highlighting language. Controlled with \`onLanguageChange\`. */
  language?: CodeLanguage
  onLanguageChange?: (language: CodeLanguage) => void
  /** Languages offered in the header select. Default TypeScript, JSON, CSS. Pass [] to hide the select. */
  languages?: CodeLanguage[]
  /** File name shown in the header. */
  filename?: string
  /** Spaces per indent. Default 2. */
  tabSize?: number
  /** Editor height in px. Default 260. */
  height?: number
  isReadOnly?: boolean
  "aria-label"?: string
  className?: string
}

const LINE = 24 // px, matches leading-6
const textStyles = "font-mono text-[13px] leading-6 [tab-size:2] whitespace-pre [font-variant-ligatures:none]"

/**
 * A lightweight code editor: a textarea over a synchronised syntax-highlighted layer (TS, JSON, CSS and more), with line
 * numbers, current-line highlight, Tab / Shift+Tab indenting, auto-indent on Enter, native undo and a language select.
 * Press Esc then Tab to move focus out. For read-only snippets use CodeBlock.
 */
export function CodeEditor({
  value,
  defaultValue = "",
  onChange,
  language: langProp,
  onLanguageChange,
  languages = ["ts", "json", "css"],
  filename,
  tabSize = 2,
  height = 260,
  isReadOnly,
  className,
  ...props
}: CodeEditorProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const code = value ?? internal
  const [langInternal, setLangInternal] = React.useState<CodeLanguage>(langProp ?? languages[0] ?? "ts")
  const language = langProp ?? langInternal
  const taRef = React.useRef<HTMLTextAreaElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [caret, setCaret] = React.useState({ line: 1, col: 1, sel: 0 })
  const [focused, setFocused] = React.useState(false)
  const escaped = React.useRef(false)
  const indent = " ".repeat(tabSize)

  const lines = React.useMemo(() => tokenLines(tokenize(code, language)), [code, language])

  const set = (v: string) => {
    if (value === undefined) setInternal(v)
    onChange?.(v)
  }

  const updateCaret = () => {
    const ta = taRef.current
    if (!ta) return
    const before = ta.value.slice(0, ta.selectionStart)
    const line = before.split("\\n").length
    const col = ta.selectionStart - before.lastIndexOf("\\n")
    setCaret({ line, col, sel: Math.abs(ta.selectionEnd - ta.selectionStart) })
    // Keep the caret line in view (the textarea itself never scrolls; its container does).
    const sc = scrollRef.current
    if (sc) {
      const top = (line - 1) * LINE + 12
      if (top < sc.scrollTop) sc.scrollTop = top - 12
      else if (top + LINE > sc.scrollTop + sc.clientHeight) sc.scrollTop = top + LINE - sc.clientHeight + 12
    }
  }

  /** Replace a range through the browser's editing pipeline so undo/redo keep working. */
  const replace = (from: number, to: number, insert: string, selStart: number, selEnd = selStart) => {
    const ta = taRef.current
    if (!ta) return
    ta.setSelectionRange(from, to)
    let ok = false
    try {
      ok = document.execCommand("insertText", false, insert)
    } catch {
      ok = false
    }
    const expected = code.slice(0, from) + insert + code.slice(to)
    if (!ok || ta.value !== expected) {
      ta.value = expected
      set(expected)
    }
    ta.setSelectionRange(selStart, selEnd)
    updateCaret()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isReadOnly) return
    const ta = e.currentTarget
    const { selectionStart: s, selectionEnd: en } = ta
    const t = ta.value
    if (e.key === "Escape") {
      escaped.current = true
      return
    }
    if (e.key === "Tab") {
      if (escaped.current) {
        escaped.current = false
        return // let focus move on
      }
      e.preventDefault()
      const ls = t.lastIndexOf("\\n", s - 1) + 1
      if (s === en && !e.shiftKey) {
        replace(s, en, indent, s + indent.length)
        return
      }
      let le = t.indexOf("\\n", en > s && t[en - 1] === "\\n" ? en - 1 : en)
      if (le < 0) le = t.length
      const block = t.slice(ls, le).split("\\n")
      const re = new RegExp(\`^ {1,\${tabSize}}|^\\\\t\`)
      const next = block.map((l) => (e.shiftKey ? l.replace(re, "") : indent + l))
      const firstDelta = next[0]!.length - block[0]!.length
      const insert = next.join("\\n")
      replace(ls, le, insert, Math.max(ls, s + firstDelta), s === en ? Math.max(ls, s + firstDelta) : ls + insert.length)
      return
    }
    escaped.current = false
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault()
      const ls = t.lastIndexOf("\\n", s - 1) + 1
      const line = t.slice(ls, s)
      const base = /^[ \\t]*/.exec(line)![0]
      const opens = /[{[(]\\s*$/.test(line)
      const closes = /^\\s*[}\\])]/.test(t.slice(en))
      if (opens && closes) {
        const insert = \`\\n\${base}\${indent}\\n\${base}\`
        replace(s, en, insert, s + 1 + base.length + indent.length)
      } else {
        const insert = \`\\n\${base}\${opens ? indent : ""}\`
        replace(s, en, insert, s + insert.length)
      }
      return
    }
    // Typing a closing bracket on a whitespace-only line outdents it.
    if (/^[}\\])]$/.test(e.key) && s === en) {
      const ls = t.lastIndexOf("\\n", s - 1) + 1
      const line = t.slice(ls, s)
      if (/^ +$/.test(line) && line.length >= tabSize) {
        e.preventDefault()
        replace(ls, s, line.slice(tabSize) + e.key, s - tabSize + 1)
      }
    }
  }

  const gutterW = \`\${Math.max(2, String(lines.length).length) + 2.5}ch\`

  return (
    <div
      data-slot="code-editor"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-[border-color,box-shadow]",
        focused && "border-ring ring-[3px] ring-ring/30",
        className,
      )}
    >
      <div className="flex h-10 items-center justify-between gap-2 border-b bg-muted/50 pl-3 pr-1.5">
        <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium">
          <FileCode aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{filename ?? CODE_LANGUAGE_NAMES[language] ?? language}</span>
        </span>
        <div className="flex items-center gap-1">
          {languages.length > 1 ? (
            <Select
              aria-label="Language"
              selectedKey={language}
              onSelectionChange={(k) => {
                const l = k as CodeLanguage
                if (langProp === undefined) setLangInternal(l)
                onLanguageChange?.(l)
              }}
              className="w-36 [&_button]:h-7 [&_button]:text-xs"
            >
              {languages.map((l) => (
                <SelectItem key={l} id={l}>{CODE_LANGUAGE_NAMES[l] ?? l}</SelectItem>
              ))}
            </Select>
          ) : null}
          <CopyButton getValue={() => code} label="Copy code" className="size-7 opacity-100" />
        </div>
      </div>
      <div ref={scrollRef} className="relative overflow-auto [scrollbar-width:thin]" style={{ height }}>
        <div className="relative flex min-h-full w-max min-w-full py-3">
          <div aria-hidden className="sticky left-0 z-[2] shrink-0 select-none bg-card pr-3 text-right font-mono text-[13px] leading-6 tabular-nums text-muted-foreground/50" style={{ width: gutterW }}>
            {lines.map((_, i) => (
              <div key={i} className={cn(focused && caret.line === i + 1 && "text-foreground/80")}>{i + 1}</div>
            ))}
          </div>
          <div className="relative min-w-0 flex-1 pr-6">
            {focused && caret.sel === 0 ? (
              <div aria-hidden className="pointer-events-none absolute -left-3 right-0 bg-primary/[0.06]" style={{ top: (caret.line - 1) * LINE, height: LINE }} />
            ) : null}
            <pre aria-hidden className={cn(textStyles, "pointer-events-none relative m-0 min-h-6")}>
              {lines.map((toks, i) => (
                <div key={i}>
                  <TokenLine tokens={toks} />
                </div>
              ))}
            </pre>
            <TextArea
              ref={taRef}
              aria-label={props["aria-label"] ?? \`\${CODE_LANGUAGE_NAMES[language] ?? "Code"} editor\`}
              aria-description="Tab indents. Press Escape then Tab to leave the editor."
              value={code}
              readOnly={isReadOnly}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              onChange={(e) => set(e.target.value)}
              onKeyDown={onKeyDown}
              onSelect={updateCaret}
              onFocus={() => {
                setFocused(true)
                updateCaret()
              }}
              onBlur={() => setFocused(false)}
              className={cn(textStyles, "absolute inset-0 z-[1] m-0 size-full resize-none overflow-hidden bg-transparent p-0 text-transparent caret-foreground outline-none selection:bg-primary/25 selection:text-transparent")}
            />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t bg-muted/30 px-3 py-1 text-[11px] tabular-nums text-muted-foreground">
        <span>
          Ln {caret.line}, Col {caret.col}
          {caret.sel ? \` (\${caret.sel} selected)\` : ""}
        </span>
        <span>
          {lines.length} lines · Spaces: {tabSize} · {CODE_LANGUAGE_NAMES[language] ?? language}
        </span>
      </div>
    </div>
  )
}
`;export{e as default};