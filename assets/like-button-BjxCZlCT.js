var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ToggleButton, type ToggleButtonProps } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { Heart } from "@/components/ui/icons"
import { cn, formatCompact } from "@/lib/utils"

export const likeButtonVariants = cva(
  [
    "group/like relative inline-flex shrink-0 cursor-default select-none items-center justify-center gap-1.5 rounded-full font-medium tabular-nums outline-none",
    "text-muted-foreground transition-[background-color,color,box-shadow,transform] duration-150",
    "data-[hovered]:text-destructive data-[selected]:text-destructive",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:scale-95 data-[disabled]:opacity-50",
  ],
  {
    variants: {
      variant: {
        ghost: "data-[hovered]:bg-destructive/8",
        outline: "border border-input bg-background shadow-xs data-[hovered]:border-destructive/30 data-[selected]:border-destructive/30 data-[selected]:bg-destructive/8",
        soft: "bg-muted data-[selected]:bg-destructive/12",
      },
      size: {
        sm: "h-7 px-2 text-xs [&_svg]:size-3.5",
        md: "h-8 px-2.5 text-sm [&_svg]:size-4",
        lg: "h-10 px-3.5 text-sm [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "ghost", size: "md" },
  },
)

export interface LikeButtonProps extends Omit<ToggleButtonProps, "children">, VariantProps<typeof likeButtonVariants> {
  /** Likes from everyone else. The shown total adds one while the current user likes it. */
  count?: number
  /** Hide the count and render an icon-only button. */
  hideCount?: boolean
  /** Accessible name; defaults to "Like". */
  "aria-label"?: string
}

const PARTICLES = 8

/**
 * A heart toggle with a particle burst, pop and rolling count. Announced as a pressed toggle button.
 * Control with \`isSelected\` / \`onChange\`; pass \`count\` as likes from others (the user's own like is added on top).
 */
export function LikeButton({ count, hideCount, variant, size, className, isSelected, defaultSelected = false, onChange, "aria-label": ariaLabel = "Like", ...props }: LikeButtonProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultSelected)
  const liked = isSelected ?? uncontrolled
  const setLiked = (v: boolean) => { if (isSelected === undefined) setUncontrolled(v); onChange?.(v) }
  const heartRef = React.useRef<HTMLSpanElement>(null)
  const burstRef = React.useRef<HTMLSpanElement>(null)
  const [dir, setDir] = React.useState<"up" | "down">("up")
  const total = count != null ? count + (liked ? 1 : 0) : null

  const handleChange = (next: boolean) => {
    setDir(next ? "up" : "down")
    setLiked(next)
    if (!next) return
    heartRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(0.6)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
      { duration: 450, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
    )
    const burst = burstRef.current
    if (!burst) return
    burst.animate([{ transform: "scale(0.2)", opacity: 0.6 }, { transform: "scale(1.4)", opacity: 0 }], { duration: 450, easing: "ease-out" })
    burst.querySelectorAll<HTMLElement>("[data-particle]").forEach((el, i) => {
      const angle = (i / PARTICLES) * Math.PI * 2
      const dist = 14 + (i % 2) * 5
      el.animate(
        [
          { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
          { transform: \`translate(calc(-50% + \${Math.cos(angle) * dist}px), calc(-50% + \${Math.sin(angle) * dist}px)) scale(0)\`, opacity: 0.9 },
        ],
        { duration: 550, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" },
      )
    })
  }

  return (
    <ToggleButton
      {...props}
      aria-label={ariaLabel}
      isSelected={liked}
      onChange={handleChange}
      className={(rp) => cn(likeButtonVariants({ variant, size }), hideCount && "aspect-square px-0", typeof className === "function" ? className(rp) : className)}
    >
      <span className="relative grid place-items-center">
        <span ref={burstRef} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-0">
          <span className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-destructive opacity-0" />
          {Array.from({ length: PARTICLES }, (_, i) => (
            <span
              key={i}
              data-particle
              className={cn("absolute left-0 top-0 size-1 rounded-full opacity-0", i % 3 === 0 ? "bg-chart-4" : i % 3 === 1 ? "bg-destructive" : "bg-brand-to")}
            />
          ))}
        </span>
        <span ref={heartRef} className="flex">
          <Heart aria-hidden className="fill-transparent transition-[fill] duration-200 group-data-[selected]/like:fill-current" />
        </span>
      </span>
      {!hideCount && total != null ? (
        <span className="relative inline-flex overflow-hidden" aria-hidden>
          <span key={total} className={dir === "up" ? "animate-slide-in-bottom" : "animate-slide-in-top"}>{formatCompact(total)}</span>
        </span>
      ) : null}
      {!hideCount && total != null ? <span className="sr-only">, {total} likes</span> : null}
    </ToggleButton>
  )
}
`;export{e as default};