var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { RadioGroup, Radio } from "react-aria-components"
import { Download, Heart, Image as ImageIcon, RefreshCw, Sparkles, Wand2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Image generator: prompt, styles and results grid",
  description: "Text-to-image studio: prompt with enhance, visual style presets, aspect ratio and count controls, shimmering placeholders while generating and a grid of results with actions.",
  category: "AI",
  tags: ["ai", "image generation", "text to image", "diffusion", "creative", "gallery"],
  agent: "Use as an image generation workspace. Replace generate() with your image API and render returned URLs instead of the gradient art. STYLES and RATIOS are data.",
  height: 800,
} satisfies Meta

const STYLES = [
  { id: "photo", label: "Photoreal", art: "from-amber-200 via-orange-400 to-rose-600" },
  { id: "film", label: "35mm film", art: "from-stone-300 via-amber-600 to-stone-800" },
  { id: "anime", label: "Anime", art: "from-sky-300 via-fuchsia-300 to-violet-500" },
  { id: "3d", label: "3D render", art: "from-cyan-300 via-blue-500 to-indigo-700" },
  { id: "ink", label: "Ink wash", art: "from-zinc-100 via-zinc-400 to-zinc-800" },
  { id: "neon", label: "Neon noir", art: "from-pink-500 via-purple-700 to-slate-950" },
]
const RATIOS = { "1:1": "aspect-square", "4:5": "aspect-[4/5]", "16:9": "aspect-video", "9:16": "aspect-[9/16]" } as const
type Ratio = keyof typeof RATIOS

const PALETTES: Record<string, string[][]> = {
  photo: [["#fde68a", "#fb923c", "#be123c"], ["#fed7aa", "#f97316", "#7c2d12"], ["#fef3c7", "#f59e0b", "#9a3412"], ["#ffe4e6", "#fb7185", "#881337"]],
  film: [["#e7e5e4", "#b45309", "#292524"], ["#fafaf9", "#a16207", "#44403c"], ["#d6d3d1", "#92400e", "#1c1917"], ["#f5f5f4", "#ca8a04", "#57534e"]],
  anime: [["#bae6fd", "#f0abfc", "#8b5cf6"], ["#e0f2fe", "#c084fc", "#6366f1"], ["#fbcfe8", "#a5b4fc", "#7c3aed"], ["#cffafe", "#f9a8d4", "#a855f7"]],
  "3d": [["#a5f3fc", "#3b82f6", "#312e81"], ["#cffafe", "#06b6d4", "#1e3a8a"], ["#bfdbfe", "#6366f1", "#1e1b4b"], ["#99f6e4", "#0ea5e9", "#3730a3"]],
  ink: [["#fafafa", "#a1a1aa", "#27272a"], ["#f4f4f5", "#71717a", "#18181b"], ["#e4e4e7", "#52525b", "#09090b"], ["#fafafa", "#d4d4d8", "#3f3f46"]],
  neon: [["#ec4899", "#7e22ce", "#020617"], ["#f472b6", "#4c1d95", "#0f172a"], ["#22d3ee", "#9333ea", "#020617"], ["#fb7185", "#6d28d9", "#030712"]],
}

