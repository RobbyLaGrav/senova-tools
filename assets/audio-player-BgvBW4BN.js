var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Mic, Music } from "@/components/ui/icons"
import { AudioPlayer } from "@/components/ui/audio-player"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Audio Player",
  description: "Compact audio player with a seekable waveform, ±15s skip, elapsed and total time and a playback-speed picker.",
  category: "Media",
  tags: ["audio", "podcast", "player", "waveform", "voice note", "media"],
  agent: "Props: src, title, subtitle, artwork, peaks (0-1 array for a real waveform), speeds, duration. Without peaks the waveform is generated deterministically from the title. Use for podcasts, voice notes and call recordings.",
} satisfies Meta

/** A soft two-note chime as a generated WAV, so the demo plays without any network request. */
function chimeWavUrl(seconds: number, f1: number, f2: number) {
  const rate = 8000
  const n = rate * seconds
  const buf = new ArrayBuffer(44 + n)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVE"); str(12, "fmt ")
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true)
  v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, "data"); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) {
    const t = i / rate
    const beat = t % 2
    const env = Math.exp(-beat * 2.2) * 0.12
    const s = Math.sin(2 * Math.PI * (Math.floor(t / 2) % 2 ? f2 : f1) * t) * env
    v.setUint8(44 + i, Math.round(128 + s * 127))
  }
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }))
}

export default function Example() {
  const [srcs, setSrcs] = React.useState<[string?, string?]>([])
  React.useEffect(() => {
    const a = chimeWavUrl(42, 440, 554)
    const b = chimeWavUrl(26, 392, 494)
    setSrcs([a, b])
    return () => {
      URL.revokeObjectURL(a)
      URL.revokeObjectURL(b)
    }
  }, [])
  return (
    <div className="grid w-full min-w-0 max-w-xl grid-cols-1 gap-4">
      <AudioPlayer
        src={srcs[0]}
        title="Ep. 42 · Shipping dashboards people actually read"
        subtitle="The Fieldnote Podcast"
        duration={42}
        artwork={
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-brand-from to-brand-to text-white">
            <Mic className="size-6" />
          </div>
        }
      />
      <AudioPlayer
        src={srcs[1]}
        title="Voice note from Dana"
        subtitle="Today, 9:14 AM"
        duration={26}
        bars={40}
        artwork={
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-chart-2 to-chart-3 text-white">
            <Music className="size-6" />
          </div>
        }
      />
    </div>
  )
}
`;export{e as default};