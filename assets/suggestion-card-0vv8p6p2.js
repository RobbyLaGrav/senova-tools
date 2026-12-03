var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { CornerDownLeft, Info, Paperclip, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChangePreview, type ChangePreviewProps, type FieldChange } from "@/components/ui/change-preview"
import { AssistantMark } from "@/components/ui/provenance-tag"
import { toast } from "@/components/ui/toast"

export type SuggestionStatus = "open" | "accepted" | "dismissed"

interface SuggestionContextValue {
  status: SuggestionStatus
  accept: () => void
  dismiss: () => void
}
const SuggestionContext = React.createContext<SuggestionContextValue | null>(null)

/** Read the surrounding SuggestionCard's status and its accept / dismiss actions (for custom parts). */
export function useSuggestion() {
  const ctx = React.useContext(SuggestionContext)
  if (!ctx) throw new Error("useSuggestion must be used inside <SuggestionCard>")
  return ctx
}

export interface SuggestionCardProps extends Omit<React.ComponentProps<"section">, "onKeyDown"> {
  /**
   * Apply the change. Return a function that reverts it and the card shows a toast with Undo; undoing brings the card back.
   */
  onAccept?: () => void | (() => void)
  /** Called on "Not now", the dismiss button or Esc. */
  onDismiss?: () => void
  /** Toast title after accepting (default "Done"). */
  acceptedMessage?: React.ReactNode
  /** Toast description after accepting. */
  acceptedDescription?: React.ReactNode
  /** Notified whenever the card opens, is accepted or dismissed (also after Undo). */
  onStatusChange?: (status: SuggestionStatus) => void
  /** Accessible name for the region (default "Suggested change"). */
  "aria-label"?: string
}

/**
 * One concrete, evidence-backed proposal from the assistant: what it noticed, the evidence, the exact changes and Accept / Not now.
 * Enter accepts and Esc dismisses while the card itself is focused. \`onAccept\` may return an undo function for a toast with Undo.
 */
export function SuggestionCard({ onAccept, onDismiss, acceptedMessage = "Done", acceptedDescription, onStatusChange, className, children, "aria-label": ariaLabel = "Suggested change", ...props }: SuggestionCardProps) {
  const [status, setStatusState] = React.useState<SuggestionStatus>("open")
  const setStatus = React.useCallback((s: SuggestionStatus) => { setStatusState(s); onStatusChange?.(s) }, [onStatusChange])

  const accept = React.useCallback(() => {
    const undo = onAccept?.()
    setStatus("accepted")
    toast.success(acceptedMessage, {
      description: acceptedDescription,
      action: typeof undo === "function" ? { label: "Undo", onAction: () => { undo(); setStatus("open") } } : undefined,
    })
  }, [onAccept, acceptedMessage, acceptedDescription, setStatus])

  const dismiss = React.useCallback(() => { onDismiss?.(); setStatus("dismissed") }, [onDismiss, setStatus])
  const value = React.useMemo(() => ({ status, accept, dismiss }), [status, accept, dismiss])

  if (status !== "open") return null
  return (
    <SuggestionContext.Provider value={value}>
      <section
        data-slot="suggestion-card"
        aria-label={ariaLabel}
        aria-keyshortcuts="Enter Escape"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.defaultPrevented) return
          if (e.key === "Escape") { e.preventDefault(); dismiss() }
          else if (e.key === "Enter" && e.target === e.currentTarget) { e.preventDefault(); accept() }
        }}
        className={cn(
          "@container/suggestion animate-fade-in overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm outline-none",
          "focus-visible:ring-[3px] focus-visible:ring-ring",
          className,
        )}
        {...props}
      >
        {children}
      </section>
    </SuggestionContext.Provider>
  )
}

export interface SuggestionContentProps extends React.ComponentProps<"div"> {
  /** A picture of the thing it is about (photo, logo, icon tile), shown at the left from ~28rem wide. */
  media?: React.ReactNode
}

