var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { TextField as AriaTextField, Input as AriaInput, Button as AriaButton } from "react-aria-components"
import { AlertCircle, Check, Link2, RotateCcw, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { FieldDescription, FieldGroup, Label } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

export type SlugStatus = "empty" | "invalid" | "checking" | "available" | "taken" | "error" | "unchecked"

/** What \`checkAvailability\` resolves to: a boolean, or availability plus suggested alternatives. */
export type SlugAvailability = boolean | { available: boolean; suggestions?: string[] }

/**
 * Turn any title into a URL slug: accents removed, lower case, words joined by single dashes, cut at a word
 * boundary to \`maxLength\`. "Crème Brûlée & Co." → "creme-brulee-and-co".
 */
export function slugify(input: string, maxLength = 60): string {
  const base = input
    .normalize("NFKD")
    .replace(/\\p{M}/gu, "")
    .replace(/ß/g, "ss")
    .replace(/[æÆ]/g, "ae")
    .replace(/[øØ]/g, "o")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  if (base.length <= maxLength) return base
  const cut = base.slice(0, maxLength + 1)
  const at = cut.lastIndexOf("-")
  return (at > maxLength / 2 ? cut.slice(0, at) : base.slice(0, maxLength)).replace(/-+$/, "")
}

/** Returns a plain-language problem with a slug, or null when it is well formed. */
export function validateSlug(slug: string, maxLength = 60): string | null {
  const bad = [...new Set(slug.replace(/[a-z0-9-]/g, ""))]
  if (bad.length) {
    const shown = bad.slice(0, 3).map((c) => (c === " " ? "spaces" : \`“\${c}”\`))
    return \`Remove \${shown.join(", ")}\${bad.length > 3 ? "…" : ""}. Use only a–z, 0–9 and dashes.\`
  }
  if (/^-|-$/.test(slug)) return "A slug can’t start or end with a dash."
  if (slug.includes("--")) return "Use single dashes between words."
  if (slug.length > maxLength) return \`Keep it to \${maxLength} characters or fewer.\`
  return null
}

export interface SlugFieldProps {
  /** The title the slug follows while linked. */
  title: string
  /** The slug (controlled). */
  value?: string
  defaultValue?: string
  onChange?: (slug: string) => void
  /** Whether the slug follows the title (controlled). Editing the slug by hand unlinks it. */
  isLinked?: boolean
  /** Default true when there is no starting value, so new posts follow their title. */
  defaultLinked?: boolean
  onLinkedChange?: (linked: boolean) => void
  /** Text shown before the slug, e.g. "northwind.co/blog/". */
  prefix?: React.ReactNode
  /** Resolve whether a slug is free. Called after typing pauses; earlier calls are aborted. */
  checkAvailability?: (slug: string, options: { signal: AbortSignal }) => Promise<SlugAvailability>
  /** Pause before checking, in ms. Default 400. */
  debounce?: number
  /** Maximum length. Default 60. */
  maxLength?: number
  /** Called whenever the status changes, so a form can block saving until it is "available". */
  onStatusChange?: (status: SlugStatus) => void
  label?: React.ReactNode
  description?: React.ReactNode
  placeholder?: string
  isRequired?: boolean
  isDisabled?: boolean
  name?: string
  className?: string
}

/**
 * A URL slug input that follows a title (accents stripped, lower case, dashes) until edited by hand, with a prefix,
 * format checks and a debounced async \`checkAvailability\` that offers alternatives when taken. "Reset to title" re-links it.
 */
export function SlugField({
  title,
  value: valueProp,
  defaultValue,
  onChange,
  isLinked: linkedProp,
  defaultLinked,
  onLinkedChange,
  prefix,
  checkAvailability,
  debounce = 400,
  maxLength = 60,
  onStatusChange,
  label = "URL slug",
  description,
  placeholder = "my-post-title",
  isRequired,
  isDisabled,
  name,
  className,
}: SlugFieldProps) {
  const [innerLinked, setInnerLinked] = React.useState(defaultLinked ?? !defaultValue)
  const linked = linkedProp ?? innerLinked
  const setLinked = (l: boolean) => {
    setInnerLinked(l)
    onLinkedChange?.(l)
  }

  const [innerValue, setInnerValue] = React.useState(defaultValue ?? (linked ? slugify(title, maxLength) : ""))
  const derived = slugify(title, maxLength)
  const value = linked ? derived : (valueProp ?? innerValue)
  const setValue = (v: string) => {
    setInnerValue(v)
    onChange?.(v)
  }

  const editByHand = (v: string) => {
    if (linked) setLinked(false)
    setValue(v)
  }

  // While linked, push the derived slug to a controlled parent.
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange
  React.useEffect(() => {
    if (linked && valueProp !== derived) onChangeRef.current?.(derived)
    if (linked) setInnerValue(derived)
  }, [linked, derived, valueProp])

  const problem = value ? validateSlug(value, maxLength) : null

  // Availability, debounced and cancellable, with a small cache.
  const cache = React.useRef(new Map<string, { available: boolean; suggestions: string[] }>())
  const [check, setCheck] = React.useState<{ slug: string; state: "checking" | "done" | "error"; available?: boolean; suggestions?: string[] }>({ slug: "", state: "done" })
  const checkRef = React.useRef(checkAvailability)
  checkRef.current = checkAvailability
  const canCheck = !!checkAvailability
  React.useEffect(() => {
    if (!canCheck || !value || problem) return
    const hit = cache.current.get(value)
    if (hit) {
      setCheck({ slug: value, state: "done", ...hit })
      return
    }
    setCheck({ slug: value, state: "checking" })
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      checkRef.current!(value, { signal: ctrl.signal })
        .then((r) => {
          if (ctrl.signal.aborted) return
          const res = typeof r === "boolean" ? { available: r, suggestions: [] } : { available: r.available, suggestions: r.suggestions ?? [] }
          cache.current.set(value, res)
          setCheck({ slug: value, state: "done", ...res })
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setCheck({ slug: value, state: "error" })
        })
    }, debounce)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [value, problem, canCheck, debounce])

  const current = check.slug === value ? check : null
  const status: SlugStatus = !value
    ? "empty"
    : problem
      ? "invalid"
      : !canCheck
        ? "unchecked"
        : !current || current.state === "checking"
          ? "checking"
          : current.state === "error"
            ? "error"
            : current.available
              ? "available"
              : "taken"

  const onStatusRef = React.useRef(onStatusChange)
  onStatusRef.current = onStatusChange
  React.useEffect(() => onStatusRef.current?.(status), [status])

  const isInvalid = status === "invalid" || status === "taken"
  const over = value.length > maxLength

  return (
    <AriaTextField
      name={name}
      value={value}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      onChange={(raw) => {
        // Gentle normalisation while typing: lower case and spaces to dashes. Everything else is validated, not silently dropped.
        const v = raw.toLowerCase().replace(/\\s/g, "-")
        editByHand(v)
      }}
      className={cn("group flex min-w-0 flex-col gap-1.5", className)}
    >
      <div className="flex min-h-5 items-center justify-between gap-2">
        <Label>{label}</Label>
        {linked ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Link2 aria-hidden className="size-3.5" />
            Follows title
          </span>
        ) : (
          <AriaButton
            isDisabled={isDisabled || !title.trim()}
            onPress={() => setLinked(true)}
            className="inline-flex h-6 cursor-default items-center gap-1 rounded-md px-1.5 text-xs font-medium text-primary outline-none transition-colors data-[disabled]:opacity-50 data-[hovered]:bg-primary/10 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Reset to title
          </AriaButton>
        )}
      </div>
      <FieldGroup className={cn("h-9", isInvalid && "border-destructive")}>
        {prefix ? (
          <span className="flex h-full max-w-[48%] shrink-0 items-center border-r bg-muted/50 px-3 text-sm text-muted-foreground">
            <span className="truncate">{prefix}</span>
          </span>
        ) : null}
        <AriaInput
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] outline-none placeholder:font-sans placeholder:text-muted-foreground/70"
        />
        <span aria-hidden className="flex w-8 shrink-0 items-center justify-center">
          {status === "checking" ? (
            <Spinner size={14} className="text-muted-foreground" />
          ) : status === "available" ? (
            <span className="flex size-4 animate-zoom-in items-center justify-center rounded-full bg-success text-success-foreground">
              <Check strokeWidth={3} className="size-2.5" />
            </span>
          ) : status === "taken" ? (
            <span className="flex size-4 animate-zoom-in items-center justify-center rounded-full bg-destructive text-destructive-foreground">
              <X strokeWidth={3} className="size-2.5" />
            </span>
          ) : status === "invalid" || status === "error" ? (
            <AlertCircle className="size-4 text-destructive" />
          ) : null}
        </span>
      </FieldGroup>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 text-xs" aria-live="polite">
          {status === "invalid" ? (
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-destructive">
              {problem}
              <AriaButton
                onPress={() => {
                  editByHand(slugify(value, maxLength))
                }}
                className="cursor-default rounded px-1 font-medium text-primary underline-offset-2 outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                Clean up
              </AriaButton>
            </span>
          ) : status === "checking" ? (
            <span className="text-muted-foreground">Checking availability…</span>
          ) : status === "available" ? (
            <span className="font-medium text-success">Available</span>
          ) : status === "taken" ? (
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-destructive">Already in use.</span>
              {current?.suggestions?.length ? (
                <>
                  <span className="text-muted-foreground">Try</span>
                  {current.suggestions.slice(0, 3).map((s) => (
                    <AriaButton
                      key={s}
                      onPress={() => editByHand(s)}
                      className="h-6 cursor-default rounded-md border bg-background px-1.5 font-mono text-[11px] text-foreground outline-none transition-colors data-[hovered]:border-primary/40 data-[hovered]:bg-primary/5 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      {s}
                    </AriaButton>
                  ))}
                </>
              ) : null}
            </span>
          ) : status === "error" ? (
            <span className="font-medium text-destructive">Couldn’t check right now. It will be checked again on save.</span>
          ) : description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : status === "empty" ? (
            <span className="text-muted-foreground">{linked ? "Type a title and the slug fills in." : "Lowercase letters, numbers and dashes."}</span>
          ) : null}
        </div>
        <span className={cn("shrink-0 text-xs tabular-nums text-muted-foreground", over && "font-medium text-destructive")}>
          {value.length}/{maxLength}
        </span>
      </div>
    </AriaTextField>
  )
}
`;export{e as default};