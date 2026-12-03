var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export const blockquoteVariants = cva("relative", {
  variants: {
    variant: {
      default: "border-l-2 border-primary/60 pl-5 text-[15px] italic leading-7 text-foreground/80",
      pull: "mx-auto max-w-2xl text-center font-display text-3xl leading-[1.2] tracking-[-0.01em] text-foreground sm:text-4xl",
      card: "overflow-hidden rounded-2xl border bg-card p-6 text-[15px] leading-7 text-card-foreground shadow-xs",
      accent: "rounded-r-xl border-l-[3px] border-primary bg-primary/[0.06] py-4 pl-5 pr-6 text-[15px] leading-7 text-foreground",
    },
  },
  defaultVariants: { variant: "default" },
})

export interface BlockquoteProps extends Omit<React.ComponentProps<"figure">, "cite">, VariantProps<typeof blockquoteVariants> {
  /** Who said it. Rendered in a figcaption. */
  author?: React.ReactNode
  /** Their role and company, or the source title. */
  source?: React.ReactNode
  /** Avatar image URL; initials are used when omitted and \`author\` is a string. */
  avatar?: string
  /** Source URL for the quote (sets the \`cite\` attribute). */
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
 * A quotation with optional attribution. \`pull\` is a large centred editorial pull quote; \`card\` suits testimonials;
 * \`accent\` is a tinted callout. Pass \`author\`/\`source\` for a semantic figcaption.
 */
export function Blockquote({ className, variant, author, source, avatar, cite, children, ...props }: BlockquoteProps) {
  const isPull = variant === "pull"
  const isCard = variant === "card"
  return (
    <figure data-slot="blockquote" className={cn(blockquoteVariants({ variant }), className)} {...props}>
      {isPull ? <QuoteMark className="mx-auto mb-6 h-6 w-8 text-primary" /> : null}
      {isCard ? <QuoteMark className="mb-4 h-5 w-7 text-primary/35" /> : null}
      <blockquote cite={cite} className={cn(isPull && "text-balance", isCard && "relative")}>
        {children}
      </blockquote>
      {author ? (
        <figcaption
          className={cn(
            "mt-4 flex items-center gap-3 text-sm not-italic",
            isPull && "mt-8 justify-center font-sans tracking-normal",
            isCard && "mt-5 border-t pt-5",
          )}
        >
          {(isPull || isCard) && (typeof author === "string" || avatar) ? (
            <Avatar aria-hidden size={isPull ? "md" : "sm"} name={typeof author === "string" ? author : ""} src={avatar} />
          ) : isPull || isCard ? null : (
            <span aria-hidden className="h-px w-5 bg-border" />
          )}
          <span className={cn("flex flex-col leading-tight", isPull && "items-start text-left")}>
            <span className="font-semibold text-foreground">{author}</span>
            {source ? <span className="mt-0.5 text-[13px] text-muted-foreground">{source}</span> : null}
          </span>
        </figcaption>
      ) : null}
    </figure>
  )
}
`;export{e as default};