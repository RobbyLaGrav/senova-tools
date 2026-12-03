var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Input, TextField } from "react-aria-components"
import { Check, Pencil, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

export interface InlineEditProps {
  /** Controlled saved value. */
  value?: string
  defaultValue?: string
  /** Called with the new value on save. Return a promise to show a pending state; throw to keep editing. */
  onSave?: (value: string) => void | Promise<void>
  /** Accessible name, e.g. "Project name". Required because there is no visible label. */
  "aria-label": string
  placeholder?: string
  /** Return an error message to block saving. */
  validate?: (value: string) => string | null
  /** Save when focus leaves the field (default) or cancel. */
  onBlurBehavior?: "save" | "cancel"
  /** Show explicit save / cancel buttons while editing. */
  showActions?: boolean
  /** Classes for the text in both modes, e.g. "text-2xl font-semibold tracking-tight" for a title. */
  textClassName?: string
  isDisabled?: boolean
  className?: string
}

/**
 * Click (or press Enter on) text to edit it in place. Enter saves, Escape cancels, blur saves by default.
 * Use for titles and short fields in dense UIs; keep a normal form for anything multi-field.
 */
export function InlineEdit({ value, defaultValue = "", onSave, placeholder = "Untitled", validate, onBlurBehavior = "save", showActions, textClassName, isDisabled, className, ...props }: InlineEditProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const saved = value ?? internal
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(saved)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const restoreFocus = React.useRef(false)

  React.useEffect(() => {
    if (!editing && restoreFocus.current) { restoreFocus.current = false; triggerRef.current?.focus() }
  }, [editing])

  const start = () => { setDraft(saved); setError(null); setEditing(true) }
  const cancel = (refocus = true) => { restoreFocus.current = refocus; setEditing(false); setError(null) }
  const save = async (refocus = true) => {
    const next = draft.trim()
    if (next === saved) return cancel(refocus)
    const err = validate?.(next) ?? null
    if (err) { setError(err); return }
    try {
      setPending(true)
      await onSave?.(next)
      if (value === undefined) setInternal(next)
      restoreFocus.current = refocus
      setEditing(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t save")
    } finally {
      setPending(false)
    }
  }

  const textBase = cn("text-sm leading-6", textClassName)

  if (!editing) {
    return (
      <div className={cn("group/inline -mx-2 inline-flex max-w-[calc(100%+1rem)]", className)}>
        <AriaButton
          ref={triggerRef}
          aria-label={\`\${props["aria-label"]}: \${saved || placeholder}. Activate to edit\`}
          isDisabled={isDisabled}
          onPress={start}
          className={cn(
            "inline-flex min-w-0 max-w-full cursor-text items-center gap-2 rounded-md px-2 text-left outline-none transition-colors",
            "data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50 data-[disabled]:cursor-default",
            textBase,
          )}
        >
          <span className={cn("truncate", !saved && "text-muted-foreground")}>{saved || placeholder}</span>
          <Pencil aria-hidden className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/inline:opacity-100 group-has-[[data-focus-visible]]/inline:opacity-100" />
        </AriaButton>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn("inline-flex max-w-full flex-col gap-1", className)}
      onBlur={(e) => {
        if (containerRef.current?.contains(e.relatedTarget as Node)) return
        if (onBlurBehavior === "save") void save(false)
        else cancel(false)
      }}
    >
      <div className="flex items-center gap-1.5">
        <TextField
          aria-label={props["aria-label"]}
          value={draft}
          onChange={(v) => { setDraft(v); setError(null) }}
          isInvalid={!!error}
          isDisabled={pending}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); void save() }
            if (e.key === "Escape") { e.preventDefault(); cancel() }
          }}
          className="min-w-0"
        >
          <Input
            placeholder={placeholder}
            onFocus={(e) => e.currentTarget.select()}
            style={{ width: \`calc(\${Math.max(draft.length, placeholder.length, 4) + 2}ch + 1rem)\` }}
            className={cn(
              "-mx-2 max-w-full rounded-md border border-ring bg-background px-2 shadow-xs outline-none ring-[3px] ring-ring/30 transition-[box-shadow,border-color]",
              "data-[invalid]:border-destructive data-[invalid]:ring-destructive/20",
              textBase,
            )}
          />
        </TextField>
        {pending ? <Spinner className="text-muted-foreground" /> : null}
        {showActions && !pending ? (
          <span className="ml-1 flex items-center gap-0.5">
            <AriaButton aria-label="Save" onPress={() => void save()} className="flex size-7 cursor-default items-center justify-center rounded-md bg-primary text-primary-foreground outline-none transition-[background-color,transform] data-[hovered]:bg-primary/90 data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <Check aria-hidden className="size-3.5" />
            </AriaButton>
            <AriaButton aria-label="Cancel" onPress={() => cancel()} className="flex size-7 cursor-default items-center justify-center rounded-md border bg-background text-muted-foreground outline-none transition-[background-color,transform] data-[hovered]:bg-accent data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              <X aria-hidden className="size-3.5" />
            </AriaButton>
          </span>
        ) : null}
      </div>
      {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  )
}
`;export{e as default};