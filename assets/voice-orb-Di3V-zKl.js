var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Mic, MicOff } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { VoiceOrb, type VoiceOrbState } from "@/components/ui/voice-orb"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Voice Orb",
  description: "An animated voice-assistant orb that breathes when idle, swells with the mic while listening, swirls while thinking and pulses with the voice while speaking.",
  category: "AI",
  tags: ["voice", "speech", "assistant", "audio", "visualizer", "talk"],
  agent: "Use as the centrepiece of a voice mode. Drive \`state\` (idle|listening|thinking|speaking) from your session and feed \`level\` (0-1) from an AnalyserNode RMS at animation rate; smoothing is built in. \`onPress\` makes it a button (tap to talk or interrupt). Pure CSS, no canvas or audio access of its own.",
} satisfies Meta

const NEXT: Record<VoiceOrbState, VoiceOrbState> = { idle: "listening", listening: "thinking", thinking: "speaking", speaking: "idle" }
const LINES: Record<VoiceOrbState, string> = {
  idle: "Tap the orb and ask anything.",
  listening: "“What's on my calendar after lunch tomorrow?”",
  thinking: "Checking your calendar…",
  speaking: "“You're free after 2. At 3:30 you have the design review with Lumen.”",
}

/** Fake audio level: syllable-like bursts for speech, softer noise while listening. */
function useSimulatedLevel(state: VoiceOrbState) {
  const [level, setLevel] = React.useState(0)
  React.useEffect(() => {
    if (state !== "listening" && state !== "speaking") { setLevel(0); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = (now - t0) / 1000
      const syllable = Math.max(0, Math.sin(t * (state === "speaking" ? 11 : 7.5)))
      const phrase = 0.55 + 0.45 * Math.sin(t * 1.3)
      const noise = Math.random() * 0.25
      setLevel(Math.min(1, (state === "speaking" ? 0.9 : 0.65) * syllable * phrase + noise * 0.5))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [state])
  return level
}

export default function Example() {
  const [state, setState] = React.useState<VoiceOrbState>("listening")
  const [muted, setMuted] = React.useState(false)
  const level = useSimulatedLevel(muted && state === "listening" ? "idle" : state)

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-6 py-2 @2xl:flex-row @2xl:items-center @2xl:justify-center @2xl:gap-12">
      <div className="flex flex-col items-center gap-5">
        <VoiceOrb state={state} level={level} size={176} onPress={() => setState((s) => NEXT[s])} showCaption />
        <p className="h-10 max-w-xs text-center text-sm text-muted-foreground">{LINES[state]}</p>
        <div className="flex items-center gap-2">
          <Button size="sm" variant={muted ? "secondary" : "outline"} onPress={() => setMuted((m) => !m)} aria-pressed={muted}>
            {muted ? <MicOff /> : <Mic />} {muted ? "Unmute" : "Mute"}
          </Button>
          <SegmentedControl size="sm" aria-label="Orb state" value={state} onChange={(v) => setState(v as VoiceOrbState)}>
            <SegmentedControlItem value="idle">Idle</SegmentedControlItem>
            <SegmentedControlItem value="listening">Listen</SegmentedControlItem>
            <SegmentedControlItem value="thinking">Think</SegmentedControlItem>
            <SegmentedControlItem value="speaking">Speak</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-8 gap-y-5">
        {(["idle", "listening", "thinking", "speaking"] as const).map((s) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <VoiceOrb state={s} level={s === state ? level : s === "speaking" || s === "listening" ? 0.35 : 0} size={64} />
            <span className="text-xs capitalize text-muted-foreground">{s}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};