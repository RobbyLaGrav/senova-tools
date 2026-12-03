var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { parseDate } from "@internationalized/date"
import { Brackets, Plus, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { NumberField } from "@/components/ui/number-field"
import { DateField } from "@/components/ui/date-field"

export type QueryFieldType = "text" | "number" | "date" | "select"

export interface QueryField {
  id: string
  label: string
  type: QueryFieldType
  /** Choices for "select" fields. */
  options?: { id: string; label: string }[]
  /** Number format for "number" fields (currency, units). */
  format?: Intl.NumberFormatOptions
}

export type QueryValue = string | number | null

export interface QueryRule {
  id: string
  kind: "rule"
  field: string
  operator: string
  value?: QueryValue
  /** Upper bound for "between". */
  value2?: QueryValue
}

export interface QueryGroup {
  id: string
  kind: "group"
  combinator: "and" | "or"
  rules: (QueryRule | QueryGroup)[]
}

/** Operators per field type, with the words used in the summary. */
export const QUERY_OPERATORS: Record<QueryFieldType, { id: string; label: string; arity: 0 | 1 | 2 }[]> = {
  text: [
    { id: "contains", label: "contains", arity: 1 },
    { id: "not_contains", label: "does not contain", arity: 1 },
    { id: "is", label: "is", arity: 1 },
    { id: "is_not", label: "is not", arity: 1 },
    { id: "starts_with", label: "starts with", arity: 1 },
    { id: "empty", label: "is empty", arity: 0 },
    { id: "not_empty", label: "is not empty", arity: 0 },
  ],
  number: [
    { id: "eq", label: "=", arity: 1 },
    { id: "neq", label: "≠", arity: 1 },
    { id: "gt", label: ">", arity: 1 },
    { id: "gte", label: "≥", arity: 1 },
    { id: "lt", label: "<", arity: 1 },
    { id: "lte", label: "≤", arity: 1 },
    { id: "between", label: "is between", arity: 2 },
  ],
  date: [
    { id: "on", label: "is on", arity: 1 },
    { id: "before", label: "is before", arity: 1 },
    { id: "after", label: "is after", arity: 1 },
    { id: "between", label: "is between", arity: 2 },
  ],
  select: [
    { id: "is", label: "is", arity: 1 },
    { id: "is_not", label: "is not", arity: 1 },
  ],
}

const uid = () => Math.random().toString(36).slice(2, 9)
const opOf = (f: QueryField | undefined, op: string) => (f ? QUERY_OPERATORS[f.type].find((o) => o.id === op) : undefined)
const filled = (v: QueryValue | undefined) => v !== undefined && v !== null && v !== "" && !(typeof v === "number" && Number.isNaN(v))
const complete = (r: QueryRule, f?: QueryField) => {
  const op = opOf(f, r.operator)
  if (!op) return false
  return op.arity === 0 || (filled(r.value) && (op.arity === 1 || filled(r.value2)))
}

/** A new empty rule for a field, with that type's first operator. */
export function createRule(field: QueryField): QueryRule {
  return { id: uid(), kind: "rule", field: field.id, operator: QUERY_OPERATORS[field.type][0]!.id, value: null }
}

function testRule(rec: Record<string, unknown>, r: QueryRule, f: QueryField) {
  const raw = rec[r.field]
  const v = r.value
  if (f.type === "number") {
    const n = Number(raw), a = Number(v), b = Number(r.value2)
    return { eq: n === a, neq: n !== a, gt: n > a, gte: n >= a, lt: n < a, lte: n <= a, between: n >= Math.min(a, b) && n <= Math.max(a, b) }[r.operator] ?? true
  }
  if (f.type === "date") {
    const d = String(raw ?? "").slice(0, 10), a = String(v), b = String(r.value2)
    return { on: d === a, before: d < a, after: d > a, between: d >= (a < b ? a : b) && d <= (a < b ? b : a) }[r.operator] ?? true
  }
  const s = String(raw ?? "").toLowerCase(), q = String(v ?? "").toLowerCase()
  return {
    contains: s.includes(q), not_contains: !s.includes(q), is: s === q, is_not: s !== q,
    starts_with: s.startsWith(q), empty: s === "", not_empty: s !== "",
  }[r.operator] ?? true
}

/** Does a record match the query? Incomplete rules are ignored, and an empty group matches everything. */
export function matchesQuery(rec: Record<string, unknown>, group: QueryGroup, fields: QueryField[]): boolean {
  const parts = group.rules
    .map((r) => {
      if (r.kind === "group") return r.rules.length ? matchesQuery(rec, r, fields) : null
      const f = fields.find((x) => x.id === r.field)
      return f && complete(r, f) ? testRule(rec, r, f) : null
    })
    .filter((x): x is boolean => x !== null)
  if (!parts.length) return true
  return group.combinator === "and" ? parts.every(Boolean) : parts.some(Boolean)
}

function displayValue(v: QueryValue | undefined, f: QueryField) {
  if (f.type === "select") return f.options?.find((o) => o.id === v)?.label ?? String(v)
  if (f.type === "number") return new Intl.NumberFormat("en-US", f.format).format(Number(v))
  if (f.type === "date") return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(\`\${v}T12:00:00Z\`))
  return \`“\${v}”\`
}

/** A plain-text summary such as \`Service is Deep clean and (City is Austin or Value > $500)\`. */
export function summarizeQuery(group: QueryGroup, fields: QueryField[], nested = false): string {
  const parts = group.rules
    .map((r) => {
      if (r.kind === "group") { const s = summarizeQuery(r, fields, true); return s || null }
      const f = fields.find((x) => x.id === r.field)
      if (!f || !complete(r, f)) return null
      const op = opOf(f, r.operator)!
      if (op.arity === 0) return \`\${f.label} \${op.label}\`
      if (op.arity === 2) return \`\${f.label} \${op.label} \${displayValue(r.value, f)} and \${displayValue(r.value2, f)}\`
      return \`\${f.label} \${op.label} \${displayValue(r.value, f)}\`
    })
    .filter(Boolean) as string[]
  const s = parts.join(\` \${group.combinator} \`)
  return nested && parts.length > 1 ? \`(\${s})\` : s
}

export interface QueryBuilderProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  fields: QueryField[]
  value?: QueryGroup
  defaultValue?: QueryGroup
  onChange?: (query: QueryGroup) => void
  /** Show the plain-language summary under the rules. Default true. */
  showSummary?: boolean
}

const removeBtn = cn(
  "flex size-9 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors [&_svg]:size-4",
  "data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
)

function ValueInput({ field, value, onChange, label }: { field: QueryField; value: QueryValue | undefined; onChange: (v: QueryValue) => void; label: string }) {
  if (field.type === "select") {
    return (
      <Select aria-label={label} placeholder="Choose…" selectedKey={(value as string) ?? null} onSelectionChange={(k) => onChange(k as string)} className="min-w-[min(9rem,100%)] flex-1">
        {field.options?.map((o) => <SelectItem key={o.id} id={o.id}>{o.label}</SelectItem>)}
      </Select>
    )
  }
  if (field.type === "number") {
    return <NumberField aria-label={label} variant="stacked" value={typeof value === "number" ? value : NaN} onChange={(n) => onChange(n)} formatOptions={field.format} placeholder="0" className="w-32 max-w-full" />
  }
  if (field.type === "date") {
    let parsed = null
    try { parsed = value ? parseDate(String(value)) : null } catch { parsed = null }
    return <DateField aria-label={label} value={parsed} onChange={(d) => onChange(d ? d.toString() : null)} className="w-36 max-w-full" />
  }
  return <TextField aria-label={label} value={(value as string) ?? ""} onChange={(t) => onChange(t)} placeholder="Value" className="min-w-[min(9rem,100%)] flex-1" />
}

function RuleRow({ rule, fields, onChange, onRemove }: { rule: QueryRule; fields: QueryField[]; onChange: (r: QueryRule) => void; onRemove: () => void }) {
  const field = fields.find((f) => f.id === rule.field) ?? fields[0]!
  const op = opOf(field, rule.operator) ?? QUERY_OPERATORS[field.type][0]!
  return (
    // The remove button sits outside the wrapping controls so it stays on the first line instead of dropping onto a line of its own.
    <div className="flex min-w-0 flex-1 items-start gap-2">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <Select
          aria-label="Field"
          selectedKey={field.id}
          onSelectionChange={(k) => { const f = fields.find((x) => x.id === k); if (f && f.id !== field.id) onChange({ ...createRule(f), id: rule.id }) }}
          className="w-40 max-w-full [&_button]:font-medium"
        >
          {fields.map((f) => <SelectItem key={f.id} id={f.id}>{f.label}</SelectItem>)}
        </Select>
        <Select aria-label="Operator" selectedKey={op.id} onSelectionChange={(k) => onChange({ ...rule, operator: String(k), ...(opOf(field, String(k))?.arity === 0 ? { value: null, value2: null } : {}) })} className="w-36 max-w-full">
          {QUERY_OPERATORS[field.type].map((o) => <SelectItem key={o.id} id={o.id}>{o.label}</SelectItem>)}
        </Select>
        {op.arity >= 1 ? <ValueInput field={field} label={\`\${field.label} value\`} value={rule.value} onChange={(value) => onChange({ ...rule, value })} /> : null}
        {op.arity === 2 ? (
          <>
            <span className="text-xs text-muted-foreground">and</span>
            <ValueInput field={field} label={\`\${field.label} upper value\`} value={rule.value2} onChange={(value2) => onChange({ ...rule, value2 })} />
          </>
        ) : null}
      </div>
      <AriaButton aria-label={\`Remove \${field.label} filter\`} onPress={onRemove} className={removeBtn}><X /></AriaButton>
    </div>
  )
}

function Conjunction({ index, group, onChange }: { index: number; group: QueryGroup; onChange: (g: QueryGroup) => void }) {
  if (index === 0) return <span className="w-16 shrink-0 pt-2.5 text-right text-xs font-medium text-muted-foreground">Where</span>
  if (index === 1) {
    return (
      <Select aria-label="Match" selectedKey={group.combinator} onSelectionChange={(k) => onChange({ ...group, combinator: k as "and" | "or" })} className="w-16 shrink-0 [&_button]:px-2 [&_button]:text-xs [&_button]:font-semibold">
        <SelectItem id="and">and</SelectItem>
        <SelectItem id="or">or</SelectItem>
      </Select>
    )
  }
  return <span className="w-16 shrink-0 pt-2.5 text-right text-xs font-semibold text-muted-foreground">{group.combinator}</span>
}

function GroupEditor({ group, fields, onChange, depth, onRemove }: { group: QueryGroup; fields: QueryField[]; onChange: (g: QueryGroup) => void; depth: number; onRemove?: () => void }) {
  const set = (i: number, r: QueryRule | QueryGroup) => onChange({ ...group, rules: group.rules.map((x, j) => (j === i ? r : x)) })
  const remove = (i: number) => onChange({ ...group, rules: group.rules.filter((_, j) => j !== i) })
  return (
    <div className={cn("flex flex-col gap-2", depth > 0 && "min-w-0 flex-1 rounded-xl border border-dashed bg-muted/30 p-2.5")}>
      {depth > 0 ? (
        <div className="flex items-center justify-between pl-1">
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Brackets className="size-3.5" /> Group · {group.combinator === "and" ? "all of" : "any of"}</span>
          {onRemove ? <AriaButton aria-label="Remove group" onPress={onRemove} className={cn(removeBtn, "size-7")}><X /></AriaButton> : null}
        </div>
      ) : null}
      {group.rules.length === 0 ? <p className="px-2 py-3 text-sm text-muted-foreground">No filters yet. Everything is shown.</p> : null}
      {group.rules.map((r, i) => (
        <div key={r.id} className="flex items-start gap-2 animate-fade-in">
          <Conjunction index={i} group={group} onChange={onChange} />
          {r.kind === "group" ? (
            <GroupEditor group={r} fields={fields} depth={depth + 1} onChange={(g) => set(i, g)} onRemove={() => remove(i)} />
          ) : (
            <RuleRow rule={r} fields={fields} onChange={(x) => set(i, x)} onRemove={() => remove(i)} />
          )}
        </div>
      ))}
      <div className={cn("flex gap-1", depth === 0 ? "pl-[4.5rem]" : "pl-1")}>
        <Button size="xs" variant="ghost" onPress={() => onChange({ ...group, rules: [...group.rules, createRule(fields[0]!)] })}><Plus /> Add filter</Button>
        {depth === 0 ? (
          <Button
            size="xs"
            variant="ghost"
            onPress={() => onChange({ ...group, rules: [...group.rules, { id: uid(), kind: "group", combinator: group.combinator === "and" ? "or" : "and", rules: [createRule(fields[0]!), createRule(fields[0]!)] }] })}
          >
            <Brackets /> Add group
          </Button>
        ) : null}
      </div>
    </div>
  )
}

/**
 * A filter rule builder: rows of field / operator / value with inputs that match the field type (text, number, date,
 * select), AND/OR matching, groups nested one level, and a plain-language summary. Evaluate records with
 * \`matchesQuery(record, query, fields)\` and describe them with \`summarizeQuery\`.
 */
export function QueryBuilder({ fields, value, defaultValue, onChange, showSummary = true, className, ...props }: QueryBuilderProps) {
  const [inner, setInner] = React.useState<QueryGroup>(defaultValue ?? { id: "root", kind: "group", combinator: "and", rules: [] })
  const query = value ?? inner
  const commit = (q: QueryGroup) => {
    if (value === undefined) setInner(q)
    onChange?.(q)
  }
  const summary = summarizeQuery(query, fields)
  return (
    <div role="group" aria-label="Filters" className={cn("flex w-full flex-col gap-3", className)} {...props}>
      <GroupEditor group={query} fields={fields} depth={0} onChange={commit} />
      {showSummary ? (
        <p aria-live="polite" className="rounded-lg bg-muted/50 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">Showing records where </span>
          {summary || "anything (no complete filters)"}
        </p>
      ) : null}
      {query.rules.length ? (
        <div className="-mt-1 flex justify-end">
          <Button size="xs" variant="link" onPress={() => commit({ ...query, rules: [] })}>Clear all filters</Button>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};