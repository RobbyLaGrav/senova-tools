var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Subtitles as Captions, ChevronDown, Mic, MicOff, PhoneMissed as PhoneOff, Settings, Volume2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { ToggleButton } from "@/components/ui/toggle-button"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Voice assistant: animated orb and live transcript",
  description: "A realtime voice mode: a glowing orb with rings that react to simulated audio levels, listening, thinking and speaking states, live captions, mute, voice picker and end call.",
  category: "AI",
  tags: ["ai", "voice", "realtime", "speech", "orb", "transcript", "assistant"],
  agent: "Use for a voice conversation screen. Drive \`phase\` and \`level\` from your realtime audio session (mic analyser / TTS events) instead of the simulation; append TRANSCRIPT turns as they arrive.",
  height: 760,
} satisfies Meta

type Phase = "listening" | "thinking" | "speaking"
const SCRIPT: { role: "user" | "assistant"; text: string }[] = [
  { role: "user", text: "What's on my calendar this afternoon?" },
  { role: "assistant", text: "You have a design review at 2, and a call with Priya at 4:30. The rest of the afternoon is clear." },
  { role: "user", text: "Move the call with Priya to tomorrow morning." },
  { role: "assistant", text: "Done. I moved it to 9:30 tomorrow and sent Priya the update." },
]
const VOICES = [{ id: "ember", name: "Ember", d: "Warm and calm" }, { id: "cove", name: "Cove", d: "Bright and quick" }, { id: "sol", name: "Sol", d: "Deep and steady" }]

