var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const skeletonVariants = cva("block shrink-0 bg-muted", {
  variants: {
    animation: {
      pulse: "animate-pulse-soft",
      shimmer:
        "animate-shimmer bg-[linear-gradient(90deg,var(--color-muted)_0%,color-mix(in_oklch,var(--color-foreground)_7%,var(--color-muted))_50%,var(--color-muted)_100%)] bg-[length:200%_100%]",
      none: "",
    },
    shape: { rect: "rounded-md", circle: "rounded-full", pill: "rounded-full", text: "h-3 rounded-sm" },
  },
  defaultVariants: { animation: "shimmer", shape: "rect" },
})

export interface SkeletonProps extends React.ComponentProps<"span">, VariantProps<typeof skeletonVariants> {}

/** A placeholder block shown while content loads. Size it with Tailwind (\`h-4 w-32\`); hidden from assistive tech. */
export function Skeleton({ className, animation, shape, ...props }: SkeletonProps) {
  return <span aria-hidden data-slot="skeleton" className={cn(skeletonVariants({ animation, shape }), className)} {...props} />
}

export interface SkeletonTextProps extends React.ComponentProps<"div"> {
  /** Number of lines. The last line is shorter, like real paragraphs. */
  lines?: number
  animation?: SkeletonProps["animation"]
}

/** A paragraph-shaped placeholder: several text lines with a ragged last line. */
export function SkeletonText({ lines = 3, animation, className, ...props }: SkeletonTextProps) {
  const widths = ["100%", "94%", "97%", "88%", "92%"]
  return (
    <div aria-hidden className={cn("flex w-full flex-col gap-2", className)} {...props}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} shape="text" animation={animation} style={{ width: i === lines - 1 && lines > 1 ? "62%" : widths[i % widths.length] }} />
      ))}
    </div>
  )
}

const avatarSizes = { xs: "size-6", sm: "size-8", md: "size-10", lg: "size-12", xl: "size-16" }

export interface SkeletonAvatarProps extends Omit<SkeletonProps, "shape"> {
  size?: keyof typeof avatarSizes
  shape?: "circle" | "square"
}

/** A placeholder matching Avatar sizes. */
export function SkeletonAvatar({ size = "md", shape = "circle", className, ...props }: SkeletonAvatarProps) {
  return <Skeleton shape={shape === "circle" ? "circle" : "rect"} className={cn(avatarSizes[size], shape === "square" && "rounded-lg", className)} {...props} />
}

export interface SkeletonCardProps extends React.ComponentProps<"div"> {
  /** Show a media area on top (image or chart placeholder). */
  media?: boolean
  /** Show a footer with action placeholders. */
  footer?: boolean
  animation?: SkeletonProps["animation"]
}

/** A card-shaped loading placeholder: optional media, avatar header, text lines and footer. Announces "Loading" once. */
export function SkeletonCard({ media = true, footer = true, animation, className, ...props }: SkeletonCardProps) {
  return (
    <div role="status" aria-label="Loading" aria-busy className={cn("flex w-full flex-col overflow-hidden rounded-xl border bg-card shadow-xs", className)} {...props}>
      {media ? <Skeleton animation={animation} className="h-32 w-full rounded-none" /> : null}
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <SkeletonAvatar size="sm" animation={animation} />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton shape="text" animation={animation} className="w-1/2" />
            <Skeleton shape="text" animation={animation} className="h-2.5 w-1/3" />
          </div>
        </div>
        <SkeletonText lines={3} animation={animation} />
      </div>
      {footer ? (
        <div className="flex items-center gap-2 border-t px-5 py-3.5">
          <Skeleton animation={animation} className="h-8 w-20 rounded-md" />
          <Skeleton animation={animation} className="h-8 w-16 rounded-md" />
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};