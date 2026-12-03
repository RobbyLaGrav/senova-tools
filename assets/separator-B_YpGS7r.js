var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Separator as AriaSeparator, type SeparatorProps as AriaSeparatorProps } from "react-aria-components"
import { cn } from "@/lib/utils"

export interface SeparatorProps extends AriaSeparatorProps {
  /** Optional centred label, e.g. "or". Horizontal only. */
  label?: React.ReactNode
}

/** A visual and semantic divider between content. */
export function Separator({ className, orientation = "horizontal", label, ...props }: SeparatorProps) {
  if (label && orientation === "horizontal") {
    return (
      <div className={cn("flex items-center gap-3 text-xs text-muted-foreground", className)}>
        <AriaSeparator {...props} className="h-px flex-1 border-0 bg-border" />
        <span>{label}</span>
        <AriaSeparator {...props} className="h-px flex-1 border-0 bg-border" />
      </div>
    )
  }
  return <AriaSeparator {...props} orientation={orientation} className={cn("shrink-0 border-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "h-full w-px self-stretch", className)} />
}
`;export{e as default};