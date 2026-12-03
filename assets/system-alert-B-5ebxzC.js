var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  Heading,
  Input as AriaInput,
  Label as AriaLabel,
  Modal,
  ModalOverlay,
  TextField as AriaTextField,
  Text,
} from "react-aria-components"
import { UNSAFE_PortalProvider } from "react-aria"
import { cva } from "class-variance-authority"
import { Checkbox } from "@/components/ui/checkbox"
import { Spinner } from "@/components/ui/spinner"
import { inputStyles } from "@/components/ui/field"
import { cn } from "@/lib/utils"

export type SystemAlertRole = "default" | "cancel" | "destructive"

/** What an action receives: the text typed in the input and whether "Don't ask again" was ticked. */
export interface SystemAlertResult {
  value: string
  dontAskAgain: boolean
}

export interface SystemAlertAction {
  /** Stable key. Defaults to the label. */
  id?: string
  label: string
  /** "cancel" runs on Esc and never needs confirming; "destructive" is tinted red; "default" is a normal choice. Default "default". */
  role?: SystemAlertRole
  /** The action Enter runs and the one drawn as primary. Defaults to the first "default"-role action. Destructive actions are never preferred implicitly. */
  isPreferred?: boolean
  /** Disable the action, or decide from the current input and checkbox (e.g. disable "Rename" while the name is empty). */
  isDisabled?: boolean | ((state: SystemAlertResult) => boolean)
  /** Runs when chosen. Return \`false\` (or a promise of false) to keep the alert open; throw to show the error inside the alert. */
  onAction?: (state: SystemAlertResult) => void | boolean | Promise<void | boolean>
}

export interface SystemAlertInput {
  /** Accessible label for the field (shown above it when \`showLabel\`). */
  label: string
  showLabel?: boolean
  placeholder?: string
  defaultValue?: string
  /** Return an error message to show under the field and disable the preferred action. */
  validate?: (value: string) => string | null | undefined
  /** The preferred action stays disabled while the field is empty. Default true. */
  isRequired?: boolean
  /** Select the default text on open so typing replaces it (handy for renames). Default true. */
  selectOnOpen?: boolean
  maxLength?: number
  autoComplete?: string
}

export interface SystemAlertProps {
  /** Controlled open state. */
  isOpen?: boolean
  defaultOpen?: boolean
  /** Called with false after an action runs (or Esc runs cancel). */
  onOpenChange?: (open: boolean) => void
  title: React.ReactNode
  message?: React.ReactNode
  /** Optional icon above the title. Tinted red when the alert has a destructive action. */
  icon?: React.ReactNode
  /** One to three actions. */
  actions: SystemAlertAction[]
  /** Adds a single text field (e.g. "Name this folder"). */
  input?: SystemAlertInput
  /** Adds a "Don't ask again" checkbox; pass a string to change its label. */
  dontAskAgain?: boolean | string
  /** "auto" stacks three actions or long labels and puts two short ones side by side. Default "auto". */
  layout?: "auto" | "stacked" | "inline"
  /** Tapping the dimmed backdrop runs cancel. Default false: important decisions need an explicit choice. */
  isDismissable?: boolean
  /** Position inside the nearest positioned parent (a phone frame, a panel) instead of the viewport. */
  contained?: boolean
  className?: string
}

export const systemAlertActionVariants = cva(
  [
    "relative flex min-h-10 w-full cursor-default items-center justify-center rounded-xl px-3 py-2 text-center text-[15px] leading-tight outline-none",
    "transition-[background-color,transform,box-shadow] duration-150 data-[pressed]:scale-[0.97]",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-45",
  ],
  {
    variants: {
      tone: {
        preferred: "bg-primary font-semibold text-primary-foreground shadow-sm shadow-primary/25 data-[hovered]:bg-primary/90",
        default: "bg-primary/10 font-medium text-primary data-[hovered]:bg-primary/15",
        cancel: "bg-muted font-medium text-foreground data-[hovered]:bg-muted/70 dark:bg-foreground/10",
        destructive: "bg-destructive font-semibold text-destructive-foreground shadow-sm shadow-destructive/25 data-[hovered]:bg-destructive/90",
        destructiveSoft: "bg-destructive/10 font-semibold text-destructive data-[hovered]:bg-destructive/15",
      },
    },
    defaultVariants: { tone: "default" },
  },
)

const LONG_LABEL = 13

