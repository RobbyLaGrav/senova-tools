var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { copyToClipboard } from "@/components/ui/copy-button"
import { Check, Share2 } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const pullQuoteVariants = cva("relative my-10 text-foreground", {
  variants: {
    variant: {
      rule: "border-y border-foreground/15 py-7 text-[22px] font-medium leading-[1.35] tracking-[-0.015em] sm:text-2xl",
      accent: "py-1 pl-6 text-[21px] font-medium leading-[1.4] tracking-[-0.01em] sm:pl-7 sm:text-[23px]",
      "large-serif": "mx-auto max-w-2xl px-2 py-4 text-center font-display text-[30px] leading-[1.18] tracking-[-0.01em] sm:text-[38px]",
    },
  },
  defaultVariants: { variant: "rule" },
})

export interface PullQuoteAttribution {
  /** Who said it. */
  name: string
  /** Their role and organisation, or the source. */
  role?: string
  /** Show an Avatar: \`true\` for initials, or an image URL. */
  avatar?: boolean | string
}

export interface PullQuoteProps extends Omit<React.ComponentProps<"figure">, "cite">, VariantProps<typeof pullQuoteVariants> {
  /** Optional attribution shown in a figcaption. */
  attribution?: PullQuoteAttribution
  /** Show a "Share quote" action that copies the quote (and attribution) to the clipboard. */
  shareable?: boolean
  /** Text to copy instead of the quote's rendered text. */
  shareText?: string
  /** Called after the quote has been copied, with the copied text. */
  onShare?: (text: string) => void
  /** Source URL (sets the blockquote \`cite\` attribute). */
  cite?: string
}

function QuoteMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 24" className={className} fill="currentColor">
      <path d="M0 24V14.4C0 6.6 4.3 1.8 12 0l1.5 3.3C9 4.8 6.9 7.6 6.6 11.4H12V24H0Zm19.5 0V14.4c0-7.8 4.3-12.6 12-14.4L33 3.3c-4.5 1.5-6.6 4.3-6.9 8.1h5.4V24h-12Z" />
    </svg>
  )
}

/**
 * An editorial pull quote that lifts one line out of an article. \`rule\` sits between hairlines, \`accent\` has a
 * coloured bar, \`large-serif\` is centred display type. Add \`attribution\` and \`shareable\` for a copy action.
 */
export function PullQuote({ variant = "rule", attribution, shareable, shareText, onShare, cite, className, children, ...props }: PullQuoteProps) {
  const quoteRef = React.useRef<HTMLQuoteElement>(null)
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const serif = variant === "large-serif"

  const share = async () => {
    const quote = (shareText ?? quoteRef.current?.textContent ?? "").trim()
    const by = attribution ? \` (\${[attribution.name, attribution.role].filter(Boolean).join(", ")})\` : ""
    const text = \`“\${quote}”\${by}\`
    const ok = await copyToClipboard(text)
    if (!ok) return
    setCopied(true)
    onShare?.(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }

  const avatarSrc = typeof attribution?.avatar === "string" ? attribution.avatar : undefined
  const footer = attribution || shareable

  return (
    <figure data-slot="pull-quote" data-variant={variant} className={cn(pullQuoteVariants({ variant }), className)} {...props}>
      {variant === "accent" ? (
        <span aria-hidden className="absolute inset-y-0 left-0 w-1 rounded-full bg-gradient-to-b from-brand-from to-brand-to" />
      ) : null}
      {serif ? <QuoteMark className="mx-auto mb-5 h-5 w-7 text-primary/70" /> : null}
      <blockquote ref={quoteRef} cite={cite} className={cn("text-pretty", serif && "text-balance")}>
        {children}
      </blockquote>
      {footer ? (
        <figcaption
          className={cn(
            "mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 font-sans text-sm font-normal tracking-normal",
            serif ? "mt-7 justify-center" : "justify-between",
          )}
        >
          {attribution ? (
            <span className="flex min-w-0 items-center gap-3">
              {attribution.avatar ? (
                <Avatar aria-hidden size="sm" name={attribution.name} src={avatarSrc} />
              ) : !serif ? (
                <span aria-hidden className="h-px w-5 shrink-0 bg-foreground/30" />
              ) : null}
              <span className={cn("flex min-w-0 flex-col leading-tight", serif && "items-start text-left")}>
                <span className="font-semibold text-foreground">{attribution.name}</span>
                {attribution.role ? <span className="mt-0.5 text-[13px] text-muted-foreground">{attribution.role}</span> : null}
              </span>
            </span>
          ) : null}
          {shareable ? (
            <Button
              variant="ghost"
              size="xs"
              onPress={share}
              aria-label={copied ? "Quote copied" : "Share quote"}
              className={cn("text-muted-foreground", copied && "text-success data-[hovered]:text-success")}
            >
              {copied ? <Check /> : <Share2 />}
              <span aria-hidden>{copied ? "Copied" : "Share quote"}</span>
            </Button>
          ) : null}
          <span role="status" className="sr-only">{copied ? "Quote copied to clipboard" : ""}</span>
        </figcaption>
      ) : null}
    </figure>
  )
}
`;export{e as default};