var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowRight, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export const bannerVariants = cva("relative flex w-full items-center justify-center gap-x-3 gap-y-1 px-10 py-2.5 text-sm", {
  variants: {
    variant: {
      default: "border-b bg-muted/60 text-foreground",
      brand: "bg-gradient-to-r from-brand-from to-brand-to text-white",
      inverted: "bg-foreground text-background",
      info: "border-b border-info/20 bg-info/10 text-foreground",
      warning: "border-b border-warning/30 bg-warning/15 text-foreground",
      destructive: "bg-destructive text-destructive-foreground",
    },
  },
  defaultVariants: { variant: "default" },
})

export interface BannerProps extends React.ComponentProps<"div">, VariantProps<typeof bannerVariants> {
  icon?: React.ReactNode
  /** Short badge before the message, e.g. "New". */
  eyebrow?: React.ReactNode
  /** Trailing link. */
  link?: { href: string; label: React.ReactNode; onPress?: () => void }
  /** Trailing custom action (button) instead of a link. */
  action?: React.ReactNode
  dismissible?: boolean
  onDismiss?: () => void
  /** Stick to the top of the viewport. */
  sticky?: boolean
}

/** Full-width announcement bar for launches, incidents or trials. Place at the very top of the page; keep it to one line. */
export function Banner({ variant = "default", icon, eyebrow, link, action, dismissible, onDismiss, sticky, className, children, ...props }: BannerProps) {
  const [open, setOpen] = React.useState(true)
  if (!open) return null
  const loud = variant === "brand" || variant === "inverted" || variant === "destructive"
  return (
    <div role="region" aria-label="Announcement" data-slot="banner" className={cn(bannerVariants({ variant }), sticky && "sticky top-0 z-40", className)} {...props}>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        {icon ? <span className={cn("shrink-0 [&_svg]:size-4", !loud && "text-muted-foreground")}>{icon}</span> : null}
        {eyebrow ? (
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", loud ? "bg-white/20" : "bg-primary/10 text-primary")}>{eyebrow}</span>
        ) : null}
        <span className="text-pretty">{children}</span>
        {link ? (
          <AriaLink
            href={link.href}
            onPress={link.onPress}
            className={cn(
              "group inline-flex items-center gap-1 rounded-sm font-semibold underline-offset-4 outline-none data-[hovered]:underline data-[focus-visible]:ring-2",
              loud ? "data-[focus-visible]:ring-white/70" : "text-primary data-[focus-visible]:ring-ring",
            )}
          >
            {link.label}
            <ArrowRight aria-hidden className="size-3.5 transition-transform group-data-[hovered]:translate-x-0.5" />
          </AriaLink>
        ) : null}
        {action}
      </div>
      {dismissible ? (
        <AriaButton
          aria-label="Dismiss announcement"
          onPress={() => { setOpen(false); onDismiss?.() }}
          className={cn(
            "absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md outline-none transition-colors data-[focus-visible]:ring-2",
            loud ? "text-current/80 data-[hovered]:bg-white/15 data-[focus-visible]:ring-white/70" : "text-muted-foreground data-[hovered]:bg-foreground/5 data-[hovered]:text-foreground data-[focus-visible]:ring-ring",
          )}
        >
          <X className="size-4" />
        </AriaButton>
      ) : null}
    </div>
  )
}
`;export{e as default};