var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger } from "react-aria-components"
import { Eye } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Popover } from "@/components/ui/popover"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

export type PresenceStatus = "active" | "idle" | "away"

export interface PresenceUser {
  id: string
  name: string
  src?: string
  status?: PresenceStatus
  /** Shows a typing bubble on the avatar and adds them to the typing line. */
  typing?: boolean
  /** Where they are, e.g. "Editing Pricing" or "Viewing page 3". Shown in the tooltip. */
  location?: string
}

export interface PresenceAvatarsProps extends Omit<React.ComponentProps<"div">, "children"> {
  users: PresenceUser[]
  /** Avatars shown before the "+N viewing" chip. */
  max?: number
  size?: "sm" | "md"
  /** Show the "Maya is typing…" line next to the stack. */
  showTyping?: boolean
  /** Called when an avatar is pressed, e.g. to jump to that person's cursor. */
  onUserPress?: (user: PresenceUser) => void
  /** Verb for the overflow chip: "+3 viewing". */
  overflowVerb?: string
}

const statusLabel: Record<PresenceStatus, string> = { active: "Active now", idle: "Idle", away: "Away" }
const statusDot: Record<PresenceStatus, string> = { active: "bg-success", idle: "bg-warning", away: "bg-muted-foreground/60" }

/** Three bouncing dots. Used inside the typing bubble and the typing line. */
export function TypingDots({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex items-center gap-[3px]", className)}>
      {[0, 160, 320].map((d) => (
        <span key={d} className="size-1 animate-bounce rounded-full bg-current [animation-duration:1s]" style={{ animationDelay: \`\${d}ms\` }} />
      ))}
    </span>
  )
}

/** "Maya is typing…", "Maya and Theo are typing…", "3 people are typing…". Announced politely to screen readers. */
export function TypingIndicator({ names, className }: { names: string[]; className?: string }) {
  const first = (n: string) => n.split(" ")[0]
  const text =
    names.length === 0 ? "" :
    names.length === 1 ? \`\${first(names[0]!)} is typing\` :
    names.length === 2 ? \`\${first(names[0]!)} and \${first(names[1]!)} are typing\` :
    \`\${names.length} people are typing\`
  return (
    <span role="status" aria-live="polite" className={cn("inline-flex min-h-5 items-center gap-1.5 text-xs text-muted-foreground", className)}>
      {text ? (<><TypingDots className="text-muted-foreground/80" /><span className="animate-fade-in">{text}…</span></>) : null}
    </span>
  )
}

function PersonRow({ user }: { user: PresenceUser }) {
  const status = user.status ?? "active"
  return (
    <li className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
      <span className="relative">
        <Avatar name={user.name} src={user.src} size="sm" className={cn(status === "away" && "opacity-60")} />
        <span aria-hidden className={cn("absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-popover", statusDot[status])} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-sm font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.typing ? "Typing…" : user.location ?? statusLabel[status]}</span>
      </span>
    </li>
  )
}

/**
 * "Who's here" for a shared document: an overlapping avatar stack with live status rings, typing bubbles,
 * name tooltips, a "+3 viewing" chip that opens the full list, and an optional typing line. Avatars are buttons
 * (pass \`onUserPress\` to follow someone); the list popover is keyboard reachable.
 */
export function PresenceAvatars({ users, max = 4, size = "md", showTyping = true, onUserPress, overflowVerb = "viewing", className, ...props }: PresenceAvatarsProps) {
  const order: Record<PresenceStatus, number> = { active: 0, idle: 1, away: 2 }
  const sorted = [...users].sort((a, b) => order[a.status ?? "active"] - order[b.status ?? "active"])
  const shown = sorted.slice(0, max)
  const extra = sorted.slice(max)
  const typing = users.filter((u) => u.typing).map((u) => u.name)
  const md = size === "md"

  return (
    <div className={cn("flex items-center gap-3", className)} {...props}>
      <div role="group" aria-label={\`\${users.length} people here\`} className="flex items-center">
        {shown.map((u, i) => {
          const status = u.status ?? "active"
          return (
            <TooltipTrigger key={u.id} delay={200}>
              <AriaButton
                aria-label={\`\${u.name}, \${u.typing ? "typing" : statusLabel[status].toLowerCase()}\${u.location ? \`, \${u.location}\` : ""}\`}
                onPress={() => onUserPress?.(u)}
                style={{ zIndex: shown.length - i }}
                className={cn(
                  "group/p relative cursor-default rounded-full outline-none transition-transform duration-200 ease-out-expo",
                  "data-[hovered]:z-50 data-[hovered]:-translate-y-0.5 data-[focus-visible]:z-50 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                  i > 0 && (md ? "-ml-2.5" : "-ml-2"),
                )}
              >
                <span
                  className={cn(
                    "block rounded-full p-[2px] ring-2 ring-background transition-colors",
                    status === "active" ? "bg-gradient-to-br from-success to-success/50" : status === "idle" ? "bg-warning/60" : "bg-transparent",
                  )}
                >
                  <Avatar name={u.name} src={u.src} size={md ? "sm" : "xs"} className={cn("block rounded-full ring-2 ring-background", status === "away" && "opacity-55 grayscale")} />
                </span>
                {u.typing ? (
                  <span aria-hidden className="absolute -bottom-1 -right-1.5 flex h-3.5 items-center rounded-full bg-foreground px-1 text-background shadow-sm ring-2 ring-background animate-zoom-in">
                    <TypingDots className="gap-[2px] [&>span]:size-[3px]" />
                  </span>
                ) : status === "active" ? (
                  <span aria-hidden className="absolute bottom-0 right-0 flex size-2.5">
                    <span className="absolute inset-0 animate-ping-slow rounded-full bg-success/60" />
                    <span className="relative size-2.5 rounded-full bg-success ring-2 ring-background" />
                  </span>
                ) : null}
              </AriaButton>
              <Tooltip className="flex-col items-start gap-0">
                <span className="font-semibold">{u.name}</span>
                <span className="font-normal opacity-70">{u.typing ? "Typing…" : u.location ?? statusLabel[status]}</span>
              </Tooltip>
            </TooltipTrigger>
          )
        })}
        {extra.length ? (
          <DialogTrigger>
            <AriaButton
              aria-label={\`\${extra.length} more \${overflowVerb}. Show everyone\`}
              className={cn(
                "relative ml-1.5 inline-flex cursor-default items-center gap-1 rounded-full border bg-muted font-medium tabular-nums text-muted-foreground ring-2 ring-background outline-none transition-colors",
                "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:bg-accent",
                md ? "h-9 px-3 text-xs" : "h-7 px-2.5 text-[11px]",
              )}
            >
              <Eye className="size-3.5" aria-hidden />+{extra.length} {overflowVerb}
            </AriaButton>
            <Popover aria-label="Everyone here" placement="bottom end" className="w-72 p-1.5">
              <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
                <p className="text-xs font-semibold">{users.length} people here</p>
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-success" />
                  {users.filter((u) => (u.status ?? "active") === "active").length} active
                </p>
              </div>
              <ul className="max-h-64 overflow-y-auto">{sorted.map((u) => <PersonRow key={u.id} user={u} />)}</ul>
            </Popover>
          </DialogTrigger>
        ) : null}
      </div>
      {showTyping ? <TypingIndicator names={typing} /> : null}
    </div>
  )
}
`;export{e as default};