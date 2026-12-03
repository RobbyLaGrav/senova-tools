var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { TextArea } from "react-aria-components"
import { Bold, Code, Heading2, Italic, Link, List, ListOrdered, Quote } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Markdown } from "@/components/ui/markdown"
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs"
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/ui/toolbar"

/* ------------------------------------------------------------------ */
/* Pure text transforms (exported so they can be tested or reused)     */
/* ------------------------------------------------------------------ */

export interface TextEdit {
  /** Range of the original text to replace. */
  from: number
  to: number
  insert: string
  /** Selection to set afterwards, in the new text. */
  selStart: number
  selEnd: number
}

/** Wrap the selection in markers (toggle: unwraps when already wrapped). Empty selection inserts a placeholder and selects it. */
export function wrapEdit(text: string, start: number, end: number, before: string, after = before, placeholder = "text"): TextEdit {
  const sel = text.slice(start, end)
  // Already wrapped outside the selection → unwrap.
  if (text.slice(start - before.length, start) === before && text.slice(end, end + after.length) === after) {
    return { from: start - before.length, to: end + after.length, insert: sel, selStart: start - before.length, selEnd: end - before.length }
  }
  // Selection includes the markers → unwrap.
  if (sel.length >= before.length + after.length && sel.startsWith(before) && sel.endsWith(after)) {
    const inner = sel.slice(before.length, sel.length - after.length)
    return { from: start, to: end, insert: inner, selStart: start, selEnd: start + inner.length }
  }
  const body = sel || placeholder
  return { from: start, to: end, insert: before + body + after, selStart: start + before.length, selEnd: start + before.length + body.length }
}

