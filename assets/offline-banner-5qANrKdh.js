var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, ProgressBar } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { CloudCheck, RefreshCw, WifiOff, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface UseOnlineStatusOptions {
  /** Force a value (demos, tests, or your own connectivity check). \`undefined\` follows the browser. */
  override?: boolean
}

export interface OnlineStatus {
  /** True while the browser (or the override) says there is a connection. */
  isOnline: boolean
  /** When the status last changed (ms since epoch), or null if it hasn't changed since mount. */
  changedAt: number | null
}

/**
 * The browser's connection status, kept up to date from \`online\` / \`offline\` events. Pass \`{ override }\` to force a
 * value for demos or when your own heartbeat knows better. SSR-safe: renders as online until mounted.
 */
export function useOnlineStatus({ override }: UseOnlineStatusOptions = {}): OnlineStatus {
  const [browserOnline, setBrowserOnline] = React.useState(true)
  React.useEffect(() => {
    const update = () => setBrowserOnline(navigator.onLine)
    update()
    window.addEventListener("online", update)
    window.addEventListener("offline", update)
    return () => {
      window.removeEventListener("online", update)
      window.removeEventListener("offline", update)
    }
  }, [])
  const isOnline = override ?? browserOnline
  const [changedAt, setChangedAt] = React.useState<number | null>(null)
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setChangedAt(Date.now())
  }, [isOnline])
  return { isOnline, changedAt }
}

export type OfflineBannerPhase = "hidden" | "offline" | "syncing" | "synced"

export const offlineBannerVariants = cva(
  "flex w-full min-w-0 items-center gap-3 text-sm transition-colors [&_svg]:shrink-0",
  {
    variants: {
      placement: {
        inline: "rounded-xl border px-3.5 py-3 shadow-xs",
        top: "border-b px-4 py-2.5 sm:px-5",
      },
      tone: {
        offline: "border-border bg-muted/70 text-foreground",
        syncing: "border-info/25 bg-info/8 text-foreground",
        synced: "border-success/25 bg-success/8 text-foreground",
      },
    },
    defaultVariants: { placement: "inline", tone: "offline" },
  },
)