export default function AiVoiceAssistant() {
  const [phase, setPhase] = React.useState<Phase>("listening")
  const [turn, setTurn] = React.useState(1)
  const [level, setLevel] = React.useState(0.3)
  const [muted, setMuted] = React.useState(false)
  const [captions, setCaptions] = React.useState(true)
  const [voice, setVoice] = React.useState("ember")
  const [opts, setOpts] = React.useState<string[]>(["noise", "interrupt"])
  const [ended, setEnded] = React.useState(false)
  const [secs, setSecs] = React.useState(47)

  React.useEffect(() => {
    if (ended) return
    const order: Phase[] = ["listening", "thinking", "speaking"]
    const t = setTimeout(() => {
      const next = order[(order.indexOf(phase) + 1) % 3]!
      setPhase(next)
      if (next !== "thinking") setTurn((n) => Math.min(SCRIPT.length, n + 1))
    }, phase === "thinking" ? 1200 : 3200)
    return () => clearTimeout(t)
  }, [phase, ended])

  React.useEffect(() => {
    if (ended) return
    const a = setInterval(() => setLevel(phase === "thinking" ? 0.15 : muted && phase === "listening" ? 0.05 : 0.25 + Math.random() * 0.75), 140)
    const c = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => { clearInterval(a); clearInterval(c) }
  }, [phase, muted, ended])

  const visible = SCRIPT.slice(Math.max(0, turn - 2), turn)
  const label = ended ? "Call ended" : phase === "listening" ? (muted ? "You're muted" : "Listening") : phase === "thinking" ? "Thinking" : "Speaking"

  return (
    <div className="relative flex min-h-[760px] flex-col overflow-hidden bg-zinc-950 text-white">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklch,var(--color-brand-to)_22%,transparent),transparent_60%)]" />
      <header className="relative flex items-center justify-between px-5 py-4">
        <span className="flex items-center gap-2 text-sm font-medium"><span className="size-2 rounded-full bg-emerald-400" />Echo · voice</span>
        <span className="text-sm tabular-nums text-white/60">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span>
        <MenuTrigger>
          <Button variant="glass" size="sm" className="text-white"><Volume2 /> {VOICES.find((v) => v.id === voice)?.name} <ChevronDown className="!size-3.5" /></Button>
          <MenuPopover placement="bottom end">
            <Menu aria-label="Voice" selectionMode="single" selectedKeys={[voice]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setVoice(String(v)) }}>
              <MenuSection title="Voice">{VOICES.map((v) => <MenuItem key={v.id} id={v.id} textValue={v.name} description={v.d}>{v.name}</MenuItem>)}</MenuSection>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center px-4">
        <div className="relative flex size-72 items-center justify-center sm:size-80" aria-hidden>
          {[0, 1, 2].map((r) => (
            <span
              key={r}
              className="absolute rounded-full border border-white/10 transition-transform duration-150 ease-out"
              style={{ inset: \`\${r * 12}%\`, transform: \`scale(\${ended ? 0.9 : 1 + level * (0.12 - r * 0.03)})\`, opacity: 0.9 - r * 0.25 }}
            />
          ))}
          <span
            className={cn("absolute inset-[30%] rounded-full blur-2xl transition-all duration-300", phase === "thinking" ? "bg-sky-400/50" : "bg-brand-to/60")}
            style={{ transform: \`scale(\${1 + level * 0.5})\` }}
          />
          <span
            className={cn("relative size-[38%] rounded-full shadow-[inset_0_-12px_30px_rgba(0,0,0,0.35),0_0_60px_rgba(255,255,255,0.15)] transition-transform duration-150", ended && "grayscale", phase === "thinking" && "animate-spin-slow")}
            style={{
              transform: \`scale(\${ended ? 0.9 : 1 + level * 0.14})\`,
              background: phase === "thinking"
                ? "conic-gradient(from 0deg, #7dd3fc, #a78bfa, #f0abfc, #7dd3fc)"
                : "radial-gradient(circle at 30% 25%, #fff 0%, var(--color-brand-from) 30%, var(--color-brand-to) 70%, #312e81 100%)",
            }}
          />
        </div>
        <p className="mt-2 text-sm font-medium tracking-wide text-white/70" aria-live="polite">{label}{!ended && phase === "thinking" ? "…" : ""}</p>

        <div className={cn("mt-10 grid w-full max-w-lg gap-3 transition-opacity", captions ? "opacity-100" : "opacity-0")} aria-live="polite">
          {visible.map((m, i) => (
            <p key={\`\${turn}-\${i}\`} className={cn("animate-fade-in text-center text-lg leading-snug tracking-tight sm:text-xl", m.role === "user" ? "text-white/45" : "text-white", i === visible.length - 1 && phase === "speaking" && m.role === "assistant" && "animate-pulse-soft")}>
              {m.text}
            </p>
          ))}
        </div>
      </div>

      <div className="relative flex items-center justify-center gap-3 px-4 pb-8 pt-4">
        <ToggleButton aria-label="Captions" isSelected={captions} onChange={setCaptions} className="size-12 rounded-full border-0 bg-white/10 text-white data-[hovered]:bg-white/20 data-[selected]:bg-white data-[selected]:text-zinc-900 [&_svg]:size-5"><Captions /></ToggleButton>
        <ToggleButton aria-label={muted ? "Unmute" : "Mute"} isSelected={muted} onChange={setMuted} className="size-14 rounded-full border-0 bg-white/10 text-white data-[hovered]:bg-white/20 data-[selected]:bg-white data-[selected]:text-zinc-900 [&_svg]:size-6">{muted ? <MicOff /> : <Mic />}</ToggleButton>
        {ended ? (
          <Button size="xl" className="rounded-full bg-emerald-500 text-white data-[hovered]:bg-emerald-500/90" onPress={() => { setEnded(false); setTurn(1); setSecs(0); setPhase("listening") }}>Start again</Button>
        ) : (
          <Button size="icon-lg" aria-label="End call" variant="destructive" className="size-14 rounded-full [&_svg]:size-6" onPress={() => setEnded(true)}><PhoneOff /></Button>
        )}
        <MenuTrigger>
          <Button size="icon-lg" aria-label="Settings" variant="ghost" className="size-12 rounded-full bg-white/10 text-white data-[hovered]:bg-white/20 data-[hovered]:text-white [&_svg]:size-5"><Settings /></Button>
          <MenuPopover placement="top">
            <Menu aria-label="Call settings" selectionMode="multiple" selectedKeys={opts} onSelectionChange={(k) => { const next = k === "all" ? ["noise", "interrupt", "save"] : [...k].map(String); setOpts(next); toast("Call settings updated") }}>
              <MenuSection title="Call settings">
                <MenuItem id="noise" description="Filter out background sound">Noise suppression</MenuItem>
                <MenuItem id="interrupt" description="Talk over Echo to cut in">Voice interruptions</MenuItem>
                <MenuItem id="save" description="Keep a transcript in chat history">Save transcript</MenuItem>
              </MenuSection>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};