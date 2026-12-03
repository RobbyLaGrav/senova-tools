var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { VideoPlayer } from "@/components/ui/video-player"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Video Player",
  description: "Custom video controls over a native <video>: play/pause, React Aria scrubber, time, volume, captions and fullscreen with keyboard shortcuts.",
  category: "Media",
  tags: ["video", "player", "media", "controls", "captions", "fullscreen"],
  agent: "Props: src, poster, title, captions ({start,end,text}[]), ratio. Shortcuts: Space/K play, arrows seek 5s, M mute, F fullscreen, C captions. Always set a poster; host files yourself.",
} satisfies Meta

/** A silent WAV generated in the browser so the demo has a real, seekable 0:48 timeline without any network request. */
function silentWavUrl(seconds: number) {
  const rate = 8000
  const n = rate * seconds
  const buf = new ArrayBuffer(44 + n)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVE"); str(12, "fmt ")
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true)
  v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, "data"); v.setUint32(40, n, true)
  new Uint8Array(buf, 44).fill(128)
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }))
}

const POSTER = \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(
  \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(18 85% 58%)"/><stop offset=".55" stop-color="hsl(338 70% 46%)"/><stop offset="1" stop-color="hsl(262 55% 22%)"/></linearGradient><radialGradient id="r" cx=".75" cy=".2" r=".6"><stop offset="0" stop-color="white" stop-opacity=".35"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs><rect width="1280" height="720" fill="url(#g)"/><rect width="1280" height="720" fill="url(#r)"/><g fill="white" fill-opacity=".1"><rect x="180" y="150" width="920" height="460" rx="28"/></g><g fill="white" fill-opacity=".22"><rect x="230" y="200" width="200" height="18" rx="9"/><rect x="230" y="250" width="380" height="120" rx="14"/><rect x="640" y="250" width="410" height="120" rx="14"/><rect x="230" y="400" width="820" height="160" rx="14"/></g></svg>\`,
)}\`

const CAPTIONS = [
  { start: 0, end: 4, text: "Welcome to Lumen. Let's build your first dashboard." },
  { start: 4, end: 9, text: "Connect a data source: Postgres, BigQuery or a CSV upload." },
  { start: 9, end: 15, text: "Drag metrics onto the canvas and Lumen picks the right chart." },
  { start: 15, end: 22, text: "Share it with your team, or schedule a weekly digest." },
  { start: 22, end: 48, text: "That's it. Your data, finally in one place." },
]

export default function Example() {
  const [src, setSrc] = React.useState<string | undefined>(undefined)
  React.useEffect(() => {
    const url = silentWavUrl(48)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [])
  return (
    <div className="w-full max-w-2xl">
      <VideoPlayer src={src} poster={POSTER} title="Lumen product tour · 0:48" captions={CAPTIONS} defaultCaptions />
      <p className="mt-3 text-xs text-muted-foreground">Space or K to play · ← → to seek · M mute · C captions · F full screen</p>
    </div>
  )
}
`;export{e as default};