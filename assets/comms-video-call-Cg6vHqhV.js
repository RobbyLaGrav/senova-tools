var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Hand, LayoutGrid, MessageSquare, Mic, MicOff, ScreenShare as MonitorUp, MoreVertical, PhoneMissed as PhoneOff, SendHorizontal, Smile, Users, Video, VideoOff, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { ToggleButton } from "@/components/ui/toggle-button"
import { Input } from "@/components/ui/text-field"
import { initials } from "@/components/ui/avatar"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Video call: participant grid with chat",
  description: "A video meeting room: responsive participant tiles with gradient avatars, active-speaker ring, muted and hand-raised states, a control bar, reactions and a side chat panel.",
  category: "Communication",
  tags: ["video call", "meeting", "zoom", "conference", "webrtc", "participants", "controls"],
  agent: "Use as the in-call screen of a meetings product. Replace PEOPLE with live participants and render <video> streams in each tile instead of the gradient avatars.",
  height: 780,
} satisfies Meta

const PEOPLE = [
  { name: "You", hue: "from-indigo-500 to-violet-600", muted: false },
  { name: "Maya Chen", hue: "from-rose-400 to-orange-500", muted: false },
  { name: "Jonas Weber", hue: "from-emerald-400 to-teal-600", muted: true },
  { name: "Aisha Bello", hue: "from-sky-400 to-blue-600", muted: false, hand: true },
  { name: "Diego Alvarez", hue: "from-amber-400 to-rose-500", muted: true },
  { name: "Hana Sato", hue: "from-fuchsia-500 to-purple-700", muted: false },
]
const CHAT = [
  { from: "Maya Chen", text: "Slides are in the doc, page 4 has the funnel", time: "10:04" },
  { from: "Jonas Weber", text: "Audio's choppy on my end, switching to phone", time: "10:06" },
  { from: "Aisha Bello", text: "Quick q on the churn number when you're ready 🙋🏾‍♀️", time: "10:07" },
]

