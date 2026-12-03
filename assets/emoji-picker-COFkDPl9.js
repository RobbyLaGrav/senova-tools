var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Dialog, DialogTrigger, Popover } from "react-aria-components"
import { SmilePlus } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { EmojiPicker } from "@/components/ui/emoji-picker"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Emoji Picker",
  description: "Emoji search with category tabs, recently used, live preview and a grid you can drive with the arrow keys.",
  category: "Pickers",
  tags: ["emoji", "reaction", "emoticon", "smiley", "chat"],
  agent: "Use for reactions and rich text. Put <EmojiPicker onSelect={(e) => ...}/> in a Popover anchored to a reaction button, or render it inline. Props: onSelect, recentLimit (0 disables localStorage), columns, categories.",
} satisfies Meta

export default function Example() {
  const [reactions, setReactions] = React.useState<Record<string, number>>({ "🎉": 4, "👀": 2 })
  const [mine, setMine] = React.useState<Set<string>>(new Set(["🎉"]))
  const toggle = (char: string) => {
    const has = mine.has(char)
    setMine((s) => { const n = new Set(s); has ? n.delete(char) : n.add(char); return n })
    setReactions((r) => {
      const count = (r[char] ?? 0) + (has ? -1 : 1)
      const next = { ...r, [char]: count }
      if (count <= 0) delete next[char]
      return next
    })
  }
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-6 @2xl:flex-row @2xl:items-start @2xl:justify-center">
      <div className="w-full max-w-sm rounded-xl border bg-card p-4 shadow-xs">
        <div className="flex gap-3">
          <Avatar name="Lena Fischer" size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm"><span className="font-medium">Lena Fischer</span> <span className="text-muted-foreground">· 10:42</span></p>
            <p className="mt-1 text-sm leading-relaxed">The new onboarding flow is live for 100% of signups. Activation is up 18% week over week.</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {Object.entries(reactions).map(([char, count]) => (
                <Button
                  key={char}
                  size="xs"
                  variant="outline"
                  aria-pressed={mine.has(char)}
                  onPress={() => toggle(char)}
                  className={cn("rounded-full tabular-nums", mine.has(char) && "border-primary/40 bg-primary/10 text-primary")}
                >
                  <span className="text-sm leading-none">{char}</span> {count}
                </Button>
              ))}
              <DialogTrigger>
                <Button size="icon-xs" variant="ghost" aria-label="Add reaction" className="rounded-full">
                  <SmilePlus />
                </Button>
                <Popover placement="bottom start" offset={8} className="data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out">
                  <Dialog aria-label="Add reaction" className="outline-none">
                    {({ close }) => (
                      <EmojiPicker
                        autoFocus
                        className="shadow-lg"
                        onSelect={(e) => {
                          if (!mine.has(e.char)) toggle(e.char)
                          close()
                        }}
                      />
                    )}
                  </Dialog>
                </Popover>
              </DialogTrigger>
            </div>
          </div>
        </div>
      </div>
      <EmojiPicker className="shadow-sm" onSelect={(e) => toggle(e.char)} />
    </div>
  )
}
`;export{e as default};