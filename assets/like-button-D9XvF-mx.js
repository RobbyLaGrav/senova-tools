var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { MessageCircle, Repeat2 } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { LikeButton } from "@/components/ui/like-button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Like Button",
  description: "Heart toggle with a particle burst, spring pop and rolling compact count.",
  category: "Actions",
  tags: ["like", "heart", "favorite", "reaction", "social"],
  agent: "Use for lightweight social reactions on posts, comments or products. Props: isSelected/onChange (or defaultSelected), count = likes from others (own like is added), hideCount for icon-only, variant ghost/outline/soft. Persist optimistically and roll back on error.",
} satisfies Meta

export default function Example() {
  const [liked, setLiked] = useState(false)
  return (
    <div className="flex flex-col items-center gap-8">
      <article className="w-full max-w-md rounded-xl border bg-card p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <Avatar name="Maya Okafor" size="sm" />
          <div className="text-sm leading-tight">
            <p className="font-medium">Maya Okafor</p>
            <p className="text-xs text-muted-foreground">@maya · 2h</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed">
          Shipped dark mode for the Lumen dashboard today. Every chart, every empty state, every focus ring. It took three weeks and it was worth it.
        </p>
        <div className="-ml-2 mt-3 flex items-center gap-1 text-muted-foreground">
          <LikeButton count={1284} isSelected={liked} onChange={setLiked} />
          <span className="inline-flex h-8 items-center gap-1.5 px-2.5 text-sm"><MessageCircle className="size-4" /> 86</span>
          <span className="inline-flex h-8 items-center gap-1.5 px-2.5 text-sm"><Repeat2 className="size-4" /> 212</span>
        </div>
      </article>
      <div className="flex items-center gap-4">
        <LikeButton variant="outline" count={41} defaultSelected />
        <LikeButton variant="soft" size="lg" count={9} />
        <LikeButton variant="outline" size="lg" hideCount aria-label="Save to favorites" />
        <LikeButton size="sm" count={2} />
      </div>
    </div>
  )
}
`;export{e as default};