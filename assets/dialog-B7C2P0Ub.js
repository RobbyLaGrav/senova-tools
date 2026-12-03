var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { DialogTrigger, Modal, ModalOverlay, Dialog as AriaDialog, Heading, Button as AriaButton, type ModalOverlayProps, type DialogProps as AriaDialogProps, type HeadingProps, composeRenderProps } from "react-aria-components"
import { X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/** Wraps a trigger (usually a Button) and a DialogContent. Opening and closing are handled for you. */
export { DialogTrigger as Dialog }

export const overlayStyles = cn(
  "fixed inset-0 z-50 flex min-h-full items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-[2px]",
  "data-[entering]:animate-fade-in data-[exiting]:animate-fade-out",
)

export interface DialogContentProps extends Omit<ModalOverlayProps, "children"> {
  children: AriaDialogProps["children"]
  size?: "sm" | "md" | "lg" | "xl" | "full"
  /** Hide the top-right close button. */
  hideClose?: boolean
  role?: "dialog" | "alertdialog"
  "aria-label"?: string
}

const sizes = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl", full: "max-w-[calc(100vw-2rem)] h-[calc(100vh-2rem)]" }

/**
 * A modal dialog: traps focus, restores it on close, closes on Escape and outside click (unless isDismissable={false}).
 * Children may be a function receiving { close }.
 */
export function DialogContent({ children, className, size = "md", hideClose, role, isDismissable = true, ...props }: DialogContentProps) {
  return (
    <ModalOverlay isDismissable={isDismissable} {...props} className={overlayStyles}>
      <Modal
        className={composeRenderProps(className, (c) =>
          cn(
            "relative w-full rounded-2xl border bg-popover text-popover-foreground shadow-xl outline-none",
            "data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out",
            sizes[size],
            c,
          ),
        )}
      >
        <AriaDialog role={role} aria-label={props["aria-label"]} className="relative flex max-h-[inherit] flex-col gap-4 p-6 outline-none">
          {(renderProps) => (
            <>
              {typeof children === "function" ? children(renderProps) : children}
              {!hideClose ? (
                <AriaButton slot="close" aria-label="Close" className="absolute right-3.5 top-3.5 rounded-md p-1 text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  <X className="size-4" />
                </AriaButton>
              ) : null}
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1.5 pr-6", className)} {...props} />
}

export function DialogTitle({ className, ...props }: HeadingProps) {
  return <Heading slot="title" {...props} className={cn("text-lg font-semibold leading-tight tracking-tight", className)} />
}

export function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />
}

export function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("-mx-6 overflow-y-auto px-6", className)} {...props} />
}

export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", className)} {...props} />
}
`;export{e as default};