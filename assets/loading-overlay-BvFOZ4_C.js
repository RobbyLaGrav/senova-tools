var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

export interface LoadingOverlayProps extends React.ComponentProps<"div"> {
  isLoading: boolean
  /** Message under the spinner, e.g. "Refreshing forecast…". */
  label?: React.ReactNode
  /** 0–100: show a progress bar instead of an endless spinner. */
  progress?: number
  /** Blur the content underneath. Default true. */
  blur?: boolean
  /** "card" floats a small panel; "plain" shows the spinner directly on the dimmed content. */
  variant?: "card" | "plain"
}

/**
 * Dims a region and shows a spinner (or progress) while it reloads. The content stays in place, becomes inert
 * and \`aria-busy\` so it can't be interacted with. Wrap only the part that is loading.
 */
export function LoadingOverlay({ isLoading, label, progress, blur = true, variant = "card", className, children, ...props }: LoadingOverlayProps) {
  return (
    <div data-slot="loading-overlay" aria-busy={isLoading || undefined} className={cn("relative isolate", className)} {...props}>
      <div inert={isLoading} aria-hidden={isLoading || undefined} className={cn("transition-[filter,opacity] duration-300", isLoading && "opacity-60", isLoading && blur && "blur-[1.5px]")}>
        {children}
      </div>
      {isLoading ? (
        <div role="status" aria-live="polite" className="absolute inset-0 z-10 flex animate-fade-in items-center justify-center rounded-[inherit] bg-background/40">
          <div className={cn("flex flex-col items-center gap-3", variant === "card" && "min-w-44 rounded-xl border bg-popover px-5 py-4 shadow-lg")}>
            {progress == null ? (
              <Spinner size={22} className="text-primary" aria-hidden />
            ) : (
              <div className="h-1.5 w-36 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: \`\${Math.max(0, Math.min(100, progress))}%\` }} />
              </div>
            )}
            <span className="text-sm font-medium">
              {label ?? "Loading…"}
              {progress != null ? <span className="ml-1.5 tabular-nums text-muted-foreground">{Math.round(progress)}%</span> : null}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};