var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { DialogTrigger, Input as AriaInput, TextField as AriaTextField } from "react-aria-components"
import { AlertCircle as CircleAlert, AlertTriangle as TriangleAlert } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DialogContent, DialogDescription, DialogFooter, DialogTitle, type DialogContentProps } from "@/components/ui/dialog"
import { Label, inputStyles } from "@/components/ui/field"

/** Wraps the trigger button and the AlertDialog. */
export { DialogTrigger as AlertDialogTrigger }

export interface AlertDialogProps extends Omit<DialogContentProps, "children" | "role" | "size"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Extra content between the description and the buttons (a list of what will be lost, for example). */
  children?: React.ReactNode
  confirmLabel?: React.ReactNode
  cancelLabel?: React.ReactNode
  variant?: "destructive" | "default"
  /** Require typing this exact text (e.g. the project name) before the confirm button enables. */
  confirmText?: string
  /** Runs on confirm. Return a promise to show a pending state; the dialog closes when it resolves. */
  onConfirm?: () => void | Promise<unknown>
  /** Override the leading icon (pass null to hide it). */
  icon?: React.ReactNode
}

/**
 * A modal confirmation with role="alertdialog": it cannot be dismissed by clicking outside, focuses Cancel first,
 * and closes only through its buttons or Escape. Use \`confirmText\` for type-to-confirm on irreversible actions.
 */
export function AlertDialog({
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "destructive",
  confirmText,
  onConfirm,
  icon,
  className,
  ...props
}: AlertDialogProps) {
  const [typed, setTyped] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const matches = !confirmText || typed.trim() === confirmText
  const Icon = variant === "destructive" ? TriangleAlert : CircleAlert
  return (
    <DialogContent role="alertdialog" size="sm" hideClose isDismissable={false} className={cn("max-w-md", className)} {...props}>
      {({ close }) => {
        const confirm = async () => {
          if (!matches) return
          try {
            const result = onConfirm?.()
            if (result instanceof Promise) {
              setPending(true)
              await result
            }
            close()
          } finally {
            setPending(false)
            setTyped("")
          }
        }
        return (
          <>
            <div className="flex gap-4">
              {icon !== null ? (
                <div
                  aria-hidden
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    variant === "destructive" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
                  )}
                >
                  {icon ?? <Icon className="size-5" />}
                </div>
              ) : null}
              <div className="flex min-w-0 flex-col gap-1.5 pt-1">
                <DialogTitle>{title}</DialogTitle>
                {description ? <DialogDescription className="leading-relaxed">{description}</DialogDescription> : null}
              </div>
            </div>
            {children ? <div className={cn(icon !== null && "sm:pl-14")}>{children}</div> : null}
            {confirmText ? (
              <form
                className={cn(icon !== null && "sm:pl-14")}
                onSubmit={(e) => {
                  e.preventDefault()
                  void confirm()
                }}
              >
                <AriaTextField value={typed} onChange={setTyped} autoFocus className="flex flex-col gap-2" aria-describedby={undefined}>
                  <Label className="font-normal text-muted-foreground">
                    Type <span className="select-all rounded bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground">{confirmText}</span> to confirm
                  </Label>
                  <AriaInput autoComplete="off" spellCheck={false} className={cn(inputStyles, "h-9 font-mono")} />
                </AriaTextField>
              </form>
            ) : null}
            <DialogFooter>
              <Button variant="outline" onPress={close} autoFocus={!confirmText} isDisabled={pending}>
                {cancelLabel}
              </Button>
              <Button variant={variant === "destructive" ? "destructive" : "default"} onPress={() => void confirm()} isDisabled={!matches} isPending={pending}>
                {confirmLabel}
              </Button>
            </DialogFooter>
          </>
        )
      }}
    </DialogContent>
  )
}
`;export{e as default};