/** The padded body of a SuggestionCard: header, title, body and evidence go here. */
export function SuggestionContent({ media, className, children, ...props }: SuggestionContentProps) {
  return (
    <div data-slot="suggestion-content" className={cn("flex gap-4 p-4 @md/suggestion:p-5", className)} {...props}>
      {media ? <div className="hidden shrink-0 @md/suggestion:block">{media}</div> : null}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export interface SuggestionHeaderProps extends React.ComponentProps<"div"> {
  /** When the assistant noticed it, e.g. "08:12". */
  noticedAt?: string
  /** Who is suggesting (default "Assistant"). */
  label?: string
  /** Show the dismiss (x) button (default true). */
  dismissible?: boolean
}

/** The assistant mark, "Assistant · noticed at 08:12" and a dismiss button. Extra children sit before the button. */
export function SuggestionHeader({ noticedAt, label = "Assistant", dismissible = true, className, children, ...props }: SuggestionHeaderProps) {
  const { dismiss } = useSuggestion()
  return (
    <div data-slot="suggestion-header" className={cn("flex min-h-7 items-center gap-2 text-xs text-muted-foreground", className)} {...props}>
      <AssistantMark size={16} label={\`\${label} (AI)\`} />
      <span className="min-w-0 truncate">
        <span className="font-medium text-info">{label}</span>
        {noticedAt ? <> · noticed at <time className="tabular-nums">{noticedAt}</time></> : null}
      </span>
      {children}
      {dismissible ? (
        <Button variant="ghost" size="icon-xs" aria-label="Dismiss suggestion" className="-my-1 -mr-1.5 ml-auto" onPress={dismiss}>
          <X />
        </Button>
      ) : null}
    </div>
  )
}

/** The headline: what the assistant noticed, as a plain statement. */
export function SuggestionTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="suggestion-title" className={cn("mt-1 text-base font-semibold leading-snug tracking-[-0.01em] text-balance", className)} {...props} />
}

/** One or two sentences: why, and the question being asked. */
export function SuggestionBody({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="suggestion-body" className={cn("mt-1 text-sm leading-relaxed text-foreground/70", className)} {...props} />
}

/** A list of SuggestionEvidenceItem: what the suggestion is based on. */
export function SuggestionEvidence({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="suggestion-evidence" aria-label="Evidence" className={cn("mt-3 flex flex-wrap items-start gap-2", className)} {...props} />
}

export type SuggestionEvidenceItemProps = {
  className?: string
} & (
  | { kind: "attachment"; name: string; meta?: string; onPress?: () => void }
  | { kind: "quote"; children: React.ReactNode; cite?: React.ReactNode }
  | { kind: "note"; children: React.ReactNode }
)

/** A piece of evidence: an attachment chip (pressable), a quoted line with its source, or a short note. */
export function SuggestionEvidenceItem(props: SuggestionEvidenceItemProps) {
  if (props.kind === "attachment") {
    const inner = (
      <>
        <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{props.name}</span>
        {props.meta ? <span className="shrink-0 text-muted-foreground">· {props.meta}</span> : null}
      </>
    )
    const chip = "inline-flex h-7 max-w-full items-center gap-1.5 rounded-md border bg-background px-2 text-[12.5px]"
    return (
      <li className={cn("min-w-0 max-w-full", props.className)}>
        {props.onPress ? (
          <AriaButton onPress={props.onPress} aria-label={\`Open \${props.name}\`} className={cn(chip, "outline-none transition-colors data-[hovered]:border-input data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring")}>
            {inner}
          </AriaButton>
        ) : (
          <span className={chip}>{inner}</span>
        )}
      </li>
    )
  }
  if (props.kind === "quote")
    return (
      <li className={cn("w-full", props.className)}>
        <figure className="border-l-2 border-info/40 py-0.5 pl-3">
          <blockquote className="text-[13px] leading-relaxed text-foreground/80 italic">“{props.children}”</blockquote>
          {props.cite ? <figcaption className="mt-0.5 text-xs text-muted-foreground">{props.cite}</figcaption> : null}
        </figure>
      </li>
    )
  return (
    <li className={cn("flex w-full items-start gap-1.5 text-[12.5px] leading-relaxed text-muted-foreground", props.className)}>
      <Info className="mt-[3px] size-3.5 shrink-0" />
      <span>{props.children}</span>
    </li>
  )
}

/** The bar under the content that holds SuggestionChanges and SuggestionActions; stacks on narrow cards. */
export function SuggestionFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="suggestion-footer"
      className={cn("flex flex-col gap-3 border-t bg-muted/40 px-4 py-3 @xl/suggestion:flex-row @xl/suggestion:items-center @md/suggestion:px-5", className)}
      {...props}
    />
  )
}

export interface SuggestionChangesProps extends Omit<ChangePreviewProps, "changes"> {
  /** The exact field changes accepting will make. */
  changes: FieldChange[]
}

/** The exact changes accepting will make, as an inline ChangePreview by default. */
export function SuggestionChanges({ changes, variant = "inline", className, ...props }: SuggestionChangesProps) {
  return <ChangePreview aria-label="Changes" changes={changes} variant={variant} className={cn("min-w-0 flex-1", className)} {...props} />
}

export interface SuggestionActionsProps extends React.ComponentProps<"div"> {
  /** Label of the primary action, naming what happens, e.g. "Move to Won". */
  acceptLabel: React.ReactNode
  /** Label of the dismiss action (default "Not now"). */
  dismissLabel?: React.ReactNode
}

/** "Not now" and the primary action (with the Enter hint). Extra children sit between them. */
export function SuggestionActions({ acceptLabel, dismissLabel = "Not now", className, children, ...props }: SuggestionActionsProps) {
  const { accept, dismiss } = useSuggestion()
  return (
    <div data-slot="suggestion-actions" className={cn("flex shrink-0 flex-wrap items-center justify-end gap-2 @xl/suggestion:ml-auto", className)} {...props}>
      <Button variant="ghost" size="sm" onPress={dismiss}>{dismissLabel}</Button>
      {children}
      <Button size="sm" onPress={accept}>
        {acceptLabel}
        <CornerDownLeft aria-hidden className="size-3.5 opacity-60" />
      </Button>
    </div>
  )
}
`;export{e as default};