function keyOf(a: SystemAlertAction, i: number) {
  return a.id ?? \`\${a.label}-\${i}\`
}

function preferredOf(actions: SystemAlertAction[]) {
  return actions.find((a) => a.isPreferred) ?? actions.find((a) => (a.role ?? "default") === "default")
}

/**
 * A centred alert for an important decision: title, message and 1-3 actions with roles (default, cancel,
 * destructive), an optional text field and "Don't ask again". Enter runs the preferred action, Esc runs cancel, and
 * focus is trapped (React Aria modal, \`role="alertdialog"\`). Enter never runs a destructive action: an alert whose main
 * choice is destructive focuses Cancel first. Use \`contained\` inside a DeviceFrame or panel.
 */
export function SystemAlert({
  isOpen: openProp,
  defaultOpen = false,
  onOpenChange,
  contained = false,
  isDismissable = false,
  ...rest
}: SystemAlertProps) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const isOpen = openProp ?? openState
  const setOpen = React.useCallback(
    (o: boolean) => {
      if (openProp === undefined) setOpenState(o)
      onOpenChange?.(o)
    },
    [openProp, onOpenChange],
  )
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null)
  const cancel = rest.actions.find((a) => a.role === "cancel")
  // Esc and backdrop taps run the cancel action, so they need one to exist.
  const runCancelRef = React.useRef<() => void>(() => {})

  const overlay = (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(o) => {
        if (!o) runCancelRef.current()
      }}
      isDismissable={isDismissable && !!cancel}
      isKeyboardDismissDisabled={!cancel}
      className={cn(
        "inset-0 z-50 flex items-center justify-center bg-black/40 p-6 backdrop-blur-[3px] dark:bg-black/55",
        "data-[entering]:animate-[fade-in_0.2s_ease-out_both] data-[exiting]:animate-[fade-out_0.16s_ease-in_both]",
        contained ? "absolute" : "fixed",
      )}
    >
      <Modal className="w-full max-w-[288px] outline-none data-[entering]:animate-[zoom-in_0.32s_var(--ease-spring)_both] data-[exiting]:animate-zoom-out">
        <AlertBody {...rest} close={() => setOpen(false)} runCancelRef={runCancelRef} />
      </Modal>
    </ModalOverlay>
  )

  if (!contained) return overlay
  return (
    <div ref={setAnchor} data-slot="system-alert-anchor" className="pointer-events-none absolute inset-0 z-50 *:pointer-events-auto">
      {anchor ? <UNSAFE_PortalProvider getContainer={() => anchor}>{overlay}</UNSAFE_PortalProvider> : null}
    </div>
  )
}

function AlertBody({
  title,
  message,
  icon,
  actions,
  input,
  dontAskAgain,
  layout = "auto",
  className,
  close,
  runCancelRef,
}: Omit<SystemAlertProps, "isOpen" | "defaultOpen" | "onOpenChange" | "contained" | "isDismissable"> & {
  close: () => void
  runCancelRef: React.RefObject<() => void>
}) {
  const [value, setValue] = React.useState(input?.defaultValue ?? "")
  const [dontAsk, setDontAsk] = React.useState(false)
  const [pending, setPending] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const state: SystemAlertResult = { value, dontAskAgain: dontAsk }

  const invalid = input?.validate?.(value) || null
  const empty = !!input && (input.isRequired ?? true) && !value.trim()
  const preferred = preferredOf(actions)
  const destructive = actions.some((a) => a.role === "destructive")
  const cancel = actions.find((a) => a.role === "cancel")

  const disabledOf = (a: SystemAlertAction) => {
    if (pending) return true
    if (a.role !== "cancel" && a === preferred && (invalid || empty)) return true
    return typeof a.isDisabled === "function" ? a.isDisabled(state) : !!a.isDisabled
  }

  const run = async (a: SystemAlertAction, i: number) => {
    if (disabledOf(a)) return
    setError(null)
    const key = keyOf(a, i)
    try {
      const r = a.onAction?.(state)
      if (r && typeof (r as Promise<unknown>).then === "function") {
        setPending(key)
        const v = await r
        setPending(null)
        if (v === false) return
      } else if (r === false) return
      close()
    } catch (e) {
      setPending(null)
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.")
    }
  }

  runCancelRef.current = () => {
    if (cancel && !pending) void run(cancel, actions.indexOf(cancel))
  }

  React.useEffect(() => {
    if (input && (input.selectOnOpen ?? true)) inputRef.current?.select()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const stacked = layout === "stacked" || (layout === "auto" && (actions.length > 2 || actions.some((a) => a.label.length > LONG_LABEL)))
  // Cancel sits at the bottom of a stack and on the left of a pair, where the thumb expects the way out.
  const ordered = actions
    .map((a, i) => ({ a, i }))
    .sort((x, y) => {
      const cx = x.a.role === "cancel" ? 1 : 0
      const cy = y.a.role === "cancel" ? 1 : 0
      return stacked ? cx - cy : cy - cx
    })
  // Safe first focus: the field, else the preferred action (never destructive), else Cancel.
  const focusKey = input ? null : preferred ? keyOf(preferred, actions.indexOf(preferred)) : cancel ? keyOf(cancel, actions.indexOf(cancel)) : null

  // A destructive action is solid only when it is the main choice; next to a preferred action it's a tint, so the
  // two never look alike.
  const toneOf = (a: SystemAlertAction) =>
    a.role === "destructive" ? (preferred ? "destructiveSoft" : "destructive") : a.role === "cancel" ? "cancel" : a === preferred ? "preferred" : "default"

  return (
    <AriaDialog
      role="alertdialog"
      className={cn(
        "flex flex-col gap-4 rounded-[22px] border bg-popover/95 p-5 text-popover-foreground shadow-xl outline-none backdrop-blur-xl supports-[backdrop-filter]:bg-popover/85",
        className,
      )}
    >
      <div
        className="contents"
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing || e.defaultPrevented) return
          const t = e.target as HTMLElement
          // Buttons and the checkbox handle Enter themselves; anywhere else (the field, the dialog) runs the preferred action.
          if (t.closest("button, [role=button], a, input[type=checkbox]")) return
          if (!preferred) return
          e.preventDefault()
          void run(preferred, actions.indexOf(preferred))
        }}
      >
      <div className="flex flex-col items-center gap-1.5 text-center">
        {icon ? (
          <span
            aria-hidden
            className={cn(
              "mb-1.5 flex size-11 items-center justify-center rounded-2xl [&_svg]:size-5.5",
              destructive ? "bg-destructive/12 text-destructive" : "bg-primary/10 text-primary",
            )}
          >
            {icon}
          </span>
        ) : null}
        <Heading slot="title" className="text-balance text-[16px] font-semibold leading-snug tracking-tight">
          {title}
        </Heading>
        {message ? <div className="text-pretty text-[13px] leading-snug text-muted-foreground">{message}</div> : null}
      </div>

      {input ? (
        <AriaTextField
          value={value}
          onChange={setValue}
          isInvalid={!!invalid}
          maxLength={input.maxLength}
          autoComplete={input.autoComplete ?? "off"}
          autoFocus
          aria-label={input.showLabel ? undefined : input.label}
          className="-mt-1 flex flex-col gap-1.5"
        >
          {input.showLabel ? <AriaLabel className="text-[13px] font-medium">{input.label}</AriaLabel> : null}
          <AriaInput ref={inputRef} placeholder={input.placeholder} className={cn(inputStyles, "h-10 rounded-xl bg-background text-[15px]")} />
          {invalid ? (
            <Text slot="errorMessage" className="text-[12px] font-medium text-destructive">
              {invalid}
            </Text>
          ) : null}
        </AriaTextField>
      ) : null}

      {dontAskAgain ? (
        <Checkbox size="sm" isSelected={dontAsk} onChange={setDontAsk} className="-mt-1 self-center">
          {typeof dontAskAgain === "string" ? dontAskAgain : "Don't ask again"}
        </Checkbox>
      ) : null}

      {error ? (
        <p role="alert" className="-mt-1 rounded-lg bg-destructive/10 px-3 py-2 text-center text-[12px] font-medium text-destructive">
          {error}
        </p>
      ) : null}

      <div className={cn("gap-2", stacked ? "flex flex-col" : actions.length === 2 ? "grid grid-cols-2" : "flex")}>
        {ordered.map(({ a, i }) => {
          const key = keyOf(a, i)
          return (
            <AriaButton
              key={key}
              autoFocus={key === focusKey}
              isDisabled={disabledOf(a) && pending !== key}
              isPending={pending === key}
              onPress={() => void run(a, i)}
              aria-keyshortcuts={a === preferred ? "Enter" : a === cancel ? "Escape" : undefined}
              data-role={a.role ?? "default"}
              className={systemAlertActionVariants({ tone: toneOf(a) })}
            >
              {pending === key ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <Spinner />
                </span>
              ) : null}
              <span className={cn(pending === key && "invisible")}>{a.label}</span>
            </AriaButton>
          )
        })}
      </div>
      </div>
    </AriaDialog>
  )
}
`;export{e as default};