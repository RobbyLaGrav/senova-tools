var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface VisuallyHiddenProps extends React.ComponentProps<"span"> {
  /** Become visible when focused (for skip links). */
  focusable?: boolean
}

/**
 * Hides content visually while keeping it available to screen readers: labels for icon buttons, extra context,
 * live status text. With \`focusable\`, it appears on keyboard focus (skip-to-content links). Never use display:none for this.
 */
export function VisuallyHidden({ focusable, className, ...props }: VisuallyHiddenProps) {
  return (
    <span
      data-slot="visually-hidden"
      className={cn("sr-only", focusable && "focus-within:not-sr-only focus:not-sr-only", className)}
      {...props}
    />
  )
}
`;export{e as default};