var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export interface DeviceFrameProps extends React.ComponentProps<"div"> {
  /** "phone" (default), "tablet" or "laptop". */
  device?: "phone" | "tablet" | "laptop"
  /** Frame width in px; height follows the device ratio. Defaults: phone 280, tablet 420, laptop 640. */
  width?: number
  /** Show the phone status bar (time, signal, battery). Default true for phone. */
  statusBar?: boolean
  /** Class for the screen area that wraps children. */
  screenClassName?: string
}

function StatusBar() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[6%] items-center justify-between px-[8%] pt-[2%] text-[clamp(8px,4.2cqw,13px)] font-semibold text-foreground">
      <span className="tabular-nums">9:41</span>
      <span className="flex items-center gap-[0.35em]">
        <svg viewBox="0 0 18 12" className="h-[0.85em] fill-current">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg viewBox="0 0 26 12" className="h-[0.85em]">
          <rect x="0.5" y="0.5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" />
          <rect x="24" y="4" width="1.6" height="4" rx="0.8" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  )
}

/**
 * Phone, tablet or laptop mockup that frames any children as the screen. Pure CSS, scales with \`width\`, works in light and dark.
 * Use in marketing sections to show product screens; children should fill the screen (h-full w-full).
 */
export function DeviceFrame({ device = "phone", width, statusBar, screenClassName, className, children, style, ...props }: DeviceFrameProps) {
  if (device === "laptop") {
    const w = width ?? 640
    return (
      <div {...props} className={cn("relative mx-auto flex flex-col items-center", className)} style={{ width: w, maxWidth: "100%", ...style }}>
        <div style={{ borderTopLeftRadius: w * 0.03, borderTopRightRadius: w * 0.03 }} className="relative w-[84%] border border-foreground/15 bg-foreground p-[1.6%] pb-[2.4%] shadow-xl ring-1 ring-black/5 [container-type:inline-size] dark:border-white/10 dark:bg-muted">
          <span aria-hidden className="absolute left-1/2 top-[0.7%] size-[0.9%] min-h-1 min-w-1 -translate-x-1/2 rounded-full bg-background/25" />
          <div className={cn("relative aspect-[16/10] w-full overflow-hidden rounded-[3px] bg-background", screenClassName)}>{children}</div>
        </div>
        <div aria-hidden style={{ height: Math.max(8, w * 0.024) }} className="relative w-full rounded-b-[40%_100%] rounded-t-[2px] bg-gradient-to-b from-border to-muted-foreground/45 shadow-md dark:from-muted-foreground/40 dark:to-muted">
          <span className="absolute left-1/2 top-0 h-[45%] w-[16%] -translate-x-1/2 rounded-b-lg bg-foreground/15" />
        </div>
      </div>
    )
  }
  const isPhone = device === "phone"
  const w = width ?? (isPhone ? 280 : 420)
  return (
    <div
      {...props}
      className={cn(
        "relative mx-auto shrink-0 bg-foreground shadow-xl ring-1 ring-black/10 [container-type:inline-size] dark:bg-muted dark:ring-white/10",
        isPhone ? "aspect-[9/19.5]" : "aspect-[3/4]",
        className,
      )}
      // Bezel padding comes from the frame's own width: a % padding would be measured against the parent and squeeze
      // the screen inside flex rows.
      style={{ width: w, maxWidth: "100%", padding: w * (isPhone ? 0.032 : 0.036), borderRadius: w * (isPhone ? 0.16 : 0.07), ...style }}
    >
      {/* side buttons */}
      {isPhone ? (
        <>
          <span aria-hidden className="absolute -left-[1.2%] top-[18%] h-[5%] w-[1.2%] rounded-l-sm bg-foreground/80 dark:bg-muted" />
          <span aria-hidden className="absolute -left-[1.2%] top-[26%] h-[9%] w-[1.2%] rounded-l-sm bg-foreground/80 dark:bg-muted" />
          <span aria-hidden className="absolute -right-[1.2%] top-[24%] h-[13%] w-[1.2%] rounded-r-sm bg-foreground/80 dark:bg-muted" />
        </>
      ) : null}
      <div className={cn("relative size-full overflow-hidden bg-background [container-type:inline-size]", screenClassName)} style={{ borderRadius: w * (isPhone ? 0.125 : 0.04) }}>
        {isPhone ? <span aria-hidden className="absolute left-1/2 top-[1.6%] z-30 h-[3.4%] w-[32%] -translate-x-1/2 rounded-full bg-foreground dark:bg-background" /> : null}
        {(statusBar ?? isPhone) ? <StatusBar /> : null}
        {children}
      </div>
    </div>
  )
}
`;export{e as default};