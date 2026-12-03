var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger } from "react-aria-components"
import { Play, Pause, Volume2, Maximize2, Subtitles } from "@/components/ui/icons"
import { DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Testimonials: video cards",
  description: "Portrait video-testimonial cards with gradient thumbnails, a play overlay and pull quote; pressing one opens a modal player mockup.",
  category: "Marketing",
  tags: ["testimonials", "video", "play button", "modal", "customer stories"],
  agent: "Use for video case studies. Edit VIDEOS; replace the player mockup inside the modal with your <video> or embed.",
  height: 720,
} satisfies Meta

const VIDEOS = [
  { name: "Jamal Wright", role: "Owner, Wright's Bakehouse", pull: "We cut food waste by a third in two months.", duration: "1:42", tint: "from-[oklch(0.7_0.12_60)] to-[oklch(0.35_0.08_30)]" },
  { name: "Elena Petrova", role: "GM, Saltmarsh Bistro", pull: "Forecasting tells me how many covers to prep for. It's eerily right.", duration: "2:08", tint: "from-[oklch(0.65_0.1_200)] to-[oklch(0.3_0.06_240)]" },
  { name: "Hiro Tanaka", role: "Chef-owner, Kumo Ramen", pull: "Ordering from suppliers used to take my Sundays.", duration: "1:15", tint: "from-[oklch(0.7_0.1_150)] to-[oklch(0.3_0.06_170)]" },
  { name: "Amara Okafor", role: "Ops, Ember Group (9 sites)", pull: "Every location on one dashboard, finally.", duration: "3:01", tint: "from-[oklch(0.68_0.14_10)] to-[oklch(0.3_0.08_340)]" },
]

type Video = (typeof VIDEOS)[number]

function Silhouette() {
  return (
    <div aria-hidden className="absolute inset-0">
      <div className="absolute left-1/2 top-[24%] size-24 -translate-x-1/2 rounded-full bg-black/25" />
      <div className="absolute -bottom-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-black/25" />
    </div>
  )
}

function Player({ v }: { v: Video }) {
  const [playing, setPlaying] = React.useState(true)
  return (
    <div className={cn("relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br", v.tint)}>
      <Silhouette />
      <div className="absolute inset-x-0 bottom-14 text-center">
        <span className="rounded bg-black/60 px-2 py-1 text-sm text-white">"{v.pull}"</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-8 text-white">
        <AriaButton aria-label={playing ? "Pause" : "Play"} onPress={() => setPlaying((p) => !p)} className="rounded-md p-1 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-white">
          {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        </AriaButton>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"><div className="h-full w-1/3 rounded-full bg-white" /></div>
        <span className="font-mono text-xs tabular-nums">0:34 / {v.duration}</span>
        <Subtitles className="size-4" /><Volume2 className="size-4" /><Maximize2 className="size-4" />
      </div>
    </div>
  )
}

export default function TestimonialsVideoCards() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-lg text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Restaurants, in their own words</h2>
          <p className="max-w-sm text-muted-foreground">Real kitchens using Mise to forecast, order and prep. Unscripted, filmed on a Tuesday.</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {VIDEOS.map((v) => (
            <DialogTrigger key={v.name}>
              <AriaButton
                aria-label={\`Play video testimonial from \${v.name}\`}
                className={cn(
                  "group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-b text-left text-white shadow-md outline-none transition-transform duration-300 ease-out-expo data-[hovered]:-translate-y-1 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                  v.tint,
                )}
              >
                <Silhouette />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute right-3 top-3 rounded-full bg-black/40 px-2 py-0.5 font-mono text-[11px] backdrop-blur">{v.duration}</span>
                <span className="absolute left-1/2 top-[42%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/25 ring-1 ring-white/40 backdrop-blur-md transition-transform duration-300 group-data-[hovered]:scale-110">
                  <Play className="ml-0.5 size-5 fill-white" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-balance text-[15px] font-medium leading-snug">"{v.pull}"</p>
                  <p className="mt-3 text-sm font-semibold">{v.name}</p>
                  <p className="text-xs text-white/70">{v.role}</p>
                </div>
              </AriaButton>
              <DialogContent size="xl" aria-label={\`Video testimonial from \${v.name}\`}>
                <Player v={v} />
                <div>
                  <p className="font-semibold">{v.name}</p>
                  <p className="text-sm text-muted-foreground">{v.role}</p>
                </div>
              </DialogContent>
            </DialogTrigger>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};