/** Prefix every selected line ("- ", "1. ", "> ", "## "). Toggles off when all lines already have it. */
export function prefixEdit(text: string, start: number, end: number, kind: "bullet" | "ordered" | "quote" | "heading"): TextEdit {
  const lineStart = text.lastIndexOf("\\n", start - 1) + 1
  let lineEnd = text.indexOf("\\n", end > start && text[end - 1] === "\\n" ? end - 1 : end)
  if (lineEnd < 0) lineEnd = text.length
  const lines = text.slice(lineStart, lineEnd).split("\\n")
  const re = { bullet: /^(\\s*)[-*+] /, ordered: /^(\\s*)\\d+\\. /, quote: /^> ?/, heading: /^#{1,6} / }[kind]
  const all = lines.every((l) => re.test(l) || !l.trim())
  const out = lines.map((l, i) => {
    if (all) return l.replace(re, "$1")
    if (!l.trim() && lines.length > 1) return l
    const clean = l.replace(/^(\\s*)([-*+] |\\d+\\. |> ?|#{1,6} )/, "$1")
    const p = kind === "bullet" ? "- " : kind === "ordered" ? \`\${i + 1}. \` : kind === "quote" ? "> " : "## "
    return p + clean
  })
  const insert = out.join("\\n")
  const caretAtEnd = start === end
  return { from: lineStart, to: lineEnd, insert, selStart: caretAtEnd ? lineStart + insert.length : lineStart, selEnd: lineStart + insert.length }
}

/** Link: [selection](url) with "url" selected, or [link text](https://) with the text selected when nothing is selected. */
export function linkEdit(text: string, start: number, end: number): TextEdit {
  const sel = text.slice(start, end)
  if (/^https?:\\/\\/\\S+$/.test(sel)) {
    const insert = \`[link text](\${sel})\`
    return { from: start, to: end, insert, selStart: start + 1, selEnd: start + 10 }
  }
  const label = sel || "link text"
  const insert = \`[\${label}](https://)\`
  return sel
    ? { from: start, to: end, insert, selStart: start + label.length + 3, selEnd: start + label.length + 11 }
    : { from: start, to: end, insert, selStart: start + 1, selEnd: start + 1 + label.length }
}

/** Inline code, or a fenced block when the selection spans lines. */
export function codeEdit(text: string, start: number, end: number): TextEdit {
  const sel = text.slice(start, end)
  if (!sel.includes("\\n")) return wrapEdit(text, start, end, "\`", "\`", "code")
  const lead = start > 0 && text[start - 1] !== "\\n" ? "\\n" : ""
  const insert = \`\${lead}\\\`\\\`\\\`\\n\${sel.replace(/\\n$/, "")}\\n\\\`\\\`\\\`\\n\`
  return { from: start, to: end, insert, selStart: start + lead.length + 4, selEnd: start + lead.length + 4 + sel.replace(/\\n$/, "").length }
}

/** Enter inside a list or quote continues it; Enter on an empty item ends the list. Returns null when not in a list. */
export function continueListEdit(text: string, pos: number): TextEdit | null {
  const lineStart = text.lastIndexOf("\\n", pos - 1) + 1
  const line = text.slice(lineStart, pos)
  const m = /^(\\s*)([-*+]|\\d+\\.|>)( \\[[ x]\\])? /.exec(line)
  if (!m) return null
  if (line.trim() === m[0].trim()) {
    // Empty item: remove the marker instead of adding another.
    return { from: lineStart, to: pos, insert: "", selStart: lineStart, selEnd: lineStart }
  }
  const marker = /\\d+\\./.test(m[2]!) ? \`\${parseInt(m[2]!, 10) + 1}.\` : m[2]!
  const insert = \`\\n\${m[1]}\${marker}\${m[3] ? " [ ]" : ""} \`
  return { from: pos, to: pos, insert, selStart: pos + insert.length, selEnd: pos + insert.length }
}

/** Words in markdown text, ignoring syntax characters. */
export function countWords(text: string) {
  const plain = text.replace(/\`\`\`[\\s\\S]*?\`\`\`/g, " ").replace(/[#>*_\`~\\-[\\]()!|]/g, " ")
  return plain.split(/\\s+/).filter((w) => /[\\p{L}\\p{N}]/u.test(w)).length
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export interface MarkdownEditorProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  /** Accessible name of the text area. Default "Markdown". */
  "aria-label"?: string
  /** Editor height in px (Write and Preview share it). Default 220. */
  height?: number
  /** Content on the right of the footer (e.g. a Save button). */
  footer?: React.ReactNode
  className?: string
}

/**
 * A markdown textarea with a formatting toolbar (heading, bold, italic, link, lists, quote, code) that edits the text like a
 * word processor, ⌘B / ⌘I / ⌘K / ⌘E shortcuts, list continuation on Enter, native undo, a Preview tab and a word count.
 */
export function MarkdownEditor({ value, defaultValue = "", onChange, placeholder = "Write in markdown…", height = 220, footer, className, ...props }: MarkdownEditorProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const text = value ?? internal
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const [tab, setTab] = React.useState<"write" | "preview">("write")
  const [mac, setMac] = React.useState(true)
  React.useEffect(() => setMac(/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)), [])
  const mod = mac ? "⌘" : "Ctrl+"

  const set = (v: string) => {
    if (value === undefined) setInternal(v)
    onChange?.(v)
  }

  /** Apply an edit through the browser's editing pipeline so ⌘Z undo keeps working. */
  const apply = (edit: TextEdit) => {
    const ta = ref.current
    if (!ta) return
    ta.focus()
    ta.setSelectionRange(edit.from, edit.to)
    let ok = false
    try {
      ok = document.execCommand("insertText", false, edit.insert)
    } catch {
      ok = false
    }
    if (!ok || ta.value !== text.slice(0, edit.from) + edit.insert + text.slice(edit.to)) {
      const next = text.slice(0, edit.from) + edit.insert + text.slice(edit.to)
      ta.value = next
      set(next)
    }
    requestAnimationFrame(() => ta.setSelectionRange(edit.selStart, edit.selEnd))
  }

  const run = (action: "bold" | "italic" | "link" | "bullet" | "ordered" | "quote" | "code" | "heading") => {
    const ta = ref.current
    if (!ta) return
    const { selectionStart: s, selectionEnd: e } = ta
    const t = ta.value
    const edit =
      action === "bold" ? wrapEdit(t, s, e, "**", "**", "bold text")
      : action === "italic" ? wrapEdit(t, s, e, "_", "_", "italic text")
      : action === "link" ? linkEdit(t, s, e)
      : action === "code" ? codeEdit(t, s, e)
      : prefixEdit(t, s, e, action)
    apply(edit)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const m = e.metaKey || e.ctrlKey
    if (m && !e.altKey) {
      const k = e.key.toLowerCase()
      const map: Record<string, Parameters<typeof run>[0]> = { b: "bold", i: "italic", k: "link", e: "code" }
      if (map[k] && !e.shiftKey) {
        e.preventDefault()
        run(map[k]!)
        return
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !m && !e.nativeEvent.isComposing) {
      const ta = e.currentTarget
      if (ta.selectionStart !== ta.selectionEnd) return
      const edit = continueListEdit(ta.value, ta.selectionStart)
      if (edit) {
        e.preventDefault()
        apply(edit)
      }
    }
  }

  const words = countWords(text)
  const tools: { action: Parameters<typeof run>[0]; icon: React.ReactNode; label: string; shortcut?: string }[][] = [
    [{ action: "heading", icon: <Heading2 />, label: "Heading" }, { action: "bold", icon: <Bold />, label: "Bold", shortcut: \`\${mod}B\` }, { action: "italic", icon: <Italic />, label: "Italic", shortcut: \`\${mod}I\` }],
    [{ action: "link", icon: <Link />, label: "Link", shortcut: \`\${mod}K\` }, { action: "code", icon: <Code />, label: "Code", shortcut: \`\${mod}E\` }, { action: "quote", icon: <Quote />, label: "Quote" }],
    [{ action: "bullet", icon: <List />, label: "Bulleted list" }, { action: "ordered", icon: <ListOrdered />, label: "Numbered list" }],
  ]

  return (
    <div data-slot="markdown-editor" className={cn("flex w-full flex-col overflow-hidden rounded-xl border border-input bg-background shadow-xs transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30", className)}>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(k as "write" | "preview")} className="gap-0">
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-b bg-muted/30 pl-1 pr-1.5">
          <TabList aria-label="Editor mode" className="shrink-0 shadow-none">
            <Tab id="write">Write</Tab>
            <Tab id="preview">Preview</Tab>
          </TabList>
          <Toolbar aria-label="Formatting" variant="ghost" className={cn("ml-auto max-w-full flex-wrap justify-end gap-0.5 p-0 py-1 transition-opacity", tab === "preview" && "pointer-events-none opacity-40")}>
            {tools.map((group, gi) => (
              <React.Fragment key={gi}>
                {gi > 0 ? <ToolbarSeparator /> : null}
                {group.map((t) => (
                  <ToolbarButton key={t.action} tooltip={t.label} shortcut={t.shortcut} isDisabled={tab === "preview"} onPress={() => run(t.action)} className="h-7 min-w-7 px-1.5">
                    {t.icon}
                  </ToolbarButton>
                ))}
              </React.Fragment>
            ))}
          </Toolbar>
        </div>
        <TabPanel id="write" className="rounded-none data-[focus-visible]:ring-0">
          <TextArea
            ref={ref}
            aria-label={props["aria-label"] ?? "Markdown"}
            value={text}
            placeholder={placeholder}
            onChange={(e) => set(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck
            style={{ height }}
            className="block w-full resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-6 outline-none placeholder:text-muted-foreground/70"
          />
        </TabPanel>
        <TabPanel id="preview" className="rounded-none">
          <div style={{ height }} className="overflow-auto px-4 py-3">
            {text.trim() ? <Markdown size="sm">{text}</Markdown> : <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>}
          </div>
        </TabPanel>
      </Tabs>
      <div className="flex items-center justify-between gap-3 border-t bg-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground">
        <span className="tabular-nums" aria-live="polite">
          {words} {words === 1 ? "word" : "words"} · {text.length} characters · {Math.max(1, Math.round(words / 230))} min read
        </span>
        {footer ?? <span>Markdown supported</span>}
      </div>
    </div>
  )
}
`;export{e as default};