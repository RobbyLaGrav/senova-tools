var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { KbdCombo } from "@/components/ui/kbd"
import { toast } from "@/components/ui/toast"
import { CircleCheck } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface UseUnsavedChangesOptions {
  /** Also ask the browser to confirm before closing or reloading the tab while dirty. Default true. */
  beforeUnload?: boolean
}

export interface UnsavedChanges {
  isDirty: boolean
  /** Increments each time someone tries to leave with unsaved changes. Pass to StickyActionBar's \`nudgeKey\`. */
  nudgeKey: number
  /** Shake the bar without a navigation attempt. */
  nudge: () => void
  /** Wrap in-app navigation: runs \`leave\` when clean, otherwise nudges the bar and returns false. */
  guard: (leave?: () => void) => boolean
}

/**
 * Tracks an unsaved form: wires the browser's beforeunload prompt while \`isDirty\`, and gives you \`guard(leave)\` for
 * in-app links plus a \`nudgeKey\` that makes the StickyActionBar shake when someone tries to leave.
 */
export function useUnsavedChanges(isDirty: boolean, { beforeUnload = true }: UseUnsavedChangesOptions = {}): UnsavedChanges {
  const [nudgeKey, setNudgeKey] = React.useState(0)
  const nudge = React.useCallback(() => setNudgeKey((n) => n + 1), [])

  React.useEffect(() => {
    if (!isDirty || !beforeUnload) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      // Older browsers need returnValue set to show the prompt.
      e.returnValue = ""
      nudge()
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [isDirty, beforeUnload, nudge])

  const guard = React.useCallback(
    (leave?: () => void) => {
      if (!isDirty) {
        leave?.()
        return true
      }
      nudge()
      return false
    },
    [isDirty, nudge],
  )

  return { isDirty, nudgeKey, nudge, guard }
}

export const stickyActionBarVariants = cva("z-30", {
  variants: {
    position: {
      /** Sticks to the bottom of the nearest scroll container. Takes no space: give the form some bottom padding. */
      container: "pointer-events-none sticky bottom-0 h-0",
      /** Fixed to the bottom of the viewport. */
      viewport: "pointer-events-none fixed inset-x-0 bottom-0",
    },
  },
  defaultVariants: { position: "container" },
})

const shakeCss = \`@keyframes senova-bar-shake{0%,100%{transform:translateX(0)}15%{transform:translateX(-7px)}30%{transform:translateX(6px)}45%{transform:translateX(-4px)}60%{transform:translateX(3px)}75%{transform:translateX(-1px)}}\`

export interface StickyActionBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Number of changed fields. The bar shows while this is above zero (or while \`isDirty\`). */
  changes?: number
  /** Show the bar without a count. Defaults to \`changes > 0\`. */
  isDirty?: boolean
  /** Replaces "You have 3 unsaved changes". */
  message?: React.ReactNode
  /** Save handler. Return a promise to show a pending state; a rejection shows an error toast and keeps the bar. */
  onSave: () => void | Promise<unknown>
  /** Throw the changes away. Runs after the confirm when \`confirmDiscard\` is on. */
  onDiscard: () => void
  /** Ask before discarding. Default true. */
  confirmDiscard?: boolean
  /** Force the pending state (otherwise derived from the promise \`onSave\` returns). */
  isPending?: boolean
  /** Toast after a successful save. Pass false for none. Default "Changes saved". Needs a <Toaster/> in the app. */
  successToast?: React.ReactNode | false
  /** After saving, keep the bar for a moment with "Saved just now". Default true. */
  showSaved?: boolean
  /** container: sticky to the bottom of the scroll box it sits in. viewport: fixed to the window's bottom edge. */
  position?: "container" | "viewport"
  /** Shake the bar whenever this number changes (from useUnsavedChanges). */
  nudgeKey?: number
  /** Save with Cmd/Ctrl+S while dirty. Default true. */
  shortcut?: boolean
  /** Default "Save changes" ("Save" on narrow bars). */
  saveLabel?: React.ReactNode
  discardLabel?: React.ReactNode
}

/**
 * A save bar for forms that slides in when there are unsaved changes, with Discard (confirmed) and Save (pending,
 * then a toast and "Saved just now"). Sticks to its scroll container or the viewport, saves on Cmd/Ctrl+S and shakes
 * on \`nudgeKey\` changes. Pair with \`useUnsavedChanges\` for beforeunload and in-app leave guards.
 */
export function StickyActionBar({
  changes = 0,
  isDirty: dirtyProp,
  message,
  onSave,
  onDiscard,
  confirmDiscard = true,
  isPending: pendingProp,
  successToast = "Changes saved",
  showSaved = true,
  position = "container",
  nudgeKey = 0,
  shortcut = true,
  saveLabel,
  discardLabel = "Discard",
  className,
  ...props
}: StickyActionBarProps) {
  const isDirty = dirtyProp ?? changes > 0
  const [saving, setSaving] = React.useState(false)
  const [justSaved, setJustSaved] = React.useState(false)
  const [shaking, setShaking] = React.useState(false)
  const [warning, setWarning] = React.useState(false)
  const [isMac, setIsMac] = React.useState(true)
  const pending = pendingProp ?? saving
  const state: "dirty" | "saved" | "hidden" = isDirty ? "dirty" : justSaved && showSaved ? "saved" : "hidden"

  React.useEffect(() => setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), [])

  // Shake on each new nudge (skip the initial value).
  const firstNudge = React.useRef(nudgeKey)
  React.useEffect(() => {
    if (nudgeKey === firstNudge.current) return
    setShaking(false)
    setWarning(true)
    const id = requestAnimationFrame(() => setShaking(true))
    const t = setTimeout(() => setWarning(false), 2800)
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(t)
    }
  }, [nudgeKey])

  React.useEffect(() => {
    if (!isDirty) setWarning(false)
  }, [isDirty])

  React.useEffect(() => {
    if (!justSaved) return
    const t = setTimeout(() => setJustSaved(false), 2600)
    return () => clearTimeout(t)
  }, [justSaved])

  const save = React.useCallback(async () => {
    if (pending || !isDirty) return
    try {
      const r = onSave()
      if (r instanceof Promise) {
        setSaving(true)
        await r
      }
      setJustSaved(true)
      if (successToast !== false) toast.success(successToast)
    } catch (err) {
      toast.error("Couldn't save your changes", { description: err instanceof Error ? err.message : "Please try again." })
    } finally {
      setSaving(false)
    }
  }, [pending, isDirty, onSave, successToast])

  React.useEffect(() => {
    if (!shortcut || !isDirty) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault()
        void save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [shortcut, isDirty, save])

  const noun = changes === 1 ? "change" : "changes"
  const text = message ?? (
    <>
      <span className="@md:hidden">{changes > 0 ? \`\${changes} unsaved \${noun}\` : "Unsaved changes"}</span>
      <span className="hidden @md:inline">{changes > 0 ? \`You have \${changes} unsaved \${noun}\` : "You have unsaved changes"}</span>
    </>
  )
  const discardButton = (
    <Button size="sm" variant="ghost" isDisabled={pending} onPress={confirmDiscard ? undefined : onDiscard}>
      {discardLabel}
    </Button>
  )

  return (
    <div className={cn(stickyActionBarVariants({ position }), className)} {...props}>
      <style href="senova-sticky-action-bar" precedence="default">{shakeCss}</style>
      <div className={cn("flex justify-center p-3", position === "container" && "absolute inset-x-0 bottom-0")}>
        <div
          role="region"
          aria-label="Unsaved changes"
          inert={state === "hidden"}
          onAnimationEnd={() => setShaking(false)}
          style={shaking ? { animation: "senova-bar-shake .5s cubic-bezier(.36,.07,.19,.97)" } : undefined}
          className={cn(
            "@container pointer-events-auto flex min-h-12 w-full max-w-xl flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-popover py-2 pl-4 pr-2 text-sm text-popover-foreground shadow-lg ring-1 ring-black/[0.03] transition-[translate,opacity,box-shadow,border-color] duration-300 ease-out-expo dark:ring-white/5",
            state === "hidden" ? "pointer-events-none translate-y-[calc(100%+1rem)] opacity-0" : "translate-y-0 opacity-100",
            warning && "border-warning/60 shadow-warning/15",
          )}
        >
          <div aria-live="polite" className="flex min-w-0 flex-1 items-center gap-2.5">
            {state === "saved" ? (
              <>
                <CircleCheck className="size-4 shrink-0 text-success" />
                <span className="font-medium">Saved just now</span>
              </>
            ) : (
              <>
                <span aria-hidden className="relative flex size-2 shrink-0">
                  <span className="absolute inset-0 animate-ping-slow rounded-full bg-warning/60" />
                  <span className="relative size-2 rounded-full bg-warning" />
                </span>
                <span className="truncate font-medium">{warning ? (
                    <>
                      <span className="@md:hidden">Save or discard first</span>
                      <span className="hidden @md:inline">Save or discard before you leave</span>
                    </>
                  ) : (
                    text
                  )}</span>
              </>
            )}
          </div>
          {state === "saved" ? null : (
            <div className="ml-auto flex items-center gap-1.5">
              {confirmDiscard ? (
                <ConfirmPopover
                  title={changes > 0 ? \`Discard \${changes} \${changes === 1 ? "change" : "changes"}?\` : "Discard your changes?"}
                  description="Fields go back to their last saved values. This can't be undone."
                  confirmLabel="Discard"
                  onConfirm={onDiscard}
                >
                  {discardButton}
                </ConfirmPopover>
              ) : (
                discardButton
              )}
              <Button size="sm" onPress={() => void save()} isPending={pending} aria-keyshortcuts={shortcut ? (isMac ? "Meta+S" : "Control+S") : undefined}>
                {saveLabel ?? (
                  <>
                    <span className="@md:hidden">Save</span>
                    <span className="hidden @md:inline">Save changes</span>
                  </>
                )}
                {shortcut ? <KbdCombo keys={isMac ? ["mod", "S"] : ["Ctrl", "S"]} variant="inverted" size="sm" className="-mr-1 hidden @md:inline-flex" /> : null}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};