var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { MapPin } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar, type AvatarProps } from "@/components/ui/avatar"

export interface UserCardStat {
  label: string
  value: React.ReactNode
}

export interface UserCardProps extends Omit<React.ComponentProps<"div">, "title" | "role"> {
  name: string
  /** Job title or role, e.g. "Account Executive". */
  role?: React.ReactNode
  avatarSrc?: string
  status?: AvatarProps["status"]
  location?: React.ReactNode
  /** Short bio. */
  bio?: React.ReactNode
  /** Up to 3–4 small numbers shown in a row. */
  stats?: UserCardStat[]
  /** Badges or tags under the name. */
  tags?: React.ReactNode
  /** Buttons at the bottom (Message, Follow…). */
  actions?: React.ReactNode
  /** Top-right slot, e.g. a menu button. */
  menu?: React.ReactNode
  /** "cover" adds a gradient header; "horizontal" is a compact row layout. */
  variant?: "default" | "cover" | "horizontal"
}

/** Profile card: avatar, name, role, location, bio, stats and actions. Use \`variant="horizontal"\` in lists and popovers. */
export function UserCard({ name, role, avatarSrc, status, location, bio, stats, tags, actions, menu, variant = "default", className, ...props }: UserCardProps) {
  if (variant === "horizontal") {
    return (
      <div data-slot="user-card" className={cn("relative flex items-center gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-xs", className)} {...props}>
        <Avatar name={name} src={avatarSrc} status={status} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold tracking-tight">{name}</p>
          {role ? <p className="truncate text-sm text-muted-foreground">{role}</p> : null}
          {tags ? <div className="mt-1.5 flex flex-wrap gap-1">{tags}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        {menu ? <div className="absolute right-2 top-2">{menu}</div> : null}
      </div>
    )
  }
  const cover = variant === "cover"
  return (
    <div data-slot="user-card" className={cn("relative flex flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      {cover ? (
        <div aria-hidden className="relative h-20 bg-gradient-to-r from-brand-from to-brand-to">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_120%,color-mix(in_oklch,white_35%,transparent),transparent_55%)]" />
        </div>
      ) : null}
      {menu ? <div className={cn("absolute right-3 top-3 z-[1]", cover && "[&_button]:text-white")}>{menu}</div> : null}
      <div className={cn("flex flex-col items-center px-6 pb-6 text-center", cover ? "-mt-9" : "pt-7")}>
        <Avatar name={name} src={avatarSrc} status={status} size="xl" className={cn(cover && "rounded-full ring-4 ring-card")} />
        <p className="mt-3 text-base font-semibold tracking-tight">{name}</p>
        {role ? <p className="text-sm text-muted-foreground">{role}</p> : null}
        {location ? (
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin aria-hidden className="size-3" /> {location}
          </p>
        ) : null}
        {tags ? <div className="mt-3 flex flex-wrap justify-center gap-1.5">{tags}</div> : null}
        {bio ? <p className="mt-3 text-sm text-foreground/80 text-pretty">{bio}</p> : null}
      </div>
      {stats?.length ? (
        <dl className="grid border-t" style={{ gridTemplateColumns: \`repeat(\${stats.length}, minmax(0, 1fr))\` }}>
          {stats.map((s, i) => (
            <div key={s.label} className={cn("flex flex-col-reverse items-center gap-0.5 py-3", i > 0 && "border-l")}>
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="text-sm font-semibold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {actions ? <div className="flex gap-2 border-t p-4 [&>*]:flex-1">{actions}</div> : null}
    </div>
  )
}
`;export{e as default};