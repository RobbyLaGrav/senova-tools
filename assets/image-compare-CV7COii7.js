var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ImageCompare } from "@/components/ui/image-compare"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Image Compare",
  description: "Before/after slider with a draggable handle; click anywhere to jump and use arrow keys, since the handle is a real slider.",
  category: "Media",
  tags: ["before after", "comparison", "slider", "image", "diff", "retouch"],
  agent: "Props: before, after (nodes that fill the box: img or Image), beforeLabel/afterLabel, defaultValue (0-100), ratio. Both images must share size and framing.",
} satisfies Meta

function Dashboard({ redesigned }: { redesigned?: boolean }) {
  return (
    <div className={redesigned ? "flex size-full bg-background" : "flex size-full bg-muted grayscale"}>
      <div className={redesigned ? "flex w-1/5 flex-col gap-2 border-r bg-card p-3" : "flex w-1/5 flex-col gap-2 bg-foreground/80 p-3"}>
        <div className={redesigned ? "mb-2 h-3 w-2/3 rounded-full bg-gradient-to-r from-brand-from to-brand-to" : "mb-2 h-3 w-2/3 bg-background/60"} />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={redesigned ? \`h-2.5 rounded-full \${i === 1 ? "bg-primary/70" : "bg-foreground/10"}\` : "h-2.5 bg-background/30"} style={{ width: \`\${60 + ((i * 13) % 30)}%\` }} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={redesigned ? "rounded-xl border bg-card p-3 shadow-xs" : "border border-foreground/30 bg-background p-3"}>
              <div className="h-2 w-1/2 rounded-full bg-foreground/15" />
              <div className={redesigned ? "mt-2 h-4 w-2/3 rounded-full bg-foreground/70" : "mt-2 h-4 w-2/3 bg-foreground/40"} />
            </div>
          ))}
        </div>
        <div className={redesigned ? "relative flex-1 overflow-hidden rounded-xl border bg-card shadow-xs" : "relative flex-1 border border-foreground/30 bg-background"}>
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {redesigned ? (
              <>
                <path d="M0 80 C40 70 60 50 100 55 S160 30 200 35 S260 15 300 20 V100 H0Z" className="fill-primary/15" />
                <path d="M0 80 C40 70 60 50 100 55 S160 30 200 35 S260 15 300 20" fill="none" className="stroke-primary" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </>
            ) : (
              <polyline points="0,80 50,70 100,55 150,45 200,35 250,30 300,20" fill="none" className="stroke-foreground/60" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
        </div>
      </div>
    </div>
  )
}

export default function Example() {
  return (
    <div className="w-full max-w-2xl">
      <ImageCompare before={<Dashboard />} after={<Dashboard redesigned />} beforeLabel="2024" afterLabel="2026 redesign" defaultValue={45} aria-label="Dashboard redesign comparison" />
    </div>
  )
}
`;export{e as default};