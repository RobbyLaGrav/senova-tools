var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, Tag, TagGroup, TagList, TextField, type Key } from "react-aria-components"
import { X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, Label } from "@/components/ui/field"

export interface TagFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  placeholder?: string
  /** Controlled tags. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  /** Maximum number of tags. */
  maxTags?: number
  /** Return an error string to reject a tag (e.g. invalid email), or null to accept. */
  validateTag?: (tag: string, tags: string[]) => string | null
  /** Keys that commit the current text as a tag, in addition to Enter. */
  delimiters?: string[]
  /** Normalise text before adding (default: trim). */
  transform?: (text: string) => string
  isDisabled?: boolean
  className?: string
  "aria-label"?: string
}

/**
 * A text input that turns entries into removable chips: type and press Enter (or comma) to add, Backspace on empty removes the last.
 * Tags are a React Aria TagGroup, so arrow keys move between chips and Delete removes the focused one. Pasting a list splits it.
 */
export function TagField({ label, description, placeholder = "Add a tag…", value, defaultValue = [], onChange, maxTags, validateTag, delimiters = [","], transform = (t) => t.trim(), isDisabled, className, ...props }: TagFieldProps) {
  const [internal, setInternal] = React.useState<string[]>(defaultValue)
  const tags = value ?? internal
  const [text, setText] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const full = maxTags != null && tags.length >= maxTags

  const commit = (next: string[]) => {
    if (value === undefined) setInternal(next)
    onChange?.(next)
  }
  const add = (raw: string[]) => {
    let next = [...tags]
    for (const r of raw) {
      const t = transform(r)
      if (!t) continue
      if (next.some((x) => x.toLowerCase() === t.toLowerCase())) { setError(\`“\${t}” is already added\`); continue }
      if (maxTags != null && next.length >= maxTags) { setError(\`You can add up to \${maxTags}\`); break }
      const err = validateTag?.(t, next)
      if (err) { setError(err); continue }
      next = [...next, t]
    }
    if (next.length !== tags.length) commit(next)
  }
  const remove = (keys: Set<Key>) => {
    commit(tags.filter((t) => !keys.has(t)))
    setError(null)
    inputRef.current?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || delimiters.includes(e.key)) {
      if (!text.trim()) { if (e.key !== "Enter") e.preventDefault(); return }
      e.preventDefault()
      setError(null)
      add([text])
      setText("")
    } else if (e.key === "Backspace" && text === "" && tags.length) {
      commit(tags.slice(0, -1))
      setError(null)
    }
  }
  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text")
    const parts = pasted.split(new RegExp(\`[\\\\n\${delimiters.map((d) => d.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")).join("")}]\`))
    if (parts.length > 1) {
      e.preventDefault()
      setError(null)
      add(parts)
    }
  }

  return (
    <TextField
      value={text}
      onChange={(v) => { setText(v); if (error) setError(null) }}
      isDisabled={isDisabled}
      isInvalid={!!error}
      aria-label={props["aria-label"]}
      className={cn("group flex w-full flex-col gap-1.5", className)}
    >
      {label ? <Label>{label}</Label> : null}
      <div
        onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); inputRef.current?.focus() } }}
        className={cn(
          "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-input bg-background px-1.5 py-1.5 shadow-xs transition-[border-color,box-shadow]",
          "hover:border-foreground/25 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40",
          "group-data-[invalid]:border-destructive group-data-[invalid]:focus-within:ring-destructive/25 group-data-[disabled]:cursor-not-allowed group-data-[disabled]:opacity-50",
        )}
      >
        {tags.length ? (
          <TagGroup aria-label="Added tags" onRemove={isDisabled ? undefined : remove} className="contents">
            <TagList className="contents">
              {tags.map((t) => (
                <Tag
                  key={t}
                  id={t}
                  textValue={t}
                  className={cn(
                    "inline-flex h-6 max-w-full cursor-default items-center gap-1 rounded-md border bg-secondary pl-2 pr-0.5 text-xs font-medium text-secondary-foreground outline-none animate-zoom-in",
                    "transition-[background-color,box-shadow] data-[hovered]:bg-secondary/70 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                  )}
                >
                  <span className="truncate">{t}</span>
                  <AriaButton slot="remove" className="flex size-5 cursor-default items-center justify-center rounded-[5px] text-muted-foreground outline-none transition-colors data-[hovered]:bg-foreground/10 data-[hovered]:text-foreground">
                    <X aria-hidden className="size-3" />
                  </AriaButton>
                </Tag>
              ))}
            </TagList>
          </TagGroup>
        ) : null}
        <Input
          ref={inputRef}
          placeholder={full ? "" : placeholder}
          disabled={isDisabled || full}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => { if (text.trim()) { add([text]); setText("") } }}
          className="h-6 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed"
        />
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">{error}</p>
      ) : description ? (
        <FieldDescription>{description}</FieldDescription>
      ) : null}
      {maxTags != null ? <span className="sr-only" aria-live="polite">{tags.length} of {maxTags} tags</span> : null}
    </TextField>
  )
}
`;export{e as default};