var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Autocomplete, ListBox, ListBoxItem, TextArea, TextField, type Key } from "react-aria-components"
import { cn } from "@/lib/utils"
import { FieldDescription, Label, inputStyles } from "@/components/ui/field"
import { Avatar } from "@/components/ui/avatar"
import { itemStyles } from "@/components/ui/list-box"

export interface MentionPerson {
  id: string
  name: string
  /** Handle shown after the name and used for matching, e.g. "maya". */
  handle?: string
  /** Secondary line, e.g. job title. */
  description?: string
  avatar?: string
}

export interface MentionTextareaProps {
  people: MentionPerson[]
  label?: React.ReactNode
  description?: React.ReactNode
  placeholder?: string
  value?: string
  defaultValue?: string
  /** Called with the text and the people currently mentioned in it. */
  onChange?: (text: string, mentioned: MentionPerson[]) => void
  /** Character that opens suggestions. */
  trigger?: string
  /** Maximum suggestions shown. */
  maxSuggestions?: number
  rows?: number
  className?: string
  "aria-label"?: string
}

const NAV_KEYS = new Set(["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"])

/** Pixel position of the caret inside a textarea, via a mirrored element. */
function caretCoords(el: HTMLTextAreaElement, pos: number) {
  const div = document.createElement("div")
  const cs = window.getComputedStyle(el)
  for (const p of ["boxSizing", "width", "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderLeftWidth", "borderRightWidth", "textTransform", "wordSpacing", "tabSize"] as const) {
    div.style[p] = cs[p]
  }
  div.style.position = "absolute"
  div.style.visibility = "hidden"
  div.style.whiteSpace = "pre-wrap"
  div.style.overflowWrap = "break-word"
  div.textContent = el.value.slice(0, pos)
  const span = document.createElement("span")
  span.textContent = el.value.slice(pos) || "."
  div.appendChild(span)
  document.body.appendChild(div)
  const top = span.offsetTop + parseFloat(cs.lineHeight || "20") - el.scrollTop
  const left = span.offsetLeft
  div.remove()
  return { top, left }
}

/**
 * A textarea that opens an @mention suggestion list of people as you type; Enter or click inserts "@Name".
 * Suggestions use React Aria Autocomplete (virtual focus: arrow keys move, Enter picks, Escape dismisses).
 */
export function MentionTextarea({ people, label, description, placeholder, value, defaultValue = "", onChange, trigger = "@", maxSuggestions = 6, rows = 4, className, ...props }: MentionTextareaProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const text = value ?? internal
  const [mention, setMention] = React.useState<{ start: number; query: string } | null>(null)
  const [coords, setCoords] = React.useState({ top: 0, left: 0 })
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const listId = React.useId()

  const matches = React.useMemo(() => {
    if (!mention) return []
    const q = mention.query.toLowerCase()
    return people.filter((p) => p.name.toLowerCase().split(/\\s+/).some((w) => w.startsWith(q)) || p.name.toLowerCase().startsWith(q) || p.handle?.toLowerCase().startsWith(q)).slice(0, maxSuggestions)
  }, [mention, people, maxSuggestions])
  const [focused, setFocused] = React.useState(false)
  const open = focused && !!mention && matches.length > 0
  const openRef = React.useRef(open)
  openRef.current = open

  const mentionedIn = (t: string) => people.filter((p) => t.includes(\`\${trigger}\${p.name}\`))

  const detect = (el: HTMLTextAreaElement) => {
    const caret = el.selectionStart ?? 0
    const before = el.value.slice(0, caret)
    const at = before.lastIndexOf(trigger)
    if (at >= 0 && (at === 0 || /\\s/.test(before[at - 1]))) {
      const query = before.slice(at + trigger.length)
      if (!/[\\s]/.test(query) && query.length <= 24) {
        setMention({ start: at, query })
        const c = caretCoords(el, at)
        setCoords({ top: Math.min(c.top, el.clientHeight) + 4, left: Math.min(c.left, el.clientWidth - 240) })
        return
      }
    }
    setMention(null)
  }

  React.useEffect(() => {
    const el = ref.current
    if (el && document.activeElement === el) detect(el)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  // While the list is closed, let navigation keys reach the textarea natively (Autocomplete would capture them).
  React.useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== ref.current) return
      if (!openRef.current && NAV_KEYS.has(e.key)) e.stopPropagation()
      if (openRef.current && e.key === "Escape") { e.stopPropagation(); e.preventDefault(); setMention(null) }
    }
    wrap.addEventListener("keydown", onKey, true)
    return () => wrap.removeEventListener("keydown", onKey, true)
  }, [])

  const setText = (t: string) => {
    if (value === undefined) setInternal(t)
    onChange?.(t, mentionedIn(t))
  }

  const insert = (key: Key) => {
    const person = people.find((p) => p.id === key)
    const el = ref.current
    if (!person || !mention || !el) return
    const caret = el.selectionStart ?? text.length
    const insertText = \`\${trigger}\${person.name} \`
    const next = text.slice(0, mention.start) + insertText + text.slice(caret)
    setText(next)
    setMention(null)
    const pos = mention.start + insertText.length
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(pos, pos) })
  }

  return (
    <div ref={wrapRef} className={cn("flex w-full flex-col gap-1.5", className)}>
      <Autocomplete inputValue={text} onInputChange={setText} filter={() => true}>
        <TextField aria-label={label ? undefined : props["aria-label"] ?? "Message"} className="group flex flex-col gap-1.5">
          {label ? <Label>{label}</Label> : null}
          <div className="relative">
            <TextArea
              ref={ref}
              rows={rows}
              placeholder={placeholder}
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              onSelect={(e) => detect(e.currentTarget)}
              onKeyUp={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") detect(e.currentTarget) }}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => { if (document.activeElement !== ref.current) { setFocused(false); setMention(null) } }, 120)}
              className={cn(inputStyles, "min-h-20 resize-y py-2 leading-6")}
            />
            {open ? (
              <div
                className="absolute z-50 w-60 animate-zoom-in rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg"
                style={{ top: coords.top, left: Math.max(0, coords.left) }}
              >
                <p className="px-2 pb-1 pt-1.5 text-[11px] font-medium text-muted-foreground">People</p>
                <ListBox id={listId} aria-label="Mention suggestions" items={matches} onAction={insert} className="max-h-60 overflow-auto outline-none">
                  {(p) => (
                    <ListBoxItem id={p.id} textValue={p.name} className={cn(itemStyles, "py-1.5")}>
                      <Avatar name={p.name} src={p.avatar} size="xs" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium leading-tight">{p.name}</span>
                        {p.description || p.handle ? (
                          <span className="truncate text-xs text-muted-foreground">{p.handle ? \`@\${p.handle}\` : ""}{p.handle && p.description ? " · " : ""}{p.description}</span>
                        ) : null}
                      </span>
                    </ListBoxItem>
                  )}
                </ListBox>
              </div>
            ) : null}
          </div>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
        </TextField>
      </Autocomplete>
    </div>
  )
}
`;export{e as default};