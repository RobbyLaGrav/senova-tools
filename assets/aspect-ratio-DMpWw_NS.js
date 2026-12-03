var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Play } from "@/components/ui/icons"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Aspect Ratio",
  description: "Keeps media and mockups at a fixed width-to-height ratio at any width, so layouts never jump while images load.",
  category: "Layout",
  tags: ["aspect ratio", "ratio", "media", "video", "image", "16:9"],
  agent: "Wrap images, video embeds, maps and CSS mockups: <AspectRatio ratio={16 / 9}>. Direct img/video children fill and crop (object-cover). Common ratios: 16/9 video, 4/3 photos, 1 avatars/products, 3/4 portraits.",
} satisfies Meta

export default function Example() {
  // Phones: the 16/9 video spans the row and the two smaller tiles sit side by side under it.
  return (
    <div className="grid w-full max-w-4xl grid-cols-2 items-start gap-4 @xl:grid-cols-[2fr_1fr_1fr] @xl:gap-5">
      <figure className="col-span-2 flex flex-col gap-2 @xl:col-span-1">
        <AspectRatio ratio={16 / 9} className="rounded-xl border bg-gradient-to-br from-brand-from via-brand-to to-chart-2">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-black shadow-lg"><Play className="size-6 translate-x-0.5" /></span>
          </div>
          <span className="absolute bottom-3 left-3 rounded-md bg-black/60 px-2 py-0.5 text-xs font-medium text-white">12:48</span>
        </AspectRatio>
        <figcaption className="text-xs text-muted-foreground">16 / 9 · Product tour</figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <AspectRatio ratio={1} className="rounded-xl border bg-muted">
          <div className="absolute inset-[18%] rounded-2xl bg-gradient-to-br from-chart-3 to-chart-2 shadow-lg" />
        </AspectRatio>
        <figcaption className="text-xs text-muted-foreground">1 / 1 · Product</figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <AspectRatio ratio={3 / 4} className="rounded-xl border bg-gradient-to-b from-chart-4/40 to-chart-1/40">
          <div className="absolute inset-x-4 bottom-4 h-1/3 rounded-lg bg-background/80 backdrop-blur" />
        </AspectRatio>
        <figcaption className="text-xs text-muted-foreground">3 / 4 · Portrait</figcaption>
      </figure>
    </div>
  )
}
`;export{e as default};