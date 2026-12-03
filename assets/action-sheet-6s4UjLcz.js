var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog, DialogTrigger, Heading, Menu, MenuItem, Modal, ModalOverlay, type Key, type ModalOverlayProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { SheetKeyframes, sheetOverlayStyles } from "@/components/ui/sheet"

/** Wraps the trigger and the ActionSheet. */
export { DialogTrigger as ActionSheetTrigger }

export interface ActionSheetAction {
  id: Key
  label: React.ReactNode
  icon?: React.ReactNode
  variant?: "default" | "destructive"
  isDisabled?: boolean
}

export interface ActionSheetProps extends Omit<ModalOverlayProps, "children"> {
  title?: React.ReactNode
  description?: React.ReactNode
  actions: ActionSheetAction[]
  /** Called with the chosen action's id; the sheet then closes. */
  onAction?: (id: Key) => void
  cancelLabel?: React.ReactNode
}

/**
 * An iOS-style action sheet that rises from the bottom: a grouped list of actions and a separate Cancel button.
 * Arrow keys move between actions, Enter picks, Escape or tapping outside cancels.
 */
export function ActionSheet({ title, description, actions, onAction, cancelLabel = "Cancel", isDismissable = true, ...props }: ActionSheetProps) {
  return (
    <ModalOverlay isDismissable={isDismissable} {...props} className={sheetOverlayStyles}>
      <SheetKeyframes />
      <Modal className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] outline-none data-[entering]:animate-[senova-sheet-in-bottom_0.35s_var(--ease-out-expo)_both] data-[exiting]:animate-slide-out-bottom">
        <Dialog aria-label={typeof title === "string" ? title : "Actions"} className="flex flex-col gap-2 outline-none">
          {({ close }) => (
            <>
              <div className="overflow-hidden rounded-2xl bg-popover/95 text-popover-foreground shadow-xl backdrop-blur-xl">
                {title || description ? (
                  <div className="border-b px-4 py-3 text-center">
                    {title ? <Heading slot="title" className="text-[13px] font-semibold text-muted-foreground">{title}</Heading> : null}
                    {description ? <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p> : null}
                  </div>
                ) : null}
                <Menu
                  aria-label={typeof title === "string" ? title : "Actions"}
                  autoFocus="first"
                  onAction={(id) => {
                    onAction?.(id)
                    close()
                  }}
                  className="divide-y outline-none"
                >
                  {actions.map((a) => (
                    <MenuItem
                      key={String(a.id)}
                      id={a.id}
                      isDisabled={a.isDisabled}
                      textValue={typeof a.label === "string" ? a.label : String(a.id)}
                      className={cn(
                        "flex h-14 cursor-default items-center justify-center gap-2.5 px-4 text-[17px] outline-none transition-colors [&_svg]:size-5",
                        "data-[hovered]:bg-accent/70 data-[focused]:bg-accent data-[pressed]:bg-accent data-[disabled]:opacity-40",
                        a.variant === "destructive" ? "text-destructive" : "text-foreground [&_svg]:text-muted-foreground",
                      )}
                    >
                      {a.icon ? <span aria-hidden className="flex">{a.icon}</span> : null}
                      {a.label}
                    </MenuItem>
                  ))}
                </Menu>
              </div>
              <AriaButton
                onPress={close}
                className="h-14 cursor-default rounded-2xl bg-popover text-[17px] font-semibold text-primary shadow-xl outline-none transition-colors data-[hovered]:bg-accent data-[pressed]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
              >
                {cancelLabel}
              </AriaButton>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
`;export{e as default};