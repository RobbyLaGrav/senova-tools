// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Source-text parsing for the registry: reads meta objects, imports and exports without executing any file.

export interface ParsedMeta {
  title: string
  description: string
  category: string
  tags?: string[]
  agent?: string
  height?: number
  isNew?: boolean
}

/** Extract `export const meta = { ... }` and evaluate it as a plain literal. Returns null when absent or invalid. */
export function parseMeta(code: string): ParsedMeta | null {
  const start = code.search(/export const meta\s*(?::\s*Meta\s*)?=\s*\{/)
  if (start < 0) return null
  const open = code.indexOf("{", start)
  let depth = 0, i = open, quote: string | null = null
  for (; i < code.length; i++) {
    const ch = code[i]
    if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = null; continue }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch
    else if (ch === "{") depth++
    else if (ch === "}" && --depth === 0) break
  }
  const literal = code.slice(open, i + 1)
  try {
    const value = new Function(`return (${literal})`)() as ParsedMeta
    return value && typeof value.title === "string" && typeof value.description === "string" && typeof value.category === "string" ? value : null
  } catch {
    return null
  }
}

/** Module specifiers of every static import / re-export. */
export function parseImports(code: string): string[] {
  const out = new Set<string>()
  for (const m of code.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;"'`]*?from\s+["']([^"']+)["']/g)) out.add(m[1]!)
  for (const m of code.matchAll(/(?:^|\n)\s*import\s+["']([^"']+)["']/g)) out.add(m[1]!)
  return [...out]
}

/** Exported runtime values (functions, consts, classes, re-exports). Types are excluded. */
export function parseExports(code: string): string[] {
  const out = new Set<string>()
  for (const m of code.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) out.add(m[1]!)
  for (const m of code.matchAll(/export\s+\{([^}]+)\}/g)) {
    for (const part of m[1]!.split(",")) {
      const p = part.trim()
      if (!p || p.startsWith("type ")) continue
      const name = p.split(/\s+as\s+/).pop()!.trim()
      if (name && name !== "default") out.add(name)
    }
  }
  out.delete("meta")
  return [...out]
}

/** Exported type names (interfaces and type aliases). */
export function parseTypeExports(code: string): string[] {
  const out = new Set<string>()
  for (const m of code.matchAll(/export\s+(?:interface|type)\s+([A-Za-z_$][\w$]*)/g)) out.add(m[1]!)
  return [...out]
}

/** Remove the SPDX licence header block from the top of a file. */
export function stripHeader(code: string): string {
  return code.replace(/^\/\/ SPDX[^\n]*\n\/\/ Copyright[^\n]*\n(?:\/\/[^\n]*\n)*\n?/, "")
}

/** First line of the first JSDoc comment, used as a fallback description. */
export function firstDoc(code: string): string | null {
  const m = code.match(/\/\*\*\s*\n?\s*\*?\s*([^\n*][^\n]*)/)
  return m ? m[1]!.replace(/\*\/\s*$/, "").trim() : null
}

/** Each exported function/const/class with the first sentence of the JSDoc right above it ("" when none). */
export function parseExportDocs(code: string): { name: string; doc: string }[] {
  const docs = new Map<string, string>()
  for (const m of code.matchAll(/\/\*\*([\s\S]*?)\*\/\s*export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) {
    const text = m[1]!.split("\n").map((l) => l.replace(/^\s*\*\s?/, "").trim()).filter((l) => l && !l.startsWith("@")).join(" ")
    const first = text.match(/^(.+?[.!?])(\s|$)/)?.[1] ?? text
    docs.set(m[2]!, first.slice(0, 220))
  }
  // Re-exports: `export { ListBoxItem as SelectItem } from "@/components/ui/list-box"`.
  for (const m of code.matchAll(/export\s+\{([^}]+)\}\s+from\s+["']([^"']+)["']/g)) {
    const from = m[2]!.split("/").pop()!
    for (const part of m[1]!.split(",")) {
      const [orig, alias] = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/).map((x) => x.trim())
      const name = alias ?? orig
      if (name && !docs.has(name)) docs.set(name, alias ? `Same as ${orig} from ${from}.` : `Re-exported from ${from}.`)
    }
  }
  return parseExports(code).map((name) => ({ name, doc: docs.get(name) ?? "" }))
}
