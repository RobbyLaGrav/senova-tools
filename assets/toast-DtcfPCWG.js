var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import {
  Button as AriaButton,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
  type QueuedToast,
} from "react-aria-components"
import { AlertCircle as CircleAlert, CircleCheck, Info, LoaderCircle, AlertTriangle as TriangleAlert, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export type ToastVariant = "default" | "success" | "error" | "warning" | "info" | "loading"

export interface ToastAction {
  label: string
  onAction: () => void
}

export interface ToastContent {
  title: React.ReactNode
  description?: React.ReactNode
  variant?: ToastVariant
  action?: ToastAction
  /** Internal: a pending promise rendered in place by toast.promise. */
  promise?: { promise: Promise<unknown>; success: React.ReactNode | ((v: unknown) => React.ReactNode); error: React.ReactNode | ((e: unknown) => React.ReactNode); timeout: number }
}

export interface ToastOptions {
  description?: React.ReactNode
  action?: ToastAction
  /** Milliseconds before auto-dismiss (default 5000; 0 keeps it until closed). Paused while hovered or focused. */
  timeout?: number
  onClose?: () => void
}

/**
 * The global toast queue. Toasts added anywhere render in the nearest <Toaster/>. Updates run inside a view transition
 * where the browser supports it, so toasts slide in and out smoothly.
 */
export const toastQueue = new ToastQueue<ToastContent>({
  maxVisibleToasts: 5,
  wrapUpdate(fn) {
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      const t = document.startViewTransition(() => flushSync(fn))
      // Another view transition (from the page) can interrupt this one; that rejects these promises but the update
      // itself still happened, so swallow them instead of logging an uncaught error.
      for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
    } else fn()
  },
})

function add(variant: ToastVariant, title: React.ReactNode, { timeout = 5000, description, action, onClose }: ToastOptions = {}) {
  return toastQueue.add({ title, description, action, variant }, { timeout: timeout || undefined, onClose })
}

/**
 * Show a toast: toast("Saved"), toast.success(...), toast.error(...), toast.info(...), toast.warning(...),
 * toast.promise(promise, { loading, success, error }). Each returns a key; toast.dismiss(key) closes it.
 */
export const toast = Object.assign((title: React.ReactNode, options?: ToastOptions) => add("default", title, options), {
  success: (title: React.ReactNode, options?: ToastOptions) => add("success", title, options),
  error: (title: React.ReactNode, options?: ToastOptions) => add("error", title, { timeout: 8000, ...options }),
  warning: (title: React.ReactNode, options?: ToastOptions) => add("warning", title, options),
  info: (title: React.ReactNode, options?: ToastOptions) => add("info", title, options),
  /** Shows a spinner toast that turns into a success or error toast in place when the promise settles. */
  promise<T>(promise: Promise<T>, msgs: { loading: React.ReactNode; success: React.ReactNode | ((value: T) => React.ReactNode); error: React.ReactNode | ((error: unknown) => React.ReactNode); description?: React.ReactNode }, timeout = 4000) {
    return toastQueue.add({
      title: msgs.loading,
      description: msgs.description,
      variant: "loading",
      promise: { promise, success: msgs.success as (v: unknown) => React.ReactNode, error: msgs.error, timeout },
    })
  },
  dismiss: (key: string) => toastQueue.close(key),
  clear: () => toastQueue.clear(),
})

const icons: Record<ToastVariant, React.ReactNode> = {
  default: null,
  success: <CircleCheck className="text-success" />,
  error: <CircleAlert className="text-destructive" />,
  warning: <TriangleAlert className="text-warning" />,
  info: <Info className="text-info" />,
  loading: <LoaderCircle className="animate-spin text-muted-foreground" />,
}

