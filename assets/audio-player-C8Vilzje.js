var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Select, SelectValue, Slider, SliderThumb, SliderTrack } from "react-aria-components"
import { Pause, Play, RotateCcw, RotateCw } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { PopoverSurface } from "@/components/ui/popover"
import { ListBox, ListBoxItem } from "@/components/ui/list-box"

export interface AudioPlayerProps extends Omit<React.ComponentProps<"div">, "children"> {
  src?: string
  title: string
  /** Artist, show or author line. */
  subtitle?: string
  /** Artwork node (an Image, gradient or icon). */
  artwork?: React.ReactNode
  /** Number of waveform bars. Default 56. */
  bars?: number
  /** Real peaks (0-1) if you have them; otherwise a deterministic pseudo-waveform is generated from the title. */
  peaks?: number[]
  /** Playback speeds offered. */
  speeds?: number[]
  /** Duration in seconds to show before metadata loads. */
  duration?: number
}

function fakePeaks(seed: string, n: number) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  const rand = () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: n }, (_, i) => {
    const env = 0.55 + 0.45 * Math.sin((i / n) * Math.PI * 1.6 + 0.4) * Math.sin((i / n) * Math.PI)
    return Math.max(0.12, Math.min(1, env * (0.45 + rand() * 0.75)))
  })
}

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0
  return \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, "0")}\`
}

const iconBtn = cn(
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors",
  "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-4",
)

/**
 * Compact audio player: play/pause, ±15s skip, a seekable waveform (React Aria Slider), elapsed/total time and a speed picker.
 * Pass \`peaks\` for a real waveform; without it the bars are generated deterministically from the title.
 */
export function AudioPlayer({ src, title, subtitle, artwork, bars = 56, peaks, speeds = [0.75, 1, 1.25, 1.5, 2], duration: durationProp = 0, className, ...props }: AudioPlayerProps) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const [duration, setDuration] = React.useState(durationProp)
  const [speed, setSpeed] = React.useState(1)
  const [scrub, setScrub] = React.useState<number | null>(null)
  const heights = React.useMemo(() => {
    if (!peaks?.length) return fakePeaks(title, bars)
    return Array.from({ length: bars }, (_, i) => peaks[Math.floor((i / bars) * peaks.length)] ?? 0.1)
  }, [peaks, title, bars])

  const toggle = () => {
    const a = audio.current
    if (!a) return
    if (a.paused) a.play()?.catch(() => setPlaying(false))
    else a.pause()
  }
  const seek = (t: number) => {
    const a = audio.current
    if (!a || !duration) return
    a.currentTime = Math.max(0, Math.min(duration, t))
    setTime(a.currentTime)
  }
  React.useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed
  }, [speed])

  const shown = scrub ?? time
  const progress = duration ? shown / duration : 0

  return (
    <div {...props} className={cn("flex w-full items-center gap-4 rounded-2xl border bg-card p-3 pr-4 text-card-foreground shadow-xs", className)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
      />
      {artwork ? <div className="hidden size-16 shrink-0 overflow-hidden rounded-xl sm:block">{artwork}</div> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <AriaButton
            aria-label={playing ? \`Pause \${title}\` : \`Play \${title}\`}
            onPress={toggle}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm shadow-primary/25 outline-none transition-[transform,background-color] data-[hovered]:bg-primary/90 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
          >
            {playing ? <Pause aria-hidden className="size-4 fill-current" /> : <Play aria-hidden className="ml-0.5 size-4 fill-current" />}
          </AriaButton>
          {/* In a narrow player the title wraps and the controls drop to their own line instead of squeezing it. */}
          <div className="min-w-[9rem] flex-1">
            <p className="break-words text-sm font-medium leading-tight">{title}</p>
            {subtitle ? <p className="break-words text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
          <div className="ml-auto flex items-center gap-0.5">
            <AriaButton aria-label="Back 15 seconds" onPress={() => seek(time - 15)} className={iconBtn}>
              <RotateCcw aria-hidden />
            </AriaButton>
            <AriaButton aria-label="Forward 15 seconds" onPress={() => seek(time + 15)} className={iconBtn}>
              <RotateCw aria-hidden />
            </AriaButton>
            <Select aria-label="Playback speed" selectedKey={String(speed)} onSelectionChange={(k) => k != null && setSpeed(Number(k))}>
              <AriaButton className="ml-1 inline-flex h-7 min-w-11 items-center justify-center rounded-md border border-input bg-background px-1.5 text-xs font-medium tabular-nums outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <SelectValue>{\`\${speed}×\`}</SelectValue>
              </AriaButton>
              <PopoverSurface placement="bottom end" className="min-w-24">
                <ListBox>
                  {speeds.map((s) => (
                    <ListBoxItem key={s} id={String(s)} textValue={\`\${s}×\`}>
                      <span className="tabular-nums">{s}×</span>
                    </ListBoxItem>
                  ))}
                </ListBox>
              </PopoverSurface>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-9 text-[11px] tabular-nums text-muted-foreground">{fmt(shown)}</span>
          <Slider
            aria-label={\`Seek \${title}\`}
            minValue={0}
            maxValue={duration || 1}
            step={0.1}
            value={shown}
            isDisabled={!duration}
            onChange={setScrub}
            onChangeEnd={(v) => {
              seek(v)
              setScrub(null)
            }}
            className="group/wave flex-1"
          >
            <SliderTrack className="relative flex h-9 w-full cursor-pointer items-center">
              <div aria-hidden className="flex h-full w-full items-center gap-[2px]">
                {heights.map((h, i) => {
                  const done = (i + 0.5) / heights.length <= progress
                  return (
                    <span
                      key={i}
                      className={cn("min-w-0 flex-1 rounded-full transition-[background-color,height] duration-200", done ? "bg-primary" : "bg-foreground/15 group-data-[hovered]/wave:bg-foreground/25")}
                      style={{ height: \`\${Math.round(h * 100)}%\` }}
                    />
                  )
                })}
              </div>
              <SliderThumb aria-valuetext={\`\${fmt(shown)} of \${fmt(duration)}\`} className="top-1/2 h-9 w-0.5 rounded-full bg-primary opacity-0 outline-none data-[focus-visible]:opacity-100 data-[focus-visible]:ring-4 data-[focus-visible]:ring-ring group-data-[hovered]/wave:opacity-100" />
            </SliderTrack>
          </Slider>
          <span className="w-9 text-right text-[11px] tabular-nums text-muted-foreground">{fmt(duration)}</span>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};