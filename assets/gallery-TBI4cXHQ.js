var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Gallery, type GalleryItem } from "@/components/ui/gallery"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Gallery",
  description: "Responsive image grid that opens a full-screen viewer with previous/next, arrow keys, thumbnails and captions.",
  category: "Media",
  tags: ["gallery", "lightbox", "grid", "masonry", "photos", "viewer"],
  agent: "Props: items ({src, alt, caption?, ratio?}[]), columns (2-5), layout ('grid'|'masonry'). The viewer is a React Aria Modal: focus trapped, Escape closes, arrows navigate.",
} satisfies Meta

function photo(h: number, kind: number) {
  const shapes = [
    \`<path d="M0 420 L200 260 L340 360 L520 220 L800 400 V600 H0Z" fill="hsl(\${h} 35% 40%)"/><path d="M0 500 L260 400 L520 480 L800 420 V600 H0Z" fill="hsl(\${h + 15} 40% 25%)"/>\`,
    \`<circle cx="400" cy="330" r="150" fill="hsl(\${h + 30} 70% 70%)"/><rect y="420" width="800" height="180" fill="hsl(\${h} 45% 30%)"/>\`,
    \`<g fill="hsl(\${h + 20} 30% 30%)"><rect x="80" y="260" width="120" height="340"/><rect x="230" y="180" width="140" height="420"/><rect x="400" y="300" width="100" height="300"/><rect x="530" y="220" width="170" height="380"/></g>\`,
  ]
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(\${h} 65% 78%)"/><stop offset="1" stop-color="hsl(\${h + 35} 75% 90%)"/></linearGradient></defs><rect width="800" height="600" fill="url(#s)"/>\${shapes[kind % 3]}</svg>\`
  return \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(svg)}\`
}

const ITEMS: GalleryItem[] = [
  { src: photo(205, 0), alt: "Blue ridge mountains at first light", caption: "Blue Ridge, 6:12 AM" },
  { src: photo(25, 1), alt: "Sun setting over a desert plain", caption: "Mojave sunset" },
  { src: photo(260, 2), alt: "City skyline at dusk", caption: "Downtown at dusk" },
  { src: photo(150, 0), alt: "Green valley after rain", caption: "Valley after rain" },
  { src: photo(330, 1), alt: "Pink moon rising over a bay", caption: "Moonrise over the bay" },
  { src: photo(45, 2), alt: "Warehouses in golden hour light", caption: "Harbor district" },
]

export default function Example() {
  return (
    <div className="w-full max-w-3xl">
      <Gallery items={ITEMS} columns={3} aria-label="Field trip photos" />
    </div>
  )
}
`;export{e as default};