function ridge(seed: number, base: number, amp: number) {
  const pts = Array.from({ length: 9 }, (_, i) => {
    const y = base - amp * (0.4 + 0.6 * Math.abs(Math.sin(seed * 1.7 + i * 1.3)))
    return \`\${i * 12.5},\${y.toFixed(1)}\`
  })
  return \`M0,100 L\${pts.join(" L")} L100,100 Z\`
}

function Art({ colors, seed }: { colors: string[]; seed: number }) {
  const [a, b, c] = colors
  const sx = 25 + ((seed * 37) % 50)
  const sy = 30 + ((seed * 13) % 20)
  const id = \`art\${seed}\`
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id={\`\${id}s\`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="0.55" stopColor={b} /><stop offset="1" stopColor={a} /></linearGradient>
        <radialGradient id={\`\${id}g\`}><stop offset="0" stopColor={a} stopOpacity="1" /><stop offset="1" stopColor={a} stopOpacity="0" /></radialGradient>
        <linearGradient id={\`\${id}m\`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity="0.55" /><stop offset="1" stopColor={c} /></linearGradient>
      </defs>
      <rect width="100" height="100" fill={\`url(#\${id}s)\`} />
      <circle cx={sx} cy={sy} r="26" fill={\`url(#\${id}g)\`} opacity="0.8" />
      <circle cx={sx} cy={sy} r="7" fill={a} />
      <path d={ridge(seed, 72, 26)} fill={b} opacity="0.55" />
      <path d={ridge(seed + 3, 82, 22)} fill={\`url(#\${id}m)\`} opacity="0.8" />
      <path d={ridge(seed + 7, 94, 14)} fill={c} />
      <rect y="0" width="100" height="100" fill={a} opacity="0.06" />
    </svg>
  )
}

interface Batch { id: number; prompt: string; style: string; ratio: Ratio; count: number; loading: boolean }

export default function AiImageGenerator() {
  const [prompt, setPrompt] = React.useState("A lighthouse on a cliff at golden hour, waves crashing, soft haze, cinematic wide shot")
  const [style, setStyle] = React.useState("photo")
  const [ratio, setRatio] = React.useState<Ratio>("1:1")
  const [count, setCount] = React.useState(4)
  const [liked, setLiked] = React.useState<Set<string>>(new Set())
  const [batches, setBatches] = React.useState<Batch[]>([{ id: 1, prompt: "Misty pine forest at dawn, volumetric light", style: "film", ratio: "1:1", count: 4, loading: false }])

  const generate = () => {
    const id = Date.now()
    setBatches((b) => [{ id, prompt, style, ratio, count, loading: true }, ...b])
    setTimeout(() => setBatches((b) => b.map((x) => (x.id === id ? { ...x, loading: false } : x))), 2400)
  }
  const busy = batches.some((b) => b.loading)

  return (
    <div className="grid min-h-[800px] bg-background lg:grid-cols-[360px_1fr]">
      <aside className="flex flex-col gap-6 border-b p-5 sm:p-6 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="size-6 rotate-45 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />Prism</div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between"><span className="text-sm font-medium">Prompt</span>
            <Button variant="ghost" size="xs" onPress={() => setPrompt((p) => p + ", ultra detailed, dramatic rim lighting, 85mm lens")}><Wand2 /> Enhance</Button></div>
          <TextareaAutosize aria-label="Prompt" value={prompt} onChange={setPrompt} minRows={4} maxRows={8} showCount maxLength={600} />
        </div>
        <RadioGroup aria-label="Style" value={style} onChange={setStyle} className="grid gap-2">
          <span className="text-sm font-medium">Style</span>
          <div className="grid grid-cols-3 gap-2">
            {STYLES.map((s) => (
              <Radio key={s.id} value={s.id} className="group cursor-default outline-none">
                <span className={cn("block aspect-square rounded-xl bg-gradient-to-br ring-offset-2 ring-offset-background transition-all group-data-[hovered]:scale-[1.03] group-data-[selected]:ring-2 group-data-[selected]:ring-primary group-data-[focus-visible]:ring-2 group-data-[focus-visible]:ring-ring", s.art)} />
                <span className="mt-1.5 block truncate text-center text-xs text-muted-foreground group-data-[selected]:font-medium group-data-[selected]:text-foreground">{s.label}</span>
              </Radio>
            ))}
          </div>
        </RadioGroup>
        <div className="grid gap-2">
          <span className="text-sm font-medium">Aspect ratio</span>
          <SegmentedControl aria-label="Aspect ratio" fullWidth value={ratio} onChange={(v) => setRatio(v as Ratio)}>
            {(Object.keys(RATIOS) as Ratio[]).map((r) => <SegmentedControlItem key={r} value={r}>{r}</SegmentedControlItem>)}
          </SegmentedControl>
        </div>
        <Slider label="Images" minValue={1} maxValue={4} step={1} value={count} onChange={(v) => setCount(v as number)} />
        <Button size="lg" variant="gradient" className="mt-auto w-full" onPress={generate} isDisabled={!prompt.trim() || busy}>
          <Sparkles /> {busy ? "Generating…" : \`Generate · \${count * 2} credits\`}
        </Button>
        <p className="-mt-3 text-center text-xs text-muted-foreground">412 credits left this month</p>
      </aside>

      <main className="min-w-0 p-5 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-lg font-semibold tracking-tight">Creations</h1>
          <Badge variant="outline"><ImageIcon /> {batches.reduce((n, b) => n + b.count, 0)} images</Badge>
        </div>
        <div className="grid gap-10">
          {batches.map((b) => (
            <section key={b.id} aria-label={b.prompt}>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                <p className="min-w-0 flex-1 truncate">{b.loading ? <ShimmerText>{b.prompt}</ShimmerText> : b.prompt}</p>
                <Badge size="sm" variant="secondary">{STYLES.find((s) => s.id === b.style)?.label}</Badge>
                <Badge size="sm" variant="secondary">{b.ratio}</Badge>
              </div>
              <div className={cn("grid gap-3", b.ratio === "16:9" ? "sm:grid-cols-2" : "grid-cols-2 xl:grid-cols-4")}>
                {Array.from({ length: b.count }, (_, k) => {
                  const key = \`\${b.id}-\${k}\`
                  return (
                    <div key={key} className={cn("group relative overflow-hidden rounded-2xl bg-muted", RATIOS[b.ratio])}>
                      {b.loading ? (
                        <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_30%,color-mix(in_oklch,var(--color-foreground)_8%,transparent)_50%,transparent_70%)] bg-[length:200%_100%]">
                          <span className="absolute bottom-3 left-3 text-xs text-muted-foreground">{Math.min(96, 30 + k * 18)}%</span>
                        </div>
                      ) : (
                        <div className="absolute inset-0 animate-fade-in">
                          <Art colors={PALETTES[b.style]![k % 4]!} seed={(b.id % 97) + k * 7} />
                          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/50 to-transparent p-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                            <Button size="icon-xs" variant="glass" aria-label="Like" className="text-white" onPress={() => setLiked((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n })}><Heart className={cn(liked.has(key) && "fill-current")} /></Button>
                            <Button size="icon-xs" variant="glass" aria-label="Variations" className="text-white" isDisabled={busy} onPress={() => { const id = Date.now(); setBatches((all) => [{ id, prompt: \`Variations of: \${b.prompt}\`, style: b.style, ratio: b.ratio, count: 4, loading: true }, ...all]); setTimeout(() => setBatches((all) => all.map((x) => (x.id === id ? { ...x, loading: false } : x))), 2400) }}><RefreshCw /></Button>
                            <Button size="icon-xs" variant="glass" aria-label="Download" className="text-white" onPress={(e) => { const svg = (e.target as HTMLElement).closest(".group")?.querySelector("svg"); if (svg) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" })); a.download = \`prism-\${key}.svg\`; a.click(); URL.revokeObjectURL(a.href) } toast.success("Image downloaded", { description: \`prism-\${key}.svg · AI-generated\` }) }}><Download /></Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};