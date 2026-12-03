var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Button } from "@/components/ui/button"
import { HoldButton } from "@/components/ui/hold-button"
import { cn } from "@/lib/utils"

export const inlineConfirmVariants = cva("inline-flex min-w-0 max-w-full items-center", {
  variants: {
    variant: { destructive: "", default: "" },
    size: { sm: "gap-1.5 text-sm", md: "gap-2 text-sm" },
  },
  defaultVariants: { variant: "destructive", size: "md" },
})

export interface InlineConfirmProps extends Omit<React.ComponentProps<"div">, "children">, VariantProps<typeof inlineConfirmVariants> {
  /** The trigger's content, e.g. "Delete" or an icon. */
  children: React.ReactNode
  /** The question shown in place, e.g. "Delete 3 files?". */
  message?: React.ReactNode
  /** Label of the confirm button. Default "Delete" for destructive, "Confirm" otherwise. */
  confirmLabel?: React.ReactNode
  cancelLabel?: React.ReactNode
  onConfirm?: () => void
  onCancel?: () => void
  /** Called when the confirm opens or closes (for layouts that make room for it). */
  onOpenChange?: (open: boolean) => void
  /** Revert to the trigger after this many ms without an answer. Default 5000; 0 never reverts. */
  timeout?: number
  /** Press and hold the trigger to confirm instead of a two-step confirm. */
  holdToConfirm?: boolean
  /** How long the hold takes, in ms. Default 1200. */
  holdDuration?: number
  /** Trigger style. \`ghost\` for quiet row actions, \`outline\` (default) for standalone buttons. */
  appearance?: "outline" | "ghost"
  /** Accessible name for an icon-only trigger. */
  triggerLabel?: string
  isDisabled?: boolean
}

function CountdownRing({ progress, seconds }: { progress: number; seconds: number }) {
  const r = 7
  const c = 2 * Math.PI * r
  return (
    <span aria-hidden className="relative flex size-5 shrink-0 items-center justify-center">
      <svg viewBox="0 0 18 18" className="absolute inset-0 size-5 -rotate-90">
        <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2" className="stroke-current opacity-15" />
        <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-current" strokeDasharray={c} strokeDashoffset={c * (1 - progress)} />
      </svg>
      <span className="text-[9px] font-semibold tabular-nums leading-none">{seconds}</span>
    </span>
  )
}

/**
 * A button that turns into an in-place confirm ("Delete 3 files? Cancel / Delete") with no popover. It reverts on its
 * own after \`timeout\` with a visible countdown ring, keeps focus inside, and Esc cancels. \`holdToConfirm\` makes it a
 * press-and-hold instead. Use for quick, undoable actions; use AlertDialog for irreversible ones that need explaining.
 */
export function InlineConfirm({
  children,
  message = "Are you sure?",
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  onOpenChange,
  timeout = 5000,
  holdToConfirm,
  holdDuration = 1200,
  appearance = "outline",
  triggerLabel,
  isDisabled,
  variant = "destructive",
  size = "md",
  className,
  ...props
}: InlineConfirmProps) {
  const destructive = variant === "destructive"
  const confirmText = confirmLabel ?? (destructive ? "Delete" : "Confirm")
  const [open, setOpen] = React.useState(false)
  const [left, setLeft] = React.useState(timeout)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const returnFocus = React.useRef(false)
  const msgId = React.useId()

  // Focus follows the swap: into Cancel when it opens, back to the trigger when it closes (if focus was inside).
  React.useEffect(() => {
    const el = rootRef.current?.querySelector<HTMLButtonElement>(open ? "[data-ic=cancel]" : "[data-ic=trigger]")
    if (open) el?.focus()
    else if (returnFocus.current) {
      returnFocus.current = false
      el?.focus()
    }
  }, [open])

  const close = React.useCallback((confirmed: boolean) => {
    returnFocus.current = !!rootRef.current?.contains(document.activeElement)
    setOpen(false)
    onOpenChange?.(false)
    if (confirmed) onConfirm?.()
    else onCancel?.()
  }, [onConfirm, onCancel, onOpenChange])

  // The countdown: ticks while open.
  React.useEffect(() => {
    if (!open || !timeout) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = now - last
      last = now
      setLeft((l) => Math.max(0, l - dt))
    }, 100)
    return () => clearInterval(id)
  }, [open, timeout])

  React.useEffect(() => {
    if (open && timeout && left <= 0) close(false)
  }, [open, timeout, left, close])

  const sz = size === "sm" ? "xs" : "sm"
  const iconOnly = !!triggerLabel

  if (holdToConfirm) {
    return (
      <div data-slot="inline-confirm" {...props} className={cn(inlineConfirmVariants({ variant, size }), className)}>
        <HoldButton
          variant={destructive ? "destructive" : "default"}
          size={size === "sm" ? "sm" : "md"}
          duration={holdDuration}
          onConfirm={onConfirm}
          confirmedLabel={confirmText}
          hint={\`Press and hold to \${typeof confirmText === "string" ? confirmText.toLowerCase() : "confirm"}\`}
          aria-label={triggerLabel}
          isDisabled={isDisabled}
        >
          {children}
        </HoldButton>
      </div>
    )
  }

  return (
    <div
      data-slot="inline-confirm"
      data-open={open || undefined}
      {...props}
      ref={rootRef}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.stopPropagation()
          close(false)
        }
        props.onKeyDown?.(e)
      }}
      className={cn(inlineConfirmVariants({ variant, size }), className)}
    >
      {open ? (
        <div role="group" aria-labelledby={msgId} className={cn("flex min-w-0 animate-fade-in items-center", size === "sm" ? "gap-1.5" : "gap-2")}>
          {timeout ? (
            <span className={cn(destructive ? "text-destructive" : "text-primary")}>
              <CountdownRing progress={left / timeout} seconds={Math.max(1, Math.ceil(left / 1000))} />
            </span>
          ) : null}
          <span id={msgId} className={cn("min-w-0 truncate font-medium", size === "sm" && "text-[13px]")}>{message}</span>
          <Button data-ic="cancel" size={sz} variant="ghost" onPress={() => close(false)}>
            {cancelLabel}
          </Button>
          <Button size={sz} variant={destructive ? "destructive" : "default"} onPress={() => close(true)}>
            {confirmText}
          </Button>
          <span className="sr-only" role="status">{timeout ? \`Press \${typeof confirmText === "string" ? confirmText : "confirm"} to confirm, or Escape to cancel. Cancels on its own in \${Math.round(timeout / 1000)} seconds.\` : "Press Escape to cancel."}</span>
        </div>
      ) : (
        <Button
          data-ic="trigger"
          aria-label={triggerLabel}
          isDisabled={isDisabled}
          size={iconOnly ? (size === "sm" ? "icon-xs" : "icon-sm") : sz}
          variant={appearance}
          onPress={() => {
            setLeft(timeout)
            setOpen(true)
            onOpenChange?.(true)
          }}
          className={cn(
            appearance === "ghost" && "text-muted-foreground data-[hovered]:text-foreground",
            destructive && "data-[hovered]:bg-destructive/8 data-[hovered]:text-destructive data-[focus-visible]:text-destructive",
            destructive && appearance === "outline" && "border-destructive/30 text-destructive",
          )}
        >
          {children}
        </Button>
      )}
    </div>
  )
}
`;export{e as default};