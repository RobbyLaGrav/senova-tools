var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import type { VariantProps } from "class-variance-authority"
import { Check, Copy } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** Copy text to the clipboard, falling back to a hidden textarea where the async Clipboard API is unavailable. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const el = document.createElement("textarea")
    el.value = text
    el.setAttribute("readonly", "")
    el.style.position = "fixed"
    el.style.opacity = "0"
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand("copy")
    el.remove()
    return ok
  } catch {
    return false
  }
}

export interface CopyButtonProps extends Omit<AriaButtonProps, "children" | "onPress" | "onCopy" | "value">, VariantProps<typeof buttonVariants> {
  /** The text to copy, or a function returning it (read at press time). */
  value: string | (() => string)
  /** Visible label. Omit for an icon-only button (it gets an aria-label). */
  label?: React.ReactNode
  /** Label shown after copying. */
  copiedLabel?: React.ReactNode
  /** How long the copied state lasts, in ms. */
  timeout?: number
  onCopy?: (value: string) => void
}

/**
 * Copies a value to the clipboard and morphs its icon into a check. Announces "Copied" to screen readers.
 * Pass \`label\` for a text button; without it the button is icon-only.
 */
export function CopyButton({ value, label, copiedLabel = "Copied", timeout = 1600, onCopy, variant = "ghost", size, className, ...props }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const iconOnly = label == null
  const handlePress = async () => {
    const text = typeof value === "function" ? value() : value
    const ok = await copyToClipboard(text)
    if (!ok) return
    setCopied(true)
    onCopy?.(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), timeout)
  }

  return (
    <AriaButton
      aria-label={iconOnly ? (copied ? "Copied" : "Copy to clipboard") : undefined}
      {...props}
      onPress={handlePress}
      data-copied={copied || undefined}
      className={composeRenderProps(className, (c) =>
        cn(buttonVariants({ variant, size: size ?? (iconOnly ? "icon-sm" : "sm") }), "data-[copied]:text-success", c),
      )}
    >
      <span className="relative inline-grid size-4 place-items-center" aria-hidden>
        <Copy className={cn("col-start-1 row-start-1 transition-all duration-300 ease-out-expo", copied ? "scale-50 rotate-[-30deg] opacity-0" : "scale-100 opacity-100")} />
        <Check className={cn("col-start-1 row-start-1 transition-all duration-300 ease-spring", copied ? "scale-100 opacity-100" : "scale-50 rotate-[30deg] opacity-0")} strokeWidth={2.5} />
      </span>
      {!iconOnly ? <span>{copied ? copiedLabel : label}</span> : null}
      <span className="sr-only" role="status" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </AriaButton>
  )
}
`;export{e as default};