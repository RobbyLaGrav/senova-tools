var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete,
  Button as AriaButton,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  RadioButton,
  RadioField,
  RadioGroup,
  SearchField,
  ToggleButton,
  Toolbar,
  type Key,
} from "react-aria-components"
import { useId } from "react-aria"
import { Clock, Search, SearchX, X, type Icon } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface MobileSearchItem {
  id: string
  /** The scope id this result belongs to (e.g. "bookings"). */
  scope: string
  title: string
  subtitle?: string
  /** Short text on the right (a time, a price, a status). */
  meta?: React.ReactNode
  /** Avatar or icon tile on the left. */
  leading?: React.ReactNode
  /** Extra words that should match but aren't shown (e.g. a street name, a phone number). */
  keywords?: string[]
}

export interface MobileSearchScope {
  id: string
  label: string
}

export interface MobileSearchFilter<T extends MobileSearchItem = MobileSearchItem> {
  id: string
  label: string
  icon?: Icon
  /** Keep items this returns true for. Several filters on means all must pass. */
  test: (item: T) => boolean
}

/** Folds case and accents one character at a time, so indexes still line up with the original text for highlighting. */
const fold = (s: string) => Array.from(s, (c) => (c.normalize("NFD")[0] ?? c).toLowerCase()).join("")
const tokensOf = (q: string) => fold(q).split(/\\s+/).filter(Boolean)

/**
 * Filter and rank items for a query: every word must appear in the title, subtitle or keywords; titles that start with
 * the query rank first, then word starts, then anything else.
 */
