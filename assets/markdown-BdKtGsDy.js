var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Prose, type ProseProps } from "@/components/ui/prose"
import { cn } from "@/lib/utils"

// ---------- inline ----------

const INLINE =
  /(\`+)([^\`]|[^\`][\\s\\S]*?[^\`])\\1(?!\`)|!?\\[([^\\]]+)\\]\\(\\s*((?:[^()\\s]|\\([^()\\s]*\\))+)(?:\\s+"([^"]*)")?\\s*\\)|\\*\\*(?=\\S)([\\s\\S]*?\\S)\\*\\*|__(?=\\S)([\\s\\S]*?\\S)__|~~(?=\\S)([\\s\\S]*?\\S)~~|\\*(?=[^\\s*])([\\s\\S]*?[^\\s*])\\*|(?<![\\p{L}\\p{N}])_(?=[^\\s_])([\\s\\S]*?[^\\s_])_(?![\\p{L}\\p{N}])|<((?:https?:\\/\\/|mailto:)[^>\\s]+)>|(\\\\[\\\\\`*_{}[\\]()#+\\-.!~>|])|( {2,}\\n)/u

/** Only allow http(s), mailto, tel and relative URLs. Anything else (javascript:, data:, vbscript:) is dropped. */
export function sanitizeUrl(url: string): string | undefined {
  const u = url.trim().replace(/[\\u0000-\\u001F\\u007F\\s]+/g, "")
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(u)
  if (!scheme) return u
  return /^(https?|mailto|tel)$/i.test(scheme[1]!) ? u : undefined
}

function inline(text: string, key = "i"): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let rest = text
  let n = 0
  while (rest) {
    const m = INLINE.exec(rest)
    if (!m) { out.push(rest); break }
    if (m.index > 0) out.push(rest.slice(0, m.index))
    const k = \`\${key}.\${n++}\`
    if (m[1]) out.push(<code key={k}>{m[2]!.replace(/^ (.*) $/, "$1")}</code>)
    else if (m[3] !== undefined) {
      const href = sanitizeUrl(m[4]!)
      const isImage = m[0].startsWith("!")
      if (isImage) {
        out.push(href ? <img key={k} src={href} alt={m[3]} title={m[5]} loading="lazy" /> : m[3])
      } else if (!href) out.push(<span key={k}>{inline(m[3], k)}</span>)
      else {
        const external = /^https?:/i.test(href)
        out.push(
          <a key={k} href={href} title={m[5]} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {inline(m[3], k)}
          </a>,
        )
      }
    } else if (m[6] !== undefined || m[7] !== undefined) out.push(<strong key={k}>{inline((m[6] ?? m[7])!, k)}</strong>)
    else if (m[8] !== undefined) out.push(<del key={k}>{inline(m[8], k)}</del>)
    else if (m[9] !== undefined || m[10] !== undefined) out.push(<em key={k}>{inline((m[9] ?? m[10])!, k)}</em>)
    else if (m[11] !== undefined) {
      const href = sanitizeUrl(m[11])
      out.push(href ? <a key={k} href={href} target="_blank" rel="noopener noreferrer">{m[11].replace(/^mailto:/, "")}</a> : m[11])
    } else if (m[12] !== undefined) out.push(m[12].slice(1))
    else if (m[13] !== undefined) out.push(<br key={k} />)
    rest = rest.slice(m.index + m[0].length)
  }
  return out
}

// ---------- blocks ----------

const FENCE = /^ {0,3}(\`{3,}|~{3,})\\s*([\\w+#.-]*)/
const HEADING = /^ {0,3}(#{1,6})\\s+(.*?)\\s*#*\\s*$/
const HR = /^ {0,3}([-*_])(?:\\s*\\1){2,}\\s*$/
const QUOTE = /^ {0,3}>\\s?/
const ITEM = /^(\\s*)([-*+]|\\d{1,9}[.)])\\s+(.*)$/
const TABLE_SEP = /^\\s*\\|?\\s*:?-+:?\\s*(\\|\\s*:?-+:?\\s*)*\\|?\\s*$/

const indentOf = (s: string) => s.match(/^\\s*/)![0].replace(/\\t/g, "    ").length
const cells = (row: string) => row.trim().replace(/^\\|/, "").replace(/\\|$/, "").split(/(?<!\\\\)\\|/).map((c) => c.trim())

function startsBlock(line: string, next?: string) {
  return FENCE.test(line) || HEADING.test(line) || HR.test(line) || QUOTE.test(line) || ITEM.test(line) || (line.includes("|") && next !== undefined && TABLE_SEP.test(next))
}

function blocks(lines: string[], key = "b"): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let i = 0
  let n = 0
  while (i < lines.length) {
    const line = lines[i]!
    const k = \`\${key}.\${n++}\`
    if (!line.trim()) { i++; n--; continue }

    const fence = FENCE.exec(line)
    if (fence) {
      const marker = fence[1]!
      const lang = fence[2] || undefined
      const body: string[] = []
      i++
      while (i < lines.length && !lines[i]!.trimStart().startsWith(marker)) body.push(lines[i++]!)
      i++
      out.push(
        <pre key={k} data-language={lang} className={lang ? "relative pt-8!" : "relative"}>
          {lang ? <span aria-hidden className="pointer-events-none absolute right-3 top-2 select-none font-sans text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground/70">{lang}</span> : null}
          <code className={lang ? \`language-\${lang}\` : undefined}>{body.join("\\n")}</code>
        </pre>,
      )
      continue
    }

    const h = HEADING.exec(line)
    if (h) {
      const Tag = \`h\${h[1]!.length}\` as "h1"
      out.push(<Tag key={k}>{inline(h[2]!, k)}</Tag>)
      i++
      continue
    }

    if (HR.test(line)) { out.push(<hr key={k} />); i++; continue }

    if (QUOTE.test(line)) {
      const body: string[] = []
      while (i < lines.length && lines[i]!.trim() && (QUOTE.test(lines[i]!) || !startsBlock(lines[i]!))) body.push(lines[i++]!.replace(QUOTE, ""))
      out.push(<blockquote key={k}>{blocks(body, k)}</blockquote>)
      continue
    }

    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]!)) {
      const head = cells(line)
      const aligns = cells(lines[i + 1]!).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : undefined))
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i]!.includes("|") && lines[i]!.trim()) rows.push(cells(lines[i++]!))
      out.push(
        <div key={k} className="overflow-x-auto">
          <table>
            <thead><tr>{head.map((c, j) => <th key={j} style={{ textAlign: aligns[j] }}>{inline(c, \`\${k}h\${j}\`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri}>{head.map((_, j) => <td key={j} style={{ textAlign: aligns[j] }}>{inline(r[j] ?? "", \`\${k}r\${ri}c\${j}\`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      )
      continue
    }

    const item = ITEM.exec(line)
    if (item) {
      const base = indentOf(item[1]!)
      const ordered = /\\d/.test(item[2]!)
      const start = ordered ? parseInt(item[2]!, 10) : undefined
      const items: { first: string; rest: string[] }[] = []
      while (i < lines.length) {
        const l = lines[i]!
        const m = ITEM.exec(l)
        if (m && indentOf(m[1]!) === base && /\\d/.test(m[2]!) === ordered) { items.push({ first: m[3]!, rest: [] }); i++; continue }
        if (!l.trim()) {
          // A blank line continues the list only if the next line is indented content or another item.
          const nx = lines[i + 1]
          if (nx !== undefined && (indentOf(nx) > base || (ITEM.test(nx) && indentOf(nx) === base))) { items[items.length - 1]!.rest.push(""); i++; continue }
          break
        }
        if (indentOf(l) > base) { items[items.length - 1]!.rest.push(l.slice(Math.min(indentOf(l), base + 2))); i++; continue }
        if (!startsBlock(l)) { items[items.length - 1]!.first += " " + l.trim(); i++; continue }
        break
      }
      const Tag = ordered ? "ol" : "ul"
      const hasTasks = items.some((it) => /^\\[[ xX]\\]\\s/.test(it.first))
      out.push(
        <Tag key={k} start={start !== 1 ? start : undefined} className={hasTasks ? "list-none! pl-1!" : undefined}>
          {items.map((it, j) => {
            const task = /^\\[([ xX])\\]\\s+(.*)$/.exec(it.first)
            const ik = \`\${k}.\${j}\`
            return (
              <li key={j} className={task ? "flex items-start gap-2 pl-0!" : undefined}>
                {task ? (
                  <>
                    <input type="checkbox" checked={task[1] !== " "} readOnly disabled aria-label={task[2]} className="mt-[0.45em] size-3.5 shrink-0 accent-[var(--primary)]" />
                    <span className={cn(task[1] !== " " && "text-muted-foreground line-through")}>{inline(task[2]!, ik)}</span>
                  </>
                ) : (
                  inline(it.first, ik)
                )}
                {it.rest.length ? blocks(it.rest, ik) : null}
              </li>
            )
          })}
        </Tag>,
      )
      continue
    }

    // paragraph
    const para: string[] = []
    while (i < lines.length && lines[i]!.trim() && !(para.length && startsBlock(lines[i]!, lines[i + 1]))) para.push(lines[i++]!)
    out.push(<p key={k}>{inline(para.map((p, j) => (j < para.length - 1 && / {2,}$/.test(p) ? p.replace(/\\s+$/, "") + "  \\n" : p.trim())).join(" ").replace(/  \\n /g, "  \\n"), k)}</p>)
  }
  return out
}

/** Parse markdown into React elements (no HTML strings, no dangerouslySetInnerHTML). */
export function renderMarkdown(source: string): React.ReactNode[] {
  return blocks(source.replace(/\\r\\n?/g, "\\n").split("\\n"))
}

export interface MarkdownProps extends Omit<ProseProps, "children"> {
  /** The markdown source. */
  children: string
}

/**
 * A tiny, safe markdown renderer for chat replies, changelogs and user content. Builds React elements directly, so
 * raw HTML is shown as text and unsafe link schemes are dropped. Supports headings, emphasis, links, images, code,
 * fences, nested and task lists, blockquotes, tables and rules. Styled by Prose; pass \`size\` to scale.
 */
export function Markdown({ children, className, ...props }: MarkdownProps) {
  const nodes = React.useMemo(() => renderMarkdown(children ?? ""), [children])
  return <Prose data-slot="markdown" className={className} {...props}>{nodes}</Prose>
}
`;export{e as default};