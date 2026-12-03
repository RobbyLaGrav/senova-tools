var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, ToggleButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { RefreshCw, Sparkles, ThumbsDown, ThumbsUp } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Markdown } from "@/components/ui/markdown"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { useStreamingText } from "@/components/ui/streaming-text"

const CARET_CSS =
  "@keyframes senova-ai-caret{0%,100%{opacity:1}50%{opacity:.3}}" +
  "[data-ai-streaming]>:is(p,h1,h2,h3,h4,h5,h6,blockquote):last-child::after,[data-ai-streaming]>:is(ul,ol):last-child>li:last-child::after{" +
  "content:'';display:inline-block;width:.42em;height:1.05em;margin-left:.15em;transform:translateY(.16em);border-radius:3px;" +
  "background:linear-gradient(var(--primary),color-mix(in oklch,var(--primary) 50%,transparent));box-shadow:0 0 10px var(--primary);animation:senova-ai-caret 1.1s ease-in-out infinite}" +
  "@media (prefers-reduced-motion:reduce){[data-ai-streaming] *::after{animation:none!important}}"

export type AIFeedback = "up" | "down" | null

/** A quiet icon button with a tooltip, for message action rows. */
export function MessageAction({ label, className, children, ...props }: AriaButtonProps & { label: string }) {
  return (
    <TooltipTrigger delay={400}>
      <AriaButton
        aria-label={label}
        {...props}
        className={composeRenderProps(className, (c) => cn(buttonVariants({ variant: "ghost", size: "icon-xs" }), "text-muted-foreground data-[hovered]:text-foreground", c))}
      >
        {children}
      </AriaButton>
      <Tooltip>{label}</Tooltip>
    </TooltipTrigger>
  )
}

const FEEDBACK_REASONS = ["Not accurate", "Missed the point", "Too long", "Outdated", "Unsafe"]

export interface AIMessageProps extends Omit<React.ComponentProps<"article">, "content"> {
  /** Markdown body. While \`streaming\`, pass the text so far; the reveal is smoothed token by token. */
  content: string
  /** The model is still generating: smooths the reveal, shows the caret and hides the action row. */
  streaming?: boolean
  /** Assistant display name. Default "Assistant". */
  name?: string
  /** Model label shown in the footer, e.g. "Atlas 2 Pro". */
  model?: string
  /** When the reply was sent. */
  timestamp?: Date
  /** Extra footer detail such as "1.8s" or "412 tokens". */
  meta?: React.ReactNode
  /** Replaces the default gradient mark. */
  avatar?: React.ReactNode
  feedback?: AIFeedback
  defaultFeedback?: AIFeedback
  onFeedbackChange?: (value: AIFeedback, reason?: string) => void
  onRegenerate?: () => void
  /** Show the action row always, on hover/focus only, or never. Default "hover". */
  actions?: "always" | "hover" | "never"
  /** Content above the body: a ReasoningTrace, ToolCallCards, an AgentPlan. */
  before?: React.ReactNode
  /** Content below the body: sources, attachments. */
  after?: React.ReactNode
}

/**
 * An assistant reply: no bubble, a gradient mark, a markdown body that streams with a soft caret, and an action row
 * (copy, regenerate, thumbs up/down with a reason picker) plus model and time. Put reasoning and tool calls in \`before\`.
 */
