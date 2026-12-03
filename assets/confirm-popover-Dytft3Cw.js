var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Dialog, DialogTrigger, Heading, OverlayArrow, Popover as AriaPopover, type PopoverProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { popoverSurface } from "@/components/ui/popover"

export interface ConfirmPopoverProps extends Omit<PopoverProps, "children"> {
  /** The trigger element, usually a Button. */
  children: React.ReactElement
  title: React.ReactNode
  description?: React.ReactNode
  confirmLabel?: React.ReactNode
  cancelLabel?: React.ReactNode
  variant?: "destructive" | "default"
  /** Return a promise to show a pending state; closes when it resolves. */
  onConfirm?: () => void | Promise<unknown>
}

/**
 * A small "Are you sure?" popover anchored to its trigger, for quick reversible-ish actions (remove a row, discard a draft).
 * Focus starts on Cancel; Escape and outside click dismiss. For high-stakes actions use AlertDialog.
 */
export function ConfirmPopover({ children, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", variant = "destructive", onConfirm, className, placement = "top", ...props }: ConfirmPopoverProps) {
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const confirm = async () => {
    const r = onConfirm?.()
    if (r instanceof Promise) {
      setPending(true)
      try {
        await r
      } finally {
        setPending(false)
      }
    }
    setOpen(false)
  }
  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      {children}
      <AriaPopover placement={placement} offset={10} {...props} className={cn(popoverSurface, "w-64 p-3.5 text-sm", typeof className === "string" ? className : undefined)}>
        <OverlayArrow className="group">
          <svg width={12} height={12} viewBox="0 0 12 12" className="block fill-popover stroke-border group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90">
            <path d="M0 0 L6 6 L12 0" />
          </svg>
        </OverlayArrow>
        <Dialog role="alertdialog" className="outline-none">
          <Heading slot="title" className="font-medium leading-snug tracking-tight">{title}</Heading>
          {description ? <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p> : null}
          <div className="mt-3 flex justify-end gap-2">
            <Button size="xs" variant="ghost" autoFocus onPress={() => setOpen(false)} isDisabled={pending}>{cancelLabel}</Button>
            <Button size="xs" variant={variant === "destructive" ? "destructive" : "default"} onPress={() => void confirm()} isPending={pending}>{confirmLabel}</Button>
          </div>
        </Dialog>
      </AriaPopover>
    </DialogTrigger>
  )
}
`;export{e as default};