const toastCss = \`::view-transition-group(.senova-toast){animation-duration:.35s;animation-timing-function:cubic-bezier(.16,1,.3,1)}::view-transition-new(.senova-toast):only-child{animation:senova-toast-in .4s cubic-bezier(.16,1,.3,1)}::view-transition-old(.senova-toast):only-child{animation:senova-toast-out .2s ease-in forwards}@keyframes senova-toast-in{from{opacity:0;transform:translateY(60%) scale(.96)}}@keyframes senova-toast-out{to{opacity:0;transform:scale(.94)}}\`

function usePromiseState(toast: QueuedToast<ToastContent>) {
  const p = toast.content.promise
  const [state, setState] = React.useState<{ status: "pending" | "success" | "error"; title?: React.ReactNode }>({ status: "pending" })
  React.useEffect(() => {
    if (!p) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const settle = (status: "success" | "error", title: React.ReactNode) => {
      if (!alive) return
      setState({ status, title })
      timer = setTimeout(() => toastQueue.close(toast.key), p.timeout)
    }
    p.promise.then(
      (v) => settle("success", typeof p.success === "function" ? p.success(v) : p.success),
      (e) => settle("error", typeof p.error === "function" ? p.error(e) : p.error),
    )
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [p, toast.key])
  if (!p || state.status === "pending") return toast.content
  return { ...toast.content, title: state.title, variant: state.status as ToastVariant, description: undefined }
}

function ToastItem({ toast: queued, index, offset, expanded, top, frontHeight, onHeight }: { toast: QueuedToast<ToastContent>; index: number; offset: number; expanded: boolean; top: boolean; frontHeight?: number; onHeight: (key: string, h: number) => void }) {
  const content = usePromiseState(queued)
  const ref = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // Measure the natural height (scrollHeight), since collapsed cards are clamped to the front card's height.
    const ro = new ResizeObserver(() => onHeight(queued.key, el.scrollHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [queued.key, onHeight])
  const variant = content.variant ?? "default"
  const dir = top ? 1 : -1
  const transform = expanded ? \`translateY(\${dir * offset}px)\` : \`translateY(\${dir * index * 12}px) scale(\${1 - index * 0.05})\`
  return (
    <AriaToast
      ref={ref}
      toast={queued}
      style={{ transform, zIndex: 100 - index, height: !expanded && index > 0 && frontHeight ? frontHeight : undefined, opacity: !expanded && index > 2 ? 0 : 1, viewTransitionName: \`toast-\${queued.key.slice(1)}\`, viewTransitionClass: "senova-toast" } as React.CSSProperties}
      className={cn(
        "absolute inset-x-0 flex items-start gap-3 overflow-hidden rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg outline-none",
        top ? "top-0 origin-bottom" : "bottom-0 origin-top",
        "transition-[transform,opacity,height] duration-300 ease-out-expo [:root:active-view-transition_&]:transition-none",
        "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
        !expanded && index > 0 && "pointer-events-none [&>*]:opacity-0",
      )}
    >
      {icons[variant] ? <span aria-hidden className="mt-0.5 flex shrink-0 [&_svg]:size-[18px]">{icons[variant]}</span> : null}
      <AriaToastContent className="flex min-w-0 flex-1 flex-col gap-0.5 transition-opacity">
        <Text slot="title" className="text-sm font-medium leading-snug">{content.title}</Text>
        {content.description ? <Text slot="description" className="text-sm leading-snug text-muted-foreground">{content.description}</Text> : null}
      </AriaToastContent>
      {content.action ? (
        <AriaButton
          onPress={() => {
            content.action!.onAction()
            toastQueue.close(queued.key)
          }}
          className="shrink-0 cursor-default self-center rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background outline-none transition-opacity data-[hovered]:opacity-85 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2"
        >
          {content.action.label}
        </AriaButton>
      ) : null}
      <AriaButton slot="close" aria-label="Dismiss" className="-mr-1.5 -mt-1.5 shrink-0 cursor-default rounded-md p-1 text-muted-foreground outline-none transition-[color,background-color,opacity] data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
        <X className="size-4" />
      </AriaButton>
    </AriaToast>
  )
}

export interface ToasterProps {
  placement?: "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-left" | "top-center"
  /** Use another queue instead of the global one. */
  queue?: ToastQueue<ToastContent>
  /** Always show toasts expanded instead of stacked. */
  expand?: boolean
  className?: string
}

const placements = {
  "bottom-right": "bottom-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
}

/**
 * Renders the toast region once, near the root of your app. Toasts stack and fan out on hover or focus;
 * F6 jumps to the region, timers pause while you interact.
 */
export function Toaster({ placement = "bottom-right", queue = toastQueue, expand = false, className }: ToasterProps) {
  const [heights, setHeights] = React.useState<Record<string, number>>({})
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const onHeight = React.useCallback((key: string, h: number) => setHeights((prev) => (prev[key] === h ? prev : { ...prev, [key]: h })), [])
  const top = placement.startsWith("top")
  return (
    <>
      <style href="senova-toast-css" precedence="default">{toastCss}</style>
      <div
        className="contents"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
        }}
      >
      <AriaToastRegion
        queue={queue}
        className={cn("group fixed z-[60] w-[min(22rem,calc(100vw-2rem))] outline-none", placements[placement], className)}
      >
        {({ toast: t }) => {
          const list = queue.visibleToasts
          const index = list.findIndex((x) => x.key === t.key)
          const offset = list.slice(0, index).reduce((sum, x) => sum + (heights[x.key] ?? 64) + 8, 0)
          return <ToastItem toast={t} index={index} offset={offset} expanded={expand || hovered || focused} top={top} frontHeight={list[0] ? heights[list[0].key] : undefined} onHeight={onHeight} />
        }}
      </AriaToastRegion>
      </div>
    </>
  )
}
`;export{e as default};