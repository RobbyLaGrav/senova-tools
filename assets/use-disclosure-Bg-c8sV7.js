var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface UseDisclosureOptions {
  defaultOpen?: boolean
  /** Controlled open state. */
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * Open / close / toggle state for dialogs, popovers, drawers and disclosures.
 * Spread \`getTriggerProps()\` on a React Aria trigger and pass \`isOpen\` / \`onOpenChange\` to the overlay.
 */
export function useDisclosure({ defaultOpen = false, isOpen: controlled, onOpenChange }: UseDisclosureOptions = {}) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const isOpen = controlled ?? internal
  const ref = React.useRef(isOpen)
  ref.current = isOpen
  const cb = React.useRef(onOpenChange)
  cb.current = onOpenChange

  const setOpen = React.useCallback((next: boolean) => {
    if (next === ref.current) return
    if (controlled === undefined) setInternal(next)
    ref.current = next
    cb.current?.(next)
  }, [controlled])

  const open = React.useCallback(() => setOpen(true), [setOpen])
  const close = React.useCallback(() => setOpen(false), [setOpen])
  const toggle = React.useCallback(() => setOpen(!ref.current), [setOpen])
  const id = React.useId()

  return {
    isOpen, open, close, toggle, setOpen, onOpenChange: setOpen,
    /** Props for the element that opens it (works with React Aria \`onPress\`). */
    getTriggerProps: () => ({ onPress: toggle, "aria-expanded": isOpen, "aria-controls": id }),
    /** Props for the controlled panel. */
    getPanelProps: () => ({ id, hidden: !isOpen }),
  }
}
`;export{e as default};