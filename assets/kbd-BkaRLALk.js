var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Keyboard } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const kbdVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-0.5 whitespace-nowrap rounded-md font-sans font-medium tabular-nums [&_svg]:size-3",
  {
    variants: {
      variant: {
        outline: "border border-border bg-background text-muted-foreground shadow-[inset_0_-1px_0_var(--color-border)]",
        soft: "bg-muted text-muted-foreground",
        ghost: "text-muted-foreground",
        inverted: "bg-foreground/10 text-current",
      },
      size: {
        sm: "h-5 min-w-5 px-1 text-[10.5px]",
        md: "h-6 min-w-6 px-1.5 text-xs",
        lg: "h-7 min-w-7 px-2 text-sm",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  },
)

/** Symbols for common modifier and special key names. */
export const KEY_SYMBOLS: Record<string, string> = {
  mod: "⌘", cmd: "⌘", command: "⌘", meta: "⌘", ctrl: "⌃", control: "⌃", alt: "⌥", option: "⌥", shift: "⇧",
  enter: "↵", return: "↵", backspace: "⌫", delete: "⌦", esc: "Esc", escape: "Esc", tab: "⇥", space: "Space",
  up: "↑", down: "↓", left: "←", right: "→", capslock: "⇪",
}

const KEY_NAMES: Record<string, string> = {
  "⌘": "Command", "⌃": "Control", "⌥": "Option", "⇧": "Shift", "↵": "Enter", "⌫": "Backspace", "⌦": "Delete",
  "⇥": "Tab", "↑": "Up arrow", "↓": "Down arrow", "←": "Left arrow", "→": "Right arrow", "⇪": "Caps Lock",
}

export interface KbdProps extends React.ComponentProps<"kbd">, VariantProps<typeof kbdVariants> {}

/** A single keyboard key, e.g. <Kbd>Esc</Kbd>. Use KbdCombo for shortcuts with several keys. */
export function Kbd({ className, variant, size, children, ...props }: KbdProps) {
  const label = typeof children === "string" ? KEY_NAMES[children] : undefined
  return (
    <Keyboard data-slot="kbd" title={label} {...props} className={cn(kbdVariants({ variant, size }), className)}>
      {children}
    </Keyboard>
  )
}

export interface KbdComboProps extends Omit<React.ComponentProps<"kbd">, "children">, VariantProps<typeof kbdVariants> {
  /** Keys in order, e.g. ["mod", "K"] or ["Ctrl", "Shift", "P"]. Lowercase names (mod, shift, enter, alt) become symbols; capitalised words show as written. */
  keys: string[]
  /** Text between keys. Defaults to nothing (keys sit side by side); use "+" for Windows-style combos. */
  separator?: React.ReactNode
}

/** A keyboard shortcut made of several keys, e.g. <KbdCombo keys={["mod", "K"]} />. Screen readers hear the full key names. */
export function KbdCombo({ keys, separator, variant, size, className, ...props }: KbdComboProps) {
  const shown = keys.map((k) => (k === k.toLowerCase() ? KEY_SYMBOLS[k] : undefined) ?? (k.length === 1 ? k.toUpperCase() : k))
  const spoken = shown.map((k) => KEY_NAMES[k] ?? k).join(" ")
  return (
    <kbd data-slot="kbd-combo" aria-label={spoken} className={cn("inline-flex items-center gap-1 font-sans", className)} {...props}>
      {shown.map((k, i) => (
        <React.Fragment key={i}>
          {i > 0 && separator ? <span aria-hidden className="text-xs text-muted-foreground">{separator}</span> : null}
          <kbd aria-hidden className={kbdVariants({ variant, size })}>{k}</kbd>
        </React.Fragment>
      ))}
    </kbd>
  )
}
`;export{e as default};