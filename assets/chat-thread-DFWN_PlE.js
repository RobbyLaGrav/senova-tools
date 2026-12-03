var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowDown } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { CopyButton } from "@/components/ui/copy-button"
import { AttachmentChip, type PromptAttachment } from "@/components/ui/prompt-input"

export interface ChatThreadProps extends React.ComponentProps<"div"> {
  /** Stick to the bottom as content grows while the reader is at the bottom. Default true. */
  autoScroll?: boolean
  /** Distance from the bottom (px) that still counts as "at the bottom". Default 80. */
  threshold?: number
  /** Classes for the inner column (width, padding, gap). */
  contentClassName?: string
}

/**
 * A scrolling conversation (role="log"). Follows new content while you're at the bottom, stays put when you scroll up,
 * and shows a "Jump to latest" button (with a dot when something new arrived). Compose AIMessage, UserMessage,
 * ToolCallCard, ReasoningTrace and ChatDaySeparator inside; give it a height.
 */
export function ChatThread({ autoScroll = true, threshold = 80, contentClassName, className, children, ...props }: ChatThreadProps) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const atBottom = React.useRef(true)
  const [showJump, setShowJump] = React.useState(false)
  const [unseen, setUnseen] = React.useState(false)

  const toBottom = React.useCallback((smooth: boolean) => {
    const el = scroller.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? "smooth" : "auto" })
  }, [])

  React.useEffect(() => {
    const el = scroller.current
    const inner = content.current
    if (!el || !inner) return
    toBottom(false)
    const onScroll = () => {
      const near = el.scrollHeight - el.scrollTop - el.clientHeight <= threshold
      atBottom.current = near
      setShowJump(!near)
      if (near) setUnseen(false)
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    let lastH = inner.offsetHeight
    const ro = new ResizeObserver(() => {
      const h = inner.offsetHeight
      if (h > lastH) {
        if (atBottom.current && autoScroll) toBottom(false)
        else setUnseen(true)
      }
      lastH = h
    })
    ro.observe(inner)
    return () => { el.removeEventListener("scroll", onScroll); ro.disconnect() }
  }, [autoScroll, threshold, toBottom])

  return (
    <div data-slot="chat-thread" className={cn("relative flex min-h-0 flex-col", className)} {...props}>
      <div ref={scroller} role="log" aria-label="Conversation" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-gutter:stable] [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <div ref={content} className={cn("mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6", contentClassName)}>
          {children}
        </div>
      </div>
      <div className={cn("pointer-events-none absolute inset-x-0 bottom-3 flex justify-center transition-all duration-300 ease-out-expo", showJump ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")}>
        <AriaButton
          onPress={() => { toBottom(true); setUnseen(false) }}
          aria-hidden={!showJump || undefined}
          excludeFromTabOrder={!showJump}
          className={cn(
            "flex h-8 cursor-default items-center gap-1.5 rounded-full border bg-popover pl-2.5 pr-3 text-xs font-medium text-popover-foreground shadow-lg outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            showJump && "pointer-events-auto",
          )}
        >
          <ArrowDown className="size-3.5" />
          {unseen ? "New messages" : "Jump to latest"}
          {unseen ? <span className="size-1.5 animate-pulse-soft rounded-full bg-primary" /> : null}
        </AriaButton>
      </div>
    </div>
  )
}

export interface ChatDaySeparatorProps extends React.ComponentProps<"div"> {
  /** A date, or a ready label like "Today". */
  date: Date | string
}

/** A quiet centred divider between days: "Today", "Yesterday" or a date. */
export function ChatDaySeparator({ date, className, ...props }: ChatDaySeparatorProps) {
  const label = typeof date === "string" ? date : dayLabel(date)
  return (
    <div role="separator" aria-label={label} className={cn("flex items-center gap-3 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground", className)} {...props}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
      {label}
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
    </div>
  )
}

function dayLabel(d: Date) {
  const today = new Date()
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((start(today) - start(d)) / 86_400_000)
  if (diff === 0) return "Today"
  if (diff === 1) return "Yesterday"
  return new Intl.DateTimeFormat(undefined, { weekday: diff < 7 ? "long" : undefined, month: "short", day: "numeric", year: d.getFullYear() === today.getFullYear() ? undefined : "numeric" }).format(d)
}

export interface UserMessageProps extends React.ComponentProps<"div"> {
  /** Plain text; line breaks are kept. */
  content: string
  name?: string
  /** Show the sender's avatar (for shared threads). */
  showAvatar?: boolean
  attachments?: PromptAttachment[]
  timestamp?: Date
}

/** The person's turn: a right-aligned soft bubble with optional attachments, a time and a copy action on hover. */
export function UserMessage({ content, name = "You", showAvatar, attachments, timestamp, className, ...props }: UserMessageProps) {
  const time = timestamp ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(timestamp) : null
  return (
    <div data-slot="user-message" className={cn("group/user flex justify-end gap-3", className)} {...props}>
      <div className="flex min-w-0 max-w-[80%] flex-col items-end gap-1.5">
        {attachments?.length ? <div className="flex flex-wrap justify-end gap-1.5">{attachments.map((a) => <AttachmentChip key={a.id} attachment={a} />)}</div> : null}
        <div className="whitespace-pre-wrap break-words rounded-[20px] rounded-br-md bg-muted px-4 py-2.5 text-[15px] leading-relaxed">
          <span className="sr-only">{name}: </span>
          {content}
        </div>
        <div className="flex h-6 items-center gap-1 text-[11px] text-muted-foreground opacity-0 transition-opacity group-hover/user:opacity-100 group-focus-within/user:opacity-100 [@media(hover:none)]:opacity-100">
          {time ? <span className="tabular-nums">{time}</span> : null}
          <CopyButton value={content} size="icon-xs" aria-label="Copy message" className="text-muted-foreground" />
        </div>
      </div>
      {showAvatar ? <Avatar name={name} size="sm" className="mt-0.5" /> : null}
    </div>
  )
}
`;export{e as default};