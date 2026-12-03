var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger, ToggleButton as AriaToggleButton } from "react-aria-components"
import { SmilePlus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Popover } from "@/components/ui/popover"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { EmojiPicker } from "@/components/ui/emoji-picker"

export interface Reaction {
  emoji: string
  /** Names of the people who reacted, in the order they reacted. */
  users: string[]
}

export interface ReactionsBarProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Controlled reactions. Pair with \`onReactionsChange\`. */
  reactions?: Reaction[]
  defaultReactions?: Reaction[]
  onReactionsChange?: (reactions: Reaction[]) => void
  /** The viewer's name: decides which chips are "yours" and is added or removed on toggle. */
  currentUser?: string
  /** One-tap emoji shown at the top of the add-reaction popover. */
  quickEmojis?: string[]
  /** Hide the full emoji picker in the popover and show only the quick row. */
  quickOnly?: boolean
  size?: "sm" | "md"
}

/** "Maya, Theo and 2 others" from a list of names, with "You" first when the viewer reacted. */
export function whoReacted(users: string[], currentUser?: string, max = 3) {
  const names = currentUser && users.includes(currentUser) ? ["You", ...users.filter((u) => u !== currentUser)] : users
  if (names.length <= max) return new Intl.ListFormat("en", { type: "conjunction" }).format(names)
  const shown = names.slice(0, max - 1)
  const rest = names.length - shown.length
  return \`\${shown.join(", ")} and \${rest} others\`
}

/** Toggle \`user\` on \`emoji\` in a reactions list, dropping chips that reach zero and appending new ones. */
export function toggleReaction(list: Reaction[], emoji: string, user: string): Reaction[] {
  const found = list.find((r) => r.emoji === emoji)
  if (!found) return [...list, { emoji, users: [user] }]
  const has = found.users.includes(user)
  return list
    .map((r) => (r.emoji === emoji ? { ...r, users: has ? r.users.filter((u) => u !== user) : [...r.users, user] } : r))
    .filter((r) => r.users.length > 0)
}

const DEFAULT_QUICK = ["👍", "🎉", "❤️", "😂", "👀", "🙏"]

/**
 * Emoji reaction chips with counts: press a chip to add or remove your reaction, hover or focus it to see who reacted,
 * and use the smiley button to add a new one from a quick row or the full picker. Control with \`reactions\` + \`onReactionsChange\`.
 */
export function ReactionsBar({
  reactions: controlled,
  defaultReactions = [],
  onReactionsChange,
  currentUser = "You",
  quickEmojis = DEFAULT_QUICK,
  quickOnly,
  size = "md",
  className,
  ...props
}: ReactionsBarProps) {
  const [inner, setInner] = React.useState(defaultReactions)
  const reactions = controlled ?? inner
  const [open, setOpen] = React.useState(false)
  const update = (next: Reaction[]) => {
    if (controlled === undefined) setInner(next)
    onReactionsChange?.(next)
  }
  const toggle = (emoji: string) => update(toggleReaction(reactions, emoji, currentUser))
  const add = (emoji: string) => {
    const r = reactions.find((x) => x.emoji === emoji)
    if (!r || !r.users.includes(currentUser)) toggle(emoji)
    setOpen(false)
  }
  const sm = size === "sm"

  return (
    <div role="group" aria-label="Reactions" className={cn("flex flex-wrap items-center gap-1.5", className)} {...props}>
      {reactions.map((r) => {
        const mine = r.users.includes(currentUser)
        return (
          <TooltipTrigger key={r.emoji} delay={300}>
            <AriaToggleButton
              isSelected={mine}
              onChange={() => toggle(r.emoji)}
              aria-label={\`\${r.emoji} \${r.users.length} \${r.users.length === 1 ? "reaction" : "reactions"}\${mine ? ", including yours" : ""}\`}
              className={cn(
                "group/chip inline-flex cursor-default select-none items-center gap-1.5 rounded-full border bg-background font-medium tabular-nums text-muted-foreground shadow-xs outline-none",
                "transition-[background-color,border-color,color,transform] duration-150",
                "data-[hovered]:border-foreground/20 data-[hovered]:bg-accent data-[pressed]:scale-95",
                "data-[selected]:border-primary/40 data-[selected]:bg-primary/10 data-[selected]:text-primary",
                "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
                sm ? "h-6 px-2 text-xs" : "h-7 px-2.5 text-[13px]",
              )}
            >
              <span aria-hidden className={cn("leading-none transition-transform duration-200 ease-spring group-data-[selected]/chip:scale-110", sm ? "text-sm" : "text-base")}>{r.emoji}</span>
              <span key={r.users.length} aria-hidden className="animate-rise">{r.users.length}</span>
            </AriaToggleButton>
            <Tooltip className="max-w-56 flex-col items-start gap-0.5">
              <span className="text-lg leading-none">{r.emoji}</span>
              <span>{whoReacted(r.users, currentUser)} reacted</span>
            </Tooltip>
          </TooltipTrigger>
        )
      })}
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <TooltipTrigger delay={300}>
          <AriaButton
            aria-label="Add reaction"
            className={cn(
              "inline-flex cursor-default items-center justify-center rounded-full border border-dashed border-input text-muted-foreground outline-none transition-[background-color,color,border-color,transform]",
              "data-[hovered]:border-solid data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:scale-95 data-[pressed]:bg-accent",
              "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
              sm ? "h-6 w-8 [&_svg]:size-3.5" : "h-7 w-9 [&_svg]:size-4",
            )}
          >
            <SmilePlus />
          </AriaButton>
          <Tooltip>Add reaction</Tooltip>
        </TooltipTrigger>
        <Popover aria-label="Pick a reaction" placement="bottom start" className="w-auto overflow-hidden p-0">
          <div className="flex items-center gap-0.5 border-b p-1.5">
            {quickEmojis.map((e) => (
              <AriaButton
                key={e}
                aria-label={\`React with \${e}\`}
                onPress={() => add(e)}
                className="flex size-9 cursor-default items-center justify-center rounded-lg text-xl leading-none outline-none transition-[background-color,transform] duration-150 data-[hovered]:scale-110 data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                {e}
              </AriaButton>
            ))}
          </div>
          {quickOnly ? null : <EmojiPicker recentLimit={0} onSelect={(e) => add(e.char)} className="rounded-none border-0" />}
        </Popover>
      </DialogTrigger>
    </div>
  )
}
`;export{e as default};