export default function CommsVideoCall() {
  const [mic, setMic] = React.useState(true)
  const [cam, setCam] = React.useState(true)
  const [chat, setChat] = React.useState(true)
  const [hand, setHand] = React.useState(false)
  const [sharing, setSharing] = React.useState(false)
  const [speaker, setSpeaker] = React.useState(1)
  const [msgs, setMsgs] = React.useState(CHAT)
  const [draft, setDraft] = React.useState("")
  const [left, setLeft] = React.useState(false)
  const [burst, setBurst] = React.useState<{ id: number; e: string } | null>(null)
  const [secs, setSecs] = React.useState(1462)
  const [layout, setLayout] = React.useState<"tiled" | "spotlight">("tiled")

  React.useEffect(() => {
    const t = setInterval(() => setSpeaker((s) => [1, 3, 5, 1][([1, 3, 5].indexOf(s) + 1) % 3]!), 2600)
    const c = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => { clearInterval(t); clearInterval(c) }
  }, [])

  const people = PEOPLE.map((p, i) => (i === 0 ? { ...p, muted: !mic, hand } : p))
  const fmt = \`\${Math.floor(secs / 60)}:\${String(secs % 60).padStart(2, "0")}\`

  if (left) {
    return (
      <div className="flex min-h-[780px] flex-col items-center justify-center gap-4 bg-zinc-950 text-white">
        <p className="text-2xl font-semibold tracking-tight">You left the meeting</p>
        <p className="text-sm text-white/60">Q4 growth review · {fmt}</p>
        <div className="flex gap-2"><Button variant="secondary" onPress={() => setLeft(false)}>Rejoin</Button><Button variant="ghost" className="text-white data-[hovered]:bg-white/10 data-[hovered]:text-white" onPress={() => toast("Back to home", { description: "Your recording will be ready in a few minutes." })}>Back to home</Button></div>
        <Toaster />
      </div>
    )
  }

  const tool = "size-11 rounded-full border-0 bg-white/10 text-white data-[hovered]:bg-white/20 data-[hovered]:text-white [&_svg]:size-5"

  return (
    <div className="relative flex h-[780px] flex-col bg-zinc-950 text-white">
      <header className="flex items-center gap-3 px-4 py-3">
        <span className="flex items-center gap-1.5 rounded-md bg-red-500/15 px-2 py-1 text-xs font-medium text-red-400"><span className="size-1.5 animate-pulse rounded-full bg-red-500" />REC</span>
        <h1 className="truncate text-sm font-medium">Q4 growth review</h1>
        <span className="text-sm tabular-nums text-white/50">{fmt}</span>
        <div className="ml-auto flex items-center gap-1">
          <MenuTrigger>
            <Button size="sm" variant="ghost" className="text-white/80 data-[hovered]:bg-white/10 data-[hovered]:text-white"><LayoutGrid /> <span className="hidden sm:inline">Layout</span></Button>
            <MenuPopover placement="bottom end">
              <Menu aria-label="Layout" selectionMode="single" selectedKeys={[layout]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setLayout(String(v) as "tiled" | "spotlight") }}>
                <MenuItem id="tiled" description="Everyone the same size">Tiled</MenuItem>
                <MenuItem id="spotlight" description="Only the active speaker">Spotlight</MenuItem>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
          <MenuTrigger>
            <Button size="sm" variant="ghost" aria-label={\`\${people.length} participants\`} className="text-white/80 data-[hovered]:bg-white/10 data-[hovered]:text-white"><Users /> {people.length}</Button>
            <MenuPopover placement="bottom end" className="w-60">
              <Menu aria-label="Participants" onAction={(k) => toast(\`Asked \${String(k)} to unmute\`)}>
                <MenuSection title={\`In this call (\${people.length})\`}>
                  {people.map((p) => <MenuItem key={p.name} id={p.name} icon={p.muted ? <MicOff className="size-4 text-destructive" /> : <Mic className="size-4" />} description={p.muted ? "Muted · ask to unmute" : "Speaking allowed"}>{p.name}</MenuItem>)}
                </MenuSection>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-3 pb-3 md:flex-row">
        <div className={cn("relative grid min-h-0 min-w-0 flex-1 auto-rows-fr grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3", layout === "spotlight" && "!grid-cols-1")}>
          {people.map((p, i) => layout === "spotlight" && speaker !== i ? null : (
            <div key={p.name} className={cn("relative flex min-h-0 items-center justify-center overflow-hidden rounded-2xl bg-zinc-900 ring-2 transition-[box-shadow] duration-300", speaker === i && !p.muted ? "ring-emerald-400" : "ring-transparent")}>
              {i === 0 && !cam ? (
                <span className="flex size-16 items-center justify-center rounded-full bg-zinc-700 text-xl font-semibold sm:size-20">{initials("Sam Rivera")}</span>
              ) : (
                <>
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-90", p.hue)} />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.25),transparent_60%)]" />
                  <span className={cn("relative flex size-14 items-center justify-center rounded-full bg-black/20 text-lg font-semibold backdrop-blur-sm sm:size-20 sm:text-2xl", speaker === i && !p.muted && "animate-pulse-soft")}>{p.name === "You" ? "SR" : initials(p.name)}</span>
                </>
              )}
              {p.hand ? <span className="absolute left-2 top-2 flex size-8 animate-wiggle items-center justify-center rounded-full bg-amber-400 text-zinc-900"><Hand className="size-4" /></span> : null}
              <span className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-md bg-black/45 px-2 py-1 text-xs font-medium backdrop-blur">
                {p.muted ? <MicOff className="size-3 text-red-400" /> : <span className="flex h-3 items-end gap-px">{[0, 1, 2].map((b) => <span key={b} className={cn("w-0.5 rounded-full bg-emerald-400", speaker === i ? "animate-pulse" : "")} style={{ height: speaker === i ? \`\${5 + b * 3}px\` : "3px", animationDelay: \`\${b * 120}ms\` }} />)}</span>}
                <span className="truncate">{p.name}</span>
              </span>
            </div>
          ))}
          {burst ? <span key={burst.id} className="pointer-events-none absolute bottom-6 left-1/2 animate-[floatUp_1.8s_ease-out_forwards] text-5xl">{burst.e}</span> : null}
          <style>{"@keyframes floatUp{from{transform:translate(-50%,0);opacity:1}to{transform:translate(-50%,-260px);opacity:0}}"}</style>
        </div>

        {chat ? (
          <aside aria-label="Meeting chat" className="flex h-64 shrink-0 flex-col overflow-hidden rounded-2xl bg-zinc-900 md:h-auto md:w-80">
            <header className="flex items-center justify-between border-b border-white/10 px-4 py-3"><h2 className="text-sm font-semibold">In-call messages</h2><Button size="icon-xs" variant="ghost" aria-label="Close chat" className="text-white/70 data-[hovered]:bg-white/10 data-[hovered]:text-white" onPress={() => setChat(false)}><X /></Button></header>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {msgs.map((m, i) => <div key={i}><p className="text-xs"><span className="font-semibold">{m.from}</span> <span className="text-white/40">{m.time}</span></p><p className="mt-0.5 text-sm text-white/85">{m.text}</p></div>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { setMsgs([...msgs, { from: "You", text: draft.trim(), time: "now" }]); setDraft("") } }} className="flex items-center gap-1 border-t border-white/10 p-2">
              <Input aria-label="Send a message" placeholder="Send a message to everyone" value={draft} onChange={(e) => setDraft(e.target.value)} className="h-9 border-white/10 bg-white/5 text-white placeholder:text-white/40" />
              <Button type="submit" size="icon-sm" aria-label="Send" isDisabled={!draft.trim()}><SendHorizontal /></Button>
            </form>
          </aside>
        ) : null}
      </div>

      <div className="flex items-center justify-center gap-2 px-3 pb-5 pt-1 sm:gap-3">
        <ToggleButton aria-label={mic ? "Mute" : "Unmute"} isSelected={!mic} onChange={() => setMic(!mic)} className={cn(tool, "data-[selected]:bg-red-500 data-[selected]:text-white")}>{mic ? <Mic /> : <MicOff />}</ToggleButton>
        <ToggleButton aria-label={cam ? "Turn off camera" : "Turn on camera"} isSelected={!cam} onChange={() => setCam(!cam)} className={cn(tool, "data-[selected]:bg-red-500 data-[selected]:text-white")}>{cam ? <Video /> : <VideoOff />}</ToggleButton>
        <ToggleButton aria-label="Share screen" isSelected={sharing} onChange={setSharing} className={cn(tool, "hidden sm:inline-flex data-[selected]:bg-sky-500 data-[selected]:text-white")}><MonitorUp /></ToggleButton>
        <ToggleButton aria-label="Raise hand" isSelected={hand} onChange={setHand} className={cn(tool, "data-[selected]:bg-amber-400 data-[selected]:text-zinc-900")}><Hand /></ToggleButton>
        <Button aria-label="Send reaction" className={tool} variant="ghost" size="icon" onPress={() => setBurst({ id: Date.now(), e: ["🎉", "👏", "❤️", "😂"][Math.floor(Math.random() * 4)]! })}><Smile /></Button>
        <ToggleButton aria-label="Chat" isSelected={chat} onChange={setChat} className={cn(tool, "data-[selected]:bg-white data-[selected]:text-zinc-900")}><MessageSquare /></ToggleButton>
        <MenuTrigger>
          <Button aria-label="More options" className={cn(tool, "hidden sm:inline-flex")} variant="ghost" size="icon"><MoreVertical /></Button>
          <MenuPopover placement="top">
            <Menu aria-label="More options" onAction={(k) => toast(k === "captions" ? "Live captions on" : k === "blur" ? "Background blurred" : "Meeting link copied")}>
              <MenuItem id="captions">Turn on captions</MenuItem>
              <MenuItem id="blur">Blur background</MenuItem>
              <MenuItem id="link">Copy meeting link</MenuItem>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        <Button aria-label="Leave call" variant="destructive" className="h-11 rounded-full px-5 [&_svg]:size-5" onPress={() => setLeft(true)}><PhoneOff /><span className="hidden sm:inline">Leave</span></Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};