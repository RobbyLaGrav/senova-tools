var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay, type DialogProps as AriaDialogProps, type HeadingProps, type ModalOverlayProps } from "react-aria-components"
import { cva } from "class-variance-authority"
import { X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/** Wraps a trigger (usually a Button) and a SheetContent. */
export { DialogTrigger as Sheet }

export const sheetOverlayStyles = cn(
  "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]",
  "data-[entering]:animate-fade-in data-[exiting]:animate-fade-out",
)

/** Full-distance vertical slide keyframes (the theme ships horizontal ones). Rendered once via React 19 style hoisting. */
export const sheetKeyframes = \`@keyframes senova-sheet-in-top{from{transform:translateY(-100%)}}@keyframes senova-sheet-out-top{to{transform:translateY(-100%)}}@keyframes senova-sheet-in-bottom{from{transform:translateY(100%)}}\`

export function SheetKeyframes() {
  return (
    <style href="senova-sheet-keyframes" precedence="default">
      {sheetKeyframes}
    </style>
  )
}

export const sheetVariants = cva("fixed flex flex-col border-border bg-popover text-popover-foreground shadow-xl outline-none will-change-transform", {
  variants: {
    side: {
      right: "inset-y-0 right-0 h-dvh w-full border-l data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right sm:rounded-l-2xl",
      left: "inset-y-0 left-0 h-dvh w-full border-r data-[entering]:animate-slide-in-left data-[exiting]:animate-slide-out-left sm:rounded-r-2xl",
      top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-2xl border-b data-[entering]:animate-[senova-sheet-in-top_0.3s_var(--ease-out-expo)_both] data-[exiting]:animate-[senova-sheet-out-top_0.2s_ease-in_both]",
      bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl border-t data-[entering]:animate-[senova-sheet-in-bottom_0.3s_var(--ease-out-expo)_both] data-[exiting]:animate-slide-out-bottom",
    },
    size: { sm: "", md: "", lg: "", xl: "" },
  },
  compoundVariants: [
    { side: ["left", "right"], size: "sm", className: "sm:max-w-sm" },
    { side: ["left", "right"], size: "md", className: "sm:max-w-md" },
    { side: ["left", "right"], size: "lg", className: "sm:max-w-xl" },
    { side: ["left", "right"], size: "xl", className: "sm:max-w-3xl" },
  ],
  defaultVariants: { side: "right", size: "md" },
})

export interface SheetContentProps extends Omit<ModalOverlayProps, "children"> {
  children: AriaDialogProps["children"]
  side?: "right" | "left" | "top" | "bottom"
  /** Width for left/right sheets. */
  size?: "sm" | "md" | "lg" | "xl"
  hideClose?: boolean
  "aria-label"?: string
}

/**
 * A modal panel that slides in from an edge. Traps focus, closes on Escape and outside click, restores focus on close.
 * Compose with SheetHeader, SheetBody (scrolls) and SheetFooter. Children may be a function receiving { close }.
 */
export function SheetContent({ children, side = "right", size = "md", hideClose, className, isDismissable = true, ...props }: SheetContentProps) {
  return (
    <ModalOverlay isDismissable={isDismissable} {...props} className={sheetOverlayStyles}>
      <SheetKeyframes />
      <Modal className={cn(sheetVariants({ side, size }), typeof className === "string" ? className : undefined)}>
        <AriaDialog aria-label={props["aria-label"]} className="relative flex max-h-[inherit] min-h-0 flex-1 flex-col outline-none">
          {(renderProps) => (
            <>
              {typeof children === "function" ? children(renderProps) : children}
              {!hideClose ? (
                <AriaButton slot="close" aria-label="Close" className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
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

export function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1 border-b px-6 pb-4 pr-12 pt-5", className)} {...props} />
}

export function SheetTitle({ className, ...props }: HeadingProps) {
  return <Heading slot="title" {...props} className={cn("text-base font-semibold tracking-tight", className)} />
}

export function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />
}

/** The scrolling middle area of a sheet. */
export function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-5", className)} {...props} />
}

export function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end", className)} {...props} />
}
`;export{e as default};