export function AIMessage({
  content, streaming = false, name = "Assistant", model, timestamp, meta, avatar, feedback, defaultFeedback = null, onFeedbackChange,
  onRegenerate, actions = "hover", before, after, className, ...props
}: AIMessageProps) {
  const smooth = useStreamingText(content, { active: streaming, speed: 55 })
  const visible = smooth.text
  const isLive = streaming || !smooth.done
  const [fbInternal, setFbInternal] = React.useState<AIFeedback>(defaultFeedback)
  const fb = feedback !== undefined ? feedback : fbInternal
  const [askReason, setAskReason] = React.useState(false)
  const [reason, setReason] = React.useState<string | null>(null)

  const setFb = (v: AIFeedback, r?: string) => {
    if (feedback === undefined) setFbInternal(v)
    onFeedbackChange?.(v, r)
  }

  const time = timestamp ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(timestamp) : null

  return (
    <article data-slot="ai-message" aria-busy={isLive || undefined} className={cn("group/ai-message flex w-full gap-3.5", className)} {...props}>
      <style href="senova-ai-message" precedence="senova">{CARET_CSS}</style>
      <div className="shrink-0 pt-0.5">
        {avatar ?? (
          <span aria-hidden className="relative flex size-7 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-brand-from to-brand-to text-white shadow-sm shadow-brand-to/30">
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.45),transparent_55%)]" />
            <Sparkles className={cn("relative size-3.5", isLive && "animate-pulse-soft")} />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex h-7 items-center gap-2 text-[13px]">
          <span className="font-semibold tracking-tight">{name}</span>
          {model ? <span className="truncate text-muted-foreground">{model}</span> : null}
        </div>
        {before ? <div className="mb-3 mt-1 flex flex-col gap-2">{before}</div> : null}
        {visible || !isLive ? (
          <Markdown data-ai-streaming={isLive || undefined} className="mt-0.5 max-w-none text-[15px] leading-relaxed [&>:first-child]:mt-0">
            {visible}
          </Markdown>
        ) : (
          <div className="mt-2 flex h-5 items-center gap-1" aria-label="Generating">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-pulse-soft rounded-full bg-muted-foreground/60" style={{ animationDelay: \`\${i * 160}ms\` }} />
            ))}
          </div>
        )}
        <span className="sr-only" aria-live="polite">{!isLive ? "" : "Generating response"}</span>
        {after && !isLive ? <div className="mt-3">{after}</div> : null}
        {actions !== "never" && !isLive ? (
          <div
            className={cn(
              "mt-2 flex flex-wrap items-center gap-0.5 transition-opacity duration-200",
              actions === "hover" && fb === null && !askReason && "opacity-0 group-hover/ai-message:opacity-100 group-focus-within/ai-message:opacity-100 [@media(hover:none)]:opacity-100",
            )}
          >
            <TooltipTrigger delay={400}>
              <CopyButton value={content} size="icon-xs" className="text-muted-foreground data-[hovered]:text-foreground" aria-label="Copy reply" />
              <Tooltip>Copy</Tooltip>
            </TooltipTrigger>
            {onRegenerate ? (
              <MessageAction label="Regenerate" onPress={onRegenerate} className="group/regen">
                <RefreshCw className="transition-transform duration-500 ease-out-expo group-data-[pressed]/regen:rotate-180" />
              </MessageAction>
            ) : null}
            <span className="mx-1 h-4 w-px bg-border" aria-hidden />
            {(["up", "down"] as const).map((v) => {
              const Icon = v === "up" ? ThumbsUp : ThumbsDown
              const label = v === "up" ? "Good response" : "Bad response"
              return (
                <TooltipTrigger key={v} delay={400}>
                  <ToggleButton
                    aria-label={label}
                    isSelected={fb === v}
                    onChange={(sel) => {
                      setFb(sel ? v : null)
                      setAskReason(sel && v === "down")
                      setReason(null)
                    }}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon-xs" }),
                      "text-muted-foreground data-[hovered]:text-foreground",
                      "data-[selected]:text-foreground [&[data-selected]_svg]:fill-current [&[data-selected]_svg]:animate-[icon-pop_0.35s_ease-out]",
                      v === "down" && "data-[selected]:text-destructive",
                    )}
                  >
                    <Icon />
                  </ToggleButton>
                  <Tooltip>{label}</Tooltip>
                </TooltipTrigger>
              )
            })}
            <span className="ml-auto flex items-center gap-1.5 pl-3 text-xs text-muted-foreground tabular-nums">
              {[time, meta].filter(Boolean).map((part, i) => (
                <React.Fragment key={i}>
                  {i > 0 ? <span aria-hidden className="size-0.5 rounded-full bg-current opacity-60" /> : null}
                  <span>{part}</span>
                </React.Fragment>
              ))}
            </span>
          </div>
        ) : null}
        {askReason && fb === "down" ? (
          <div role="group" aria-label="What went wrong?" className="mt-2 flex animate-slide-in-top flex-wrap items-center gap-1.5 rounded-xl border bg-muted/40 p-2 pl-3">
            <span className="mr-1 text-xs font-medium text-muted-foreground">{reason ? "Thanks, that helps." : "What went wrong?"}</span>
            {FEEDBACK_REASONS.map((r) => (
              <AriaButton
                key={r}
                onPress={() => { setReason(r); setFb("down", r); setTimeout(() => setAskReason(false), 900) }}
                className={cn(
                  "h-6 cursor-default rounded-full border bg-background px-2.5 text-xs outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                  reason === r && "border-foreground/30 bg-foreground text-background data-[hovered]:bg-foreground",
                )}
              >
                {r}
              </AriaButton>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  )
}
`;export{e as default};