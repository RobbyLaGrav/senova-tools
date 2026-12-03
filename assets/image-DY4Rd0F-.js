var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RotateCw } from "@/components/ui/icons"
import { Image } from "@/components/ui/image"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Image",
  description: "Image with a shimmering gradient or blurred placeholder, a soft fade-in on load, a graceful fallback on error and a fixed aspect ratio.",
  category: "Media",
  tags: ["image", "img", "picture", "placeholder", "lazy", "blur", "fallback"],
  agent: "Use instead of a bare <img> in cards and galleries. Props: src, alt (required), ratio (e.g. 16/9), rounded, fit, blurDataURL (LQIP), fallback. Set ratio to avoid layout shift.",
} satisfies Meta

/** Illustrative landscape as an SVG data URL (no network). */
function scene(h: number, label = "") {
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(\${h} 70% 82%)"/><stop offset="1" stop-color="hsl(\${h + 30} 80% 92%)"/></linearGradient></defs><rect width="800" height="500" fill="url(#s)"/><circle cx="590" cy="170" r="70" fill="hsl(\${h + 40} 95% 96%)" opacity=".9"/><path d="M0 330 L140 230 L260 300 L400 190 L560 300 L680 240 L800 290 V500 H0Z" fill="hsl(\${h} 35% 62%)"/><path d="M0 390 L180 300 L330 370 L470 290 L640 380 L800 330 V500 H0Z" fill="hsl(\${h + 10} 40% 45%)"/><path d="M0 440 L220 380 L420 440 L600 390 L800 430 V500 H0Z" fill="hsl(\${h + 20} 45% 28%)"/>\${label ? \`<text x="40" y="470" font-family="sans-serif" font-size="22" fill="white" opacity=".85">\${label}</text>\` : ""}</svg>\`
  return \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(svg)}\`
}

export default function Example() {
  const [src, setSrc] = React.useState<string | undefined>(undefined)
  const [key, setKey] = React.useState(0)
  React.useEffect(() => {
    setSrc(undefined)
    const id = window.setTimeout(() => setSrc(scene(205, "Lake Tekapo")), 1100)
    return () => window.clearTimeout(id)
  }, [key])
  return (
    <div className="grid w-full max-w-3xl gap-5 @xl:grid-cols-[1.6fr_1fr]">
      <figure className="flex flex-col gap-2">
        <Image key={key} src={src} alt="Mountains reflected in a calm alpine lake at dawn" ratio={16 / 10} rounded="xl" loading="eager" />
        <figcaption className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{src ? "Loaded · fades in from the placeholder" : "Loading · shimmering placeholder"}</span>
          <Button size="xs" variant="ghost" onPress={() => setKey((k) => k + 1)}>
            <RotateCw /> Replay
          </Button>
        </figcaption>
      </figure>
      <div className="grid grid-cols-2 content-start gap-4">
        <figure className="flex flex-col gap-2">
          <Image src={scene(25)} alt="Desert ridge at sunset" ratio={1} rounded="2xl" />
          <figcaption className="text-xs text-muted-foreground">Square, 2xl</figcaption>
        </figure>
        <figure className="flex flex-col gap-2">
          <Image src={scene(290)} alt="Violet dusk over hills" ratio={1} rounded="full" />
          <figcaption className="text-xs text-muted-foreground">Circle</figcaption>
        </figure>
        <figure className="col-span-2 flex flex-col gap-2">
          <Image src="data:image/png;base64,broken" alt="Team offsite in Lisbon, 2026" ratio={16 / 7} rounded="xl" />
          <figcaption className="text-xs text-muted-foreground">Error state falls back to the alt text</figcaption>
        </figure>
      </div>
    </div>
  )
}
`;export{e as default};