const plural = (n: number, one: string, many = \`\${one}s\`) => \`\${n} \${n === 1 ? one : many}\`

export interface OfflineBannerProps extends Omit<React.ComponentProps<"div">, "children">, Pick<VariantProps<typeof offlineBannerVariants>, "placement"> {
  /** Connection state, usually \`useOnlineStatus().isOnline\`. */
  isOnline: boolean
  /** Changes waiting to reach the server. Progress while syncing is worked out from how this falls. */
  pendingCount?: number
  /** How long "All changes synced" stays before the banner hides, in ms. Default 2500. */
  dismissAfter?: number
  /** Show a close button on the offline banner (it comes back on the next status change). */
  dismissible?: boolean
  /** Called when the banner hides (after syncing, or when closed). */
  onDismiss?: () => void
  /** Override the offline sentence. */
  offlineMessage?: React.ReactNode
  /** Extra controls on the right, e.g. a "Retry now" button. */
  action?: React.ReactNode
}

/**
 * A calm connection banner: offline with queued changes, "Back online · syncing 3 changes…" with progress, then
 * "All changes synced" and it hides itself. Feed it \`isOnline\` and \`pendingCount\`; changes are announced politely.
 * \`placement="top"\` spans the top of a page or app frame; \`inline\` sits in content.
 */
export function OfflineBanner({
  isOnline,
  pendingCount = 0,
  dismissAfter = 2500,
  dismissible,
  onDismiss,
  offlineMessage,
  action,
  placement,
  className,
  ...props
}: OfflineBannerProps) {
  const [phase, setPhase] = React.useState<OfflineBannerPhase>(isOnline ? "hidden" : "offline")
  const [total, setTotal] = React.useState(0)
  const [closed, setClosed] = React.useState(false)
  const onDismissRef = React.useRef(onDismiss)
  onDismissRef.current = onDismiss

  // Going offline, coming back, and the queue draining move the banner through its phases.
  React.useEffect(() => {
    if (!isOnline) {
      setPhase("offline")
      setClosed(false)
      return
    }
    if (phase === "offline") {
      setTotal(pendingCount)
      setPhase(pendingCount > 0 ? "syncing" : "synced")
      return
    }
    if (phase === "syncing" && pendingCount === 0) setPhase("synced")
    // New edits made while syncing grow the total instead of moving the bar backwards.
    else setTotal((t) => Math.max(t, pendingCount))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, pendingCount])

  React.useEffect(() => {
    if (phase !== "synced") return
    const id = setTimeout(() => {
      setPhase("hidden")
      onDismissRef.current?.()
    }, dismissAfter)
    return () => clearTimeout(id)
  }, [phase, dismissAfter])

  const synced = Math.max(0, total - pendingCount)
  const visible = phase !== "hidden" && !closed

  let icon: React.ReactNode = null
  let title: React.ReactNode = null
  let detail: React.ReactNode = null
  let spoken = ""
  if (phase === "offline") {
    icon = <WifiOff />
    title = "You're offline."
    detail = offlineMessage ?? "Changes are saved on this device and will sync when you're back."
    spoken = \`You're offline. \${pendingCount ? \`\${plural(pendingCount, "change")} saved on this device.\` : "Changes will be saved on this device."}\`
  } else if (phase === "syncing") {
    icon = <RefreshCw className="animate-spin [animation-duration:1.4s]" />
    title = "Back online"
    detail = \`Syncing \${plural(total, "change")}…\`
    spoken = \`Back online. Syncing \${plural(total, "change")}.\`
  } else if (phase === "synced") {
    icon = <CloudCheck />
    title = total ? "All changes synced" : "You're back online"
    detail = total ? \`\${plural(total, "change")} saved to the server.\` : null
    spoken = total ? "All changes synced." : "You're back online."
  }

  const tone = phase === "syncing" ? "syncing" : phase === "synced" ? "synced" : "offline"
  const iconTone = phase === "syncing" ? "bg-info/12 text-info" : phase === "synced" ? "bg-success/12 text-success" : "bg-warning/15 text-warning-foreground dark:text-warning"

  return (
    <div data-slot="offline-banner" data-phase={phase} {...props} className={cn(!visible && "contents", className)}>
      {/* Always mounted so screen readers hear every change, even the one that hides the banner. */}
      <span role="status" aria-live="polite" className="sr-only">{closed ? "" : spoken}</span>
      {visible ? (
        <div key={tone} className={cn(offlineBannerVariants({ placement, tone }), "animate-fade-in")}>
          <span aria-hidden className={cn("flex size-7 items-center justify-center rounded-full [&_svg]:size-3.5", iconTone)}>{icon}</span>
          <div aria-hidden className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="min-w-0 leading-snug">
              <span className="font-medium">{title}</span>
              {detail ? <span className="text-muted-foreground"> {phase === "offline" ? "" : "· "}{detail}</span> : null}
            </p>
            {phase === "syncing" ? (
              <ProgressBar aria-label="Sync progress" value={synced} maxValue={Math.max(total, 1)} className="flex items-center gap-2">
                {({ percentage }) => (
                  <>
                    <span className="h-1 max-w-56 flex-1 overflow-hidden rounded-full bg-info/15">
                      <span className="block h-full rounded-full bg-info transition-[width] duration-500 ease-out-expo" style={{ width: \`\${percentage ?? 0}%\` }} />
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">{synced} of {total}</span>
                  </>
                )}
              </ProgressBar>
            ) : null}
          </div>
          {phase === "offline" && pendingCount > 0 ? (
            <span className="shrink-0 rounded-full border bg-background px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
              <span className="sm:hidden">{pendingCount} queued</span>
              <span className="hidden sm:inline">{plural(pendingCount, "change")} queued</span>
            </span>
          ) : null}
          {action}
          {dismissible && phase === "offline" ? (
            <AriaButton
              aria-label="Dismiss"
              onPress={() => {
                setClosed(true)
                onDismiss?.()
              }}
              className="-mr-1 flex size-7 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors data-[hovered]:bg-foreground/5 data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-4"
            >
              <X />
            </AriaButton>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};