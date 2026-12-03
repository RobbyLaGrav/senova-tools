var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Slider, SliderThumb, SliderTrack, ToggleButton } from "react-aria-components"
import { Subtitles as Captions, Maximize, Minimize, Pause, Play, Volume1, Volume2, VolumeX } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface VideoCaption {
  /** Seconds. */
  start: number
  end: number
  text: string
}

export interface VideoPlayerProps extends Omit<React.ComponentProps<"div">, "children"> {
  src?: string
  poster?: string
  /** Title shown top-left and used as the accessible name. */
  title?: string
  /** Caption cues rendered over the video when captions are on. */
  captions?: VideoCaption[]
  /** Box aspect ratio. Default 16/9. */
  ratio?: number
  /** Start with captions on. */
  defaultCaptions?: boolean
  /** Extra props for the underlying <video>. */
  videoProps?: Omit<React.ComponentProps<"video">, "src" | "poster" | "controls">
}

export function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  return h ? \`\${h}:\${String(m).padStart(2, "0")}:\${String(sec).padStart(2, "0")}\` : \`\${m}:\${String(sec).padStart(2, "0")}\`
}

const ctrlBtn = cn(
  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-white outline-none transition-[background-color,transform]",
  "data-[hovered]:bg-white/15 data-[pressed]:scale-95 data-[focus-visible]:ring-2 data-[focus-visible]:ring-white/80 data-[selected]:bg-white/20",
  "[&_svg]:size-[18px]",
)

/** Thin media scrubber built on React Aria Slider (keyboard, touch, screen readers). */
export function MediaSlider({ value, max, onChange, onChangeEnd, label, buffered, valueText, className }: { value: number; max: number; onChange: (v: number) => void; onChangeEnd?: (v: number) => void; label: string; buffered?: number; valueText?: string; className?: string }) {
  return (
    <Slider aria-label={label} minValue={0} maxValue={max || 1} step={0.1} value={Math.min(value, max || 1)} onChange={onChange} onChangeEnd={onChangeEnd} className={cn("group/slider flex w-full items-center", className)}>
      <SliderTrack className="relative h-5 w-full cursor-pointer">
        {({ state }) => (
          <>
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-[height] group-data-[hovered]/slider:h-1.5">
              {buffered != null ? <div className="absolute inset-y-0 left-0 bg-white/30" style={{ width: \`\${(buffered / (max || 1)) * 100}%\` }} /> : null}
              <div className="absolute inset-y-0 left-0 bg-white" style={{ width: \`\${state.getThumbPercent(0) * 100}%\` }} />
            </div>
            <SliderThumb
              aria-valuetext={valueText}
              className="top-1/2 size-3.5 rounded-full bg-white shadow-md outline-none ring-black/20 transition-transform data-[dragging]:scale-125 data-[focus-visible]:ring-4 data-[focus-visible]:ring-white/50 scale-0 group-data-[hovered]/slider:scale-100 data-[focus-visible]:scale-100"
            />
          </>
        )}
      </SliderTrack>
    </Slider>
  )
}

/**
 * Video with custom accessible controls: play/pause, scrubber, time, volume, captions and fullscreen; keyboard shortcuts (Space/K, ←/→, M, F, C).
 * Controls auto-hide while playing. Pass \`captions\` cues for subtitles; always provide a \`poster\`.
 */
export function VideoPlayer({ src, poster, title, captions, ratio = 16 / 9, defaultCaptions = false, videoProps, className, ...props }: VideoPlayerProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const video = React.useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [buffered, setBuffered] = React.useState(0)
  const [volume, setVolume] = React.useState(1)
  const [muted, setMuted] = React.useState(false)
  const [cc, setCc] = React.useState(defaultCaptions)
  const [fullscreen, setFullscreen] = React.useState(false)
  const [idle, setIdle] = React.useState(false)
  const [started, setStarted] = React.useState(false)
  const [scrubbing, setScrubbing] = React.useState<number | null>(null)
  const idleTimer = React.useRef<number | undefined>(undefined)

  const poke = React.useCallback(() => {
    setIdle(false)
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIdle(true), 2600)
  }, [])
  React.useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  React.useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === root.current)
    document.addEventListener("fullscreenchange", onFs)
    return () => document.removeEventListener("fullscreenchange", onFs)
  }, [])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      setStarted(true)
      v.play()?.catch(() => setPlaying(false))
    } else v.pause()
    poke()
  }
  const seek = (t: number) => {
    const v = video.current
    if (!v || !Number.isFinite(t)) return
    v.currentTime = Math.max(0, Math.min(duration || 0, t))
    setTime(v.currentTime)
  }
  const setVol = (val: number) => {
    const v = video.current
    if (!v) return
    v.volume = val
    v.muted = val === 0
  }
  const toggleMute = () => {
    const v = video.current
    if (!v) return
    v.muted = !v.muted
    if (!v.muted && v.volume === 0) v.volume = 0.6
  }
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    else root.current?.requestFullscreen?.().catch(() => {})
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement
    if (target.closest("[role=slider],input")) return
    const k = e.key.toLowerCase()
    if (k === " " || k === "k") {
      if (target.closest("button") && k === " ") return
      toggle()
    } else if (k === "arrowright") seek(time + 5)
    else if (k === "arrowleft") seek(time - 5)
    else if (k === "m") toggleMute()
    else if (k === "f") toggleFs()
    else if (k === "c" && captions?.length) setCc((c) => !c)
    else return
    e.preventDefault()
    poke()
  }

  const shownTime = scrubbing ?? time
  const cue = cc ? captions?.find((c) => shownTime >= c.start && shownTime < c.end) : undefined
  const hide = playing && idle && scrubbing == null
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2

  return (
    <div
      ref={root}
      role="region"
      aria-label={title ? \`Video: \${title}\` : "Video player"}
      tabIndex={0}
      {...props}
      onKeyDown={onKeyDown}
      onPointerMove={poke}
      onFocus={poke}
      className={cn(
        "group/player @container/video relative isolate w-full overflow-hidden rounded-xl bg-black text-white shadow-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        fullscreen && "rounded-none",
        hide && "cursor-none",
        className,
      )}
      style={{ aspectRatio: fullscreen ? undefined : String(ratio), ...props.style }}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        {...videoProps}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onDurationChange={(e) => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onProgress={(e) => {
          const b = e.currentTarget.buffered
          if (b.length) setBuffered(b.end(b.length - 1))
        }}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume)
          setMuted(e.currentTarget.muted)
        }}
        className="absolute inset-0 size-full object-cover"
      />

      {/* top bar */}
      {title ? (
        <div className={cn("pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-3 text-sm font-medium transition-opacity duration-300", hide ? "opacity-0" : "opacity-100")}>
          {title}
        </div>
      ) : null}

      {/* big play */}
      <AriaButton
        aria-label={playing ? "Pause" : "Play"}
        onPress={toggle}
        className={cn(
          "absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white shadow-xl outline-none ring-1 ring-white/25 backdrop-blur-md transition-[opacity,transform,background-color] duration-300 @sm/video:size-16",
          "data-[hovered]:scale-105 data-[hovered]:bg-white/25 data-[focus-visible]:ring-4 data-[focus-visible]:ring-white/60",
          playing ? "pointer-events-none scale-90 opacity-0" : "opacity-100",
        )}
        excludeFromTabOrder
      >
        <Play aria-hidden className="ml-1 size-6 fill-current @sm/video:size-7" />
      </AriaButton>

      {/* captions: sized and placed by the player's own width, so they stay clear of the title in a small player */}
      <div aria-live="polite" className={cn("pointer-events-none absolute inset-x-0 flex justify-center px-3 transition-[bottom] duration-300 @sm/video:px-6", hide ? "bottom-3 @sm/video:bottom-6" : "bottom-16 @sm/video:bottom-24")}>
        {cue ? <span className="max-w-[85%] rounded-md bg-black/75 px-2 py-0.5 text-center text-xs leading-snug text-white @sm/video:px-3 @sm/video:py-1 @sm/video:text-sm @xl/video:text-base">{cue.text}</span> : null}
      </div>

      {/* controls */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-2 pt-12 transition-[opacity,transform] duration-300",
          hide ? "pointer-events-none translate-y-2 opacity-0" : "opacity-100",
          !started && !playing && "opacity-100",
        )}
      >
        <MediaSlider
          label="Seek"
          value={shownTime}
          max={duration}
          buffered={buffered}
          valueText={\`\${formatTime(shownTime)} of \${formatTime(duration)}\`}
          onChange={(v) => setScrubbing(v)}
          onChangeEnd={(v) => {
            seek(v)
            setScrubbing(null)
          }}
          className="px-1"
        />
        <div className="flex items-center gap-1">
          <AriaButton aria-label={playing ? "Pause" : "Play"} onPress={toggle} className={ctrlBtn}>
            {playing ? <Pause aria-hidden className="fill-current" /> : <Play aria-hidden className="fill-current" />}
          </AriaButton>
          <div className="group/vol flex items-center">
            <AriaButton aria-label={muted ? "Unmute" : "Mute"} onPress={toggleMute} className={ctrlBtn}>
              <VolumeIcon aria-hidden />
            </AriaButton>
            <div className="w-0 overflow-hidden transition-[width] duration-300 ease-out-expo group-hover/vol:w-20 group-focus-within/vol:w-20">
              <MediaSlider label="Volume" value={muted ? 0 : volume} max={1} onChange={setVol} valueText={\`\${Math.round((muted ? 0 : volume) * 100)}%\`} className="w-18 px-2" />
            </div>
          </div>
          <span className="ml-1 text-xs font-medium tabular-nums text-white/90">
            {formatTime(shownTime)} <span className="text-white/50">/ {formatTime(duration)}</span>
          </span>
          <div className="ml-auto flex items-center gap-1">
            {captions?.length ? (
              <ToggleButton aria-label="Captions" isSelected={cc} onChange={setCc} className={ctrlBtn}>
                <Captions aria-hidden />
              </ToggleButton>
            ) : null}
            <AriaButton aria-label={fullscreen ? "Exit full screen" : "Full screen"} onPress={toggleFs} className={ctrlBtn}>
              {fullscreen ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
            </AriaButton>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};