export function searchItems<T extends MobileSearchItem>(items: T[], query: string): T[] {
  const tokens = tokensOf(query)
  if (!tokens.length) return items
  const q = tokens.join(" ")
  const ranked: { item: T; rank: number; i: number }[] = []
  items.forEach((item, i) => {
    const title = fold(item.title)
    const hay = [title, fold(item.subtitle ?? ""), ...(item.keywords ?? []).map(fold)].join(" \\u0000 ")
    if (!tokens.every((t) => hay.includes(t))) return
    const rank = title.startsWith(q) ? 0 : new RegExp(\`(^|\\\\s)\${q.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")}\`).test(title) ? 1 : tokens.every((t) => title.includes(t)) ? 2 : 3
    ranked.push({ item, rank, i })
  })
  return ranked.sort((a, b) => a.rank - b.rank || a.i - b.i).map((r) => r.item)
}

/** Wraps every match of the query's words in <mark>. */
export function Highlight({ text, query, className }: { text: string; query: string; className?: string }) {
  const tokens = tokensOf(query)
  if (!tokens.length) return <>{text}</>
  const folded = fold(text)
  const hit = new Array<boolean>(text.length).fill(false)
  for (const t of tokens) {
    let at = folded.indexOf(t)
    while (at !== -1) {
      for (let k = at; k < at + t.length; k++) hit[k] = true
      at = folded.indexOf(t, at + t.length)
    }
  }
  const parts: React.ReactNode[] = []
  let start = 0
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || hit[i] !== hit[start]) {
      const chunk = text.slice(start, i)
      parts.push(hit[start] ? <mark key={start} className={cn("rounded-[3px] bg-primary/15 px-px font-semibold text-foreground", className)}>{chunk}</mark> : chunk)
      start = i
    }
  }
  return <>{parts}</>
}

export interface MobileSearchProps<T extends MobileSearchItem = MobileSearchItem> extends Omit<React.ComponentProps<"div">, "title"> {
  items: T[]
  /** Scope chips after "All". Results are grouped in this order. */
  scopes: MobileSearchScope[]
  /** Label of the everything scope. Default "All". */
  allLabel?: string
  /** Large title above the field; it folds away while searching. */
  title?: React.ReactNode
  placeholder?: string
  /** Recent searches (controlled). */
  recent?: string[]
  defaultRecent?: string[]
  onRecentChange?: (recent: string[]) => void
  /** Tappable ideas for the empty state and the start screen. */
  suggestions?: string[]
  /** Quick filters in the accessory row above the bottom edge while searching. */
  filters?: MobileSearchFilter<T>[]
  /** Called when a result is opened (tap, or Enter on the highlighted one). The query is saved to recents first. */
  onOpen?: (item: T, query: string) => void
  /** Called on Cancel or Esc. */
  onCancel?: () => void
  /** Max recent searches kept. Default 8. */
  maxRecent?: number
  /** Class for the quick-filter row, e.g. extra bottom padding above a home indicator. */
  accessoryClassName?: string
}

/**
 * A phone search screen: a field that makes room for Cancel when focused, scope chips, recent searches (remove one or
 * clear all with undo), live results grouped by scope with matches highlighted, an empty state with suggestions and a
 * quick-filter row above the bottom edge. Arrow keys move through results, Enter opens, Esc cancels.
 */
export function MobileSearch<T extends MobileSearchItem>({
  items,
  scopes,
  allLabel = "All",
  title = "Search",
  placeholder = "Search",
  recent: recentProp,
  defaultRecent = [],
  onRecentChange,
  suggestions = [],
  filters = [],
  onOpen,
  onCancel,
  maxRecent = 8,
  accessoryClassName,
  className,
  ...props
}: MobileSearchProps<T>) {
  const [recentState, setRecentState] = React.useState(defaultRecent)
  const recent = recentProp ?? recentState
  const setRecent = (r: string[]) => {
    if (recentProp === undefined) setRecentState(r)
    onRecentChange?.(r)
  }
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(false)
  const [scope, setScope] = React.useState<string>("all")
  const [on, setOn] = React.useState<Set<Key>>(new Set())
  const [cleared, setCleared] = React.useState<string[] | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const recentId = useId()
  const suggestId = useId()

  const trimmed = query.trim()
  const searching = trimmed.length > 0 || on.size > 0
  const filtered = React.useMemo(() => {
    const tests = filters.filter((f) => on.has(f.id))
    return searchItems(items, trimmed).filter((it) => tests.every((f) => f.test(it)))
  }, [items, trimmed, filters, on])
  const counts = React.useMemo(() => {
    const c: Record<string, number> = {}
    for (const it of filtered) c[it.scope] = (c[it.scope] ?? 0) + 1
    return c
  }, [filtered])
  const results = scope === "all" ? filtered : filtered.filter((it) => it.scope === scope)
  const groups = scopes.map((s) => ({ ...s, items: results.filter((it) => it.scope === s.id) })).filter((g) => g.items.length)

  const remember = (q: string) => {
    const t = q.trim()
    if (!t) return
    setRecent([t, ...recent.filter((r) => fold(r) !== fold(t))].slice(0, maxRecent))
    setCleared(null)
  }
  const fill = (q: string) => {
    setQuery(q)
    setActive(true)
    inputRef.current?.focus()
  }
  const cancel = () => {
    setQuery("")
    setOn(new Set())
    setScope("all")
    setActive(false)
    inputRef.current?.blur()
    onCancel?.()
  }
  const open = (id: Key) => {
    const item = results.find((it) => it.id === id)
    if (!item) return
    remember(trimmed)
    onOpen?.(item, trimmed)
  }

  const scopeLabel = (id: string) => (id === "all" ? allLabel : (scopes.find((s) => s.id === id)?.label ?? id))
  const summary = searching
    ? results.length
      ? \`\${results.length} \${results.length === 1 ? "result" : "results"}\${scope !== "all" ? \` in \${scopeLabel(scope)}\` : ""}\`
      : "No results"
    : ""

  return (
    <div {...props} className={cn("relative flex h-full min-h-0 flex-col bg-background text-foreground", className)}>
      <Autocomplete inputValue={query} onInputChange={setQuery}>
        <div className="shrink-0 px-4">
          <div aria-hidden={active || undefined} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out-expo", active ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100")}>
            <div className="overflow-hidden">
              <h2 className="pb-2 pt-1 text-[28px] font-bold leading-tight tracking-tight">{title}</h2>
            </div>
          </div>

          <div className="flex items-center">
            <SearchField
              aria-label={typeof title === "string" ? title : "Search"}
              onSubmit={remember}
              onKeyDown={(e) => {
                if (e.key === "Escape") cancel()
                else e.continuePropagation()
              }}
              className="group min-w-0 flex-1"
            >
              <div className="flex h-10 items-center gap-2 rounded-xl bg-muted px-3 transition-[box-shadow] focus-within:ring-[3px] focus-within:ring-ring/40">
                <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <Input
                  ref={inputRef}
                  placeholder={placeholder}
                  onFocus={() => setActive(true)}
                  className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
                />
                <AriaButton aria-label="Clear search" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted-foreground/40 text-background outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring group-data-[empty]:hidden">
                  <X aria-hidden className="size-3" strokeWidth={2.5} />
                </AriaButton>
              </div>
            </SearchField>
            <div inert={!active} className={cn("overflow-hidden transition-[max-width,opacity,margin] duration-300 ease-out-expo", active ? "ml-2 max-w-24 opacity-100" : "ml-0 max-w-0 opacity-0")}>
              <AriaButton onPress={cancel} className="h-10 whitespace-nowrap rounded-lg px-1 text-[15px] font-medium text-primary outline-none data-[pressed]:opacity-60 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                Cancel
              </AriaButton>
            </div>
          </div>

          <RadioGroup
            aria-label="Search in"
            orientation="horizontal"
            value={scope}
            onChange={setScope}
            className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[{ id: "all", label: allLabel }, ...scopes].map((s) => {
              const n = s.id === "all" ? filtered.length : (counts[s.id] ?? 0)
              return (
                <RadioField key={s.id} value={s.id} className="shrink-0">
                  <RadioButton
                    className={cn(
                      "flex h-8 cursor-default items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium outline-none transition-[background-color,border-color,color,transform] duration-150",
                      "data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                      "data-[selected]:border-foreground data-[selected]:bg-foreground data-[selected]:text-background",
                    )}
                  >
                    {s.label}
                    {searching ? <span className="text-[11px] tabular-nums opacity-60"><span className="sr-only">, </span>{n}<span className="sr-only"> results</span></span> : null}
                  </RadioButton>
                </RadioField>
              )
            })}
          </RadioGroup>
        </div>

        <p aria-live="polite" className="sr-only">{summary}</p>

        {searching ? (
          results.length ? (
            <ListBox
              aria-label={\`Results\${scope !== "all" ? \` in \${scopeLabel(scope)}\` : ""}\`}
              onAction={open}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3 outline-none"
            >
              {groups.map((g) => (
                <ListBoxSection key={g.id} id={g.id} className="pb-1">
                  <Header className="flex items-baseline justify-between px-2 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {g.label}
                    <span className="font-normal normal-case tracking-normal tabular-nums">{g.items.length}</span>
                  </Header>
                  {g.items.map((it) => (
                    <ListBoxItem
                      key={it.id}
                      id={it.id}
                      textValue={it.title}
                      className="flex cursor-default items-center gap-3 rounded-xl px-2 py-2 outline-none transition-colors data-[hovered]:bg-accent/60 data-[focused]:bg-accent data-[pressed]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      {it.leading ? <span className="shrink-0">{it.leading}</span> : null}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium leading-snug"><Highlight text={it.title} query={trimmed} /></span>
                        {it.subtitle ? <span className="block truncate text-[12.5px] leading-snug text-muted-foreground"><Highlight text={it.subtitle} query={trimmed} className="font-medium" /></span> : null}
                      </span>
                      {it.meta ? <span className="shrink-0 text-[11.5px] tabular-nums text-muted-foreground">{it.meta}</span> : null}
                    </ListBoxItem>
                  ))}
                </ListBoxSection>
              ))}
            </ListBox>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6 pt-8 text-center">
              <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <SearchX className="size-6" />
              </span>
              <p className="mt-3 text-[15px] font-semibold">
                {trimmed ? <>No results for “{trimmed}”{scope !== "all" ? \` in \${scopeLabel(scope)}\` : ""}</> : "Nothing matches these filters"}
              </p>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {scope !== "all" || on.size ? "Try a wider search." : "Check the spelling, or try one of these."}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {scope !== "all" ? <Chip onPress={() => setScope("all")}>Search everything</Chip> : null}
                {on.size ? <Chip onPress={() => setOn(new Set())}>Clear filters</Chip> : null}
                {scope === "all" && !on.size ? suggestions.slice(0, 4).map((s) => <Chip key={s} onPress={() => fill(s)}>{s}</Chip>) : null}
              </div>
            </div>
          )
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
            {recent.length ? (
              <section aria-labelledby={recentId} className="pt-1">
                <div className="flex items-center justify-between">
                  <h3 id={recentId} className="text-[15px] font-semibold tracking-tight">Recent</h3>
                  <AriaButton
                    onPress={() => {
                      setCleared(recent)
                      setRecent([])
                    }}
                    className="rounded-md px-1 text-[13px] font-medium text-primary outline-none data-[pressed]:opacity-60 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                  >
                    Clear all
                  </AriaButton>
                </div>
                <ul className="mt-1 divide-y">
                  {recent.map((r) => (
                    <li key={r} className="flex items-center gap-1">
                      <AriaButton onPress={() => fill(r)} className="flex min-w-0 flex-1 cursor-default items-center gap-3 rounded-lg py-2.5 text-left text-[14px] outline-none data-[pressed]:opacity-60 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                        <Clock aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{r}</span>
                      </AriaButton>
                      <AriaButton
                        aria-label={\`Remove “\${r}” from recent searches\`}
                        onPress={() => setRecent(recent.filter((x) => x !== r))}
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none data-[hovered]:bg-accent data-[pressed]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                      >
                        <X aria-hidden className="size-4" />
                      </AriaButton>
                    </li>
                  ))}
                </ul>
              </section>
            ) : cleared ? (
              <div role="status" className="mt-1 flex items-center justify-between gap-3 rounded-xl bg-muted px-3 py-2.5 text-[13px]">
                <span>Recent searches cleared</span>
                <AriaButton
                  onPress={() => {
                    setRecent(cleared)
                    setCleared(null)
                  }}
                  className="rounded-md px-1 font-medium text-primary outline-none data-[pressed]:opacity-60 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                >
                  Undo
                </AriaButton>
              </div>
            ) : null}
            {suggestions.length ? (
              <section aria-labelledby={suggestId} className="pt-5">
                <h3 id={suggestId} className="text-[15px] font-semibold tracking-tight">Try searching for</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {suggestions.map((s) => <Chip key={s} onPress={() => fill(s)}>{s}</Chip>)}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </Autocomplete>

      {filters.length ? (
        <div
          inert={!active}
          className={cn(
            "shrink-0 overflow-hidden border-t bg-muted/70 backdrop-blur transition-[max-height,opacity] duration-300 ease-out-expo",
            active ? "max-h-24 opacity-100" : "max-h-0 border-transparent opacity-0",
            accessoryClassName,
          )}
        >
          <Toolbar aria-label="Quick filters" className="flex gap-1.5 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <ToggleButton
                key={f.id}
                isSelected={on.has(f.id)}
                onChange={(sel) =>
                  setOn((cur) => {
                    const n = new Set(cur)
                    if (sel) n.add(f.id)
                    else n.delete(f.id)
                    return n
                  })
                }
                className={cn(
                  "flex h-8 shrink-0 cursor-default items-center gap-1.5 rounded-lg bg-background px-2.5 text-[13px] font-medium shadow-xs outline-none ring-1 ring-border transition-[background-color,color,transform] duration-150",
                  "data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                  "data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:ring-primary",
                  "[&_svg]:size-3.5",
                )}
              >
                {f.icon ? <f.icon aria-hidden /> : null}
                {f.label}
              </ToggleButton>
            ))}
          </Toolbar>
        </div>
      ) : null}
    </div>
  )
}

function Chip({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  return (
    <AriaButton
      onPress={onPress}
      className="h-8 cursor-default rounded-full border bg-background px-3 text-[13px] font-medium outline-none transition-[background-color,transform] data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
    >
      {children}
    </AriaButton>
  )
}
`;export{e as default};