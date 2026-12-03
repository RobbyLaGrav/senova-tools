var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { LightboxGallery, type LightboxItem } from "@/components/ui/lightbox"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Lightbox",
  description: "Full-screen media viewer with previous/next, arrow keys, thumbnails and captions, opened from a responsive gallery grid.",
  category: "Overlays",
  tags: ["gallery", "image viewer", "photos", "carousel", "media", "zoom"],
  agent: "Use LightboxGallery for a grid that opens the viewer, or control <Lightbox items index onIndexChange isOpen onOpenChange/> yourself. Items: { id, alt, title, caption, src } or render(size) for custom media. Always provide alt text.",
} satisfies Meta

// Generated artwork stands in for photos: layered gradients and SVG hills, no network requests.
function Scene({ from, to, sun, hill }: { from: string; to: string; sun: string; hill: string }) {
  return (
    <div className="relative size-full bg-background">
      <div className={\`absolute inset-0 bg-gradient-to-b \${from} \${to}\`} />
      <div className={\`absolute left-[62%] top-[18%] aspect-square w-[13%] rounded-full \${sun} opacity-90 blur-[1px]\`} />
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 140 Q60 95 120 128 T240 110 T300 120 V200 H0Z" className={hill} opacity="0.55" />
        <path d="M0 165 Q80 125 160 158 T300 150 V200 H0Z" className={hill} />
      </svg>
    </div>
  )
}

const items: LightboxItem[] = [
  { id: "1", title: "First light, Sintra", alt: "Soft orange sunrise over layered green hills", caption: "Shot at 6:42 from the Cruz Alta trail, a few minutes before the fog lifted.", render: () => <Scene from="from-chart-3/70" to="to-chart-1/80" sun="bg-warning" hill="fill-chart-2" /> },
  { id: "2", title: "Blue hour, Porto", alt: "Deep blue dusk with a pale moon over dark ridges", caption: "Long exposure from the Dom Luís I bridge.", render: () => <Scene from="from-info/80" to="to-chart-5/70" sun="bg-white/80" hill="fill-foreground/70" /> },
  { id: "3", title: "Dunes, Comporta", alt: "Warm pastel sky above rolling sand dunes", caption: "Late afternoon wind shaping the dunes.", render: () => <Scene from="from-chart-4/40" to="to-warning/60" sun="bg-white" hill="fill-chart-1/80" /> },
  { id: "4", title: "Valley mist, Gerês", alt: "Green valley with mist and a faint sun", caption: "The valley fills with cloud most mornings in October.", render: () => <Scene from="from-success/30" to="to-muted" sun="bg-white/90" hill="fill-success" /> },
  { id: "5", title: "Afterglow, Algarve", alt: "Pink and violet afterglow over the coastline", caption: "Ten minutes after sunset at Ponta da Piedade.", render: () => <Scene from="from-chart-5/60" to="to-primary/60" sun="bg-warning/80" hill="fill-chart-5" /> },
  { id: "6", title: "Snowline, Estrela", alt: "Cold pale sky above snowy peaks", caption: "The highest point in mainland Portugal, 1,993 m.", render: () => <Scene from="from-info/30" to="to-background" sun="bg-white" hill="fill-muted-foreground/60" /> },
]

export default function Example() {
  return (
    <div className="w-[42rem] max-w-full">
      <LightboxGallery items={items} />
      <p className="mt-3 text-center text-sm text-muted-foreground">Open a photo, then use ← → or the thumbnails.</p>
    </div>
  )
}
`;export{e as default};