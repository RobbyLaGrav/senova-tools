var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { ArrowRight, Heart, Play, Star } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Annotation } from "@/components/ui/annotation"
import { MagneticButton, MagneticWrap } from "@/components/ui/magnetic-button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Magnetic Button",
  description: "The library Button with a spring pull toward the cursor and a label that drifts further for depth.",
  category: "Signature",
  tags: ["magnetic", "cursor", "spring", "cta", "hover", "button", "hero"],
  agent: "Use for one or two hero calls to action, not every button. Same props as Button (variant, size, onPress) plus strength (0-1), radius (px around it where the pull starts), stiffness and damping. MagneticWrap gives the same pull to any element (links, icons). Off for touch and reduced motion.",
} satisfies Meta

export default function Example() {
  const [stars, setStars] = React.useState(2481)
  const [starred, setStarred] = React.useState(false)
  const [liked, setLiked] = React.useState(false)
  return (
    <div className="flex w-full max-w-[820px] flex-col items-center gap-12 py-10">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <Annotation label="feel the pull" placement="top-start" tilt={-5}>
          <MagneticButton variant="gradient" size="xl" className="rounded-full" strength={0.4} onPress={() => toast.success("Trial started", { description: "14 days of Orbit Pro, no card needed." })}>
            Start free trial <ArrowRight />
          </MagneticButton>
        </Annotation>
        <MagneticButton variant="outline" size="xl" className="rounded-full" onPress={() => toast("Playing the 2-minute tour", { description: "Orbit in two minutes, with captions." })}>
          <Play /> Watch the tour
        </MagneticButton>
        <MagneticButton
          variant={starred ? "soft" : "secondary"}
          size="xl"
          className="rounded-full tabular-nums"
          aria-pressed={starred}
          onPress={() => { setStarred((s) => !s); setStars((n) => n + (starred ? -1 : 1)) }}
        >
          <Star className={starred ? "fill-current" : undefined} /> {stars.toLocaleString("en-US")}
        </MagneticButton>
      </div>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <MagneticWrap strength={0.5} radius={30}>
          <Button
            variant="outline"
            size="icon-lg"
            aria-label={liked ? "Unlike" : "Like"}
            aria-pressed={liked}
            onPress={() => setLiked((l) => !l)}
            className="size-12 rounded-full bg-card shadow-sm [&_svg]:size-5"
          >
            <Heart className={liked ? "fill-primary text-primary" : undefined} />
          </Button>
        </MagneticWrap>
        MagneticWrap works on any element
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};