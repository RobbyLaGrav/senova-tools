var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const avatarVariants = cva("relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden bg-muted font-medium text-muted-foreground", {
  variants: {
    size: { xs: "size-6 text-[10px]", sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-12 text-base", xl: "size-16 text-lg" },
    shape: { circle: "rounded-full", square: "rounded-lg" },
  },
  defaultVariants: { size: "md", shape: "circle" },
})

const HUES = [25, 50, 145, 200, 250, 290, 330]
/** Deterministic colour from a name, so the same person always gets the same avatar colour. */
export function colorFor(name: string) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const hue = HUES[h % HUES.length]
  return { background: \`oklch(0.92 0.05 \${hue})\`, color: \`oklch(0.38 0.1 \${hue})\` }
}

export const initials = (name: string) => name.split(/\\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("")

export interface AvatarProps extends Omit<React.ComponentProps<"span">, "children">, VariantProps<typeof avatarVariants> {
  src?: string
  /** Full name: used for alt text, initials and fallback colour. */
  name: string
  status?: "online" | "away" | "busy" | "offline"
}

const statusColor = { online: "bg-success", away: "bg-warning", busy: "bg-destructive", offline: "bg-muted-foreground" }

/** User avatar with image, initials fallback (coloured by name) and optional presence dot. */
export function Avatar({ src, name, size, shape, status, className, style, ...props }: AvatarProps) {
  const [failed, setFailed] = React.useState(false)
  const showImg = src && !failed
  return (
    <span data-slot="avatar" className={cn("relative inline-flex shrink-0", className)} {...props}>
      <span className={avatarVariants({ size, shape })} style={showImg ? style : { ...colorFor(name), ...style }}>
        {showImg ? <img src={src} alt={name} className="size-full object-cover" onError={() => setFailed(true)} /> : <span aria-label={name} role="img">{initials(name)}</span>}
      </span>
      {status ? <span aria-label={status} className={cn("absolute bottom-0 right-0 size-[28%] min-h-2 min-w-2 rounded-full ring-2 ring-background", statusColor[status])} /> : null}
    </span>
  )
}

export interface AvatarGroupProps extends React.ComponentProps<"div"> {
  people: { name: string; src?: string }[]
  max?: number
  size?: AvatarProps["size"]
}

/** Overlapping stack of avatars with a +N overflow counter. */
export function AvatarGroup({ people, max = 4, size = "sm", className, ...props }: AvatarGroupProps) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  return (
    <div data-slot="avatar-group" className={cn("flex items-center -space-x-2", className)} {...props}>
      {shown.map((p) => <Avatar key={p.name} name={p.name} src={p.src} size={size} className="rounded-full ring-2 ring-background" />)}
      {extra > 0 ? <span className={cn(avatarVariants({ size }), "ring-2 ring-background")}>+{extra}</span> : null}
    </div>
  )
}
`;export{e as default};