var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, SendHorizontal } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { FloatingWindow } from "@/components/ui/floating-window"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Floating Window",
  description: "A draggable card with window chrome and a handwritten title that floats idly and shifts with the cursor for depth.",
  category: "Signature",
  tags: ["draggable", "window", "card", "parallax", "hero collage", "float", "widget"],
  agent: "Use a few of these in a relative stage to make a hero collage of working widgets. Props: title (handwritten, also the handle's accessible name), rotate, parallax (px), float, draggable, constrain (stay in the stage). The title bar is focusable: arrow keys move 10px, Shift 40px. For a static framed screenshot use BrowserFrame.",
} satisfies Meta

const TASKS = ["Theme installed", "Sidebar added", "Data grid wired", "Ship it"]
const REPLIES = ["Added a bookings table with filters.", "Dark mode is on for every theme.", "Wired the invoice form to the API."]
const ASKS = ["Now a table of bookings?", "Can it do dark mode?", "Hook up the invoice form?"]
const BARS = [38, 52, 44, 61, 58, 72, 66, 84]

function Checklist() {
  const [done, setDone] = React.useState([true, true, false, false])
  const n = done.filter(Boolean).length
  return (
    <div className="w-52 space-y-2.5 text-sm">
      <div className="flex justify-between text-xs text-muted-foreground">Ready to ship <span className="tabular-nums">{n}/{TASKS.length}</span></div>
      <div className="h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: \`\${(n / TASKS.length) * 100}%\` }} /></div>
      {TASKS.map((t, i) => (
        <Button key={t} variant="ghost" size="sm" aria-pressed={done[i]} onPress={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))} className="h-7 w-full justify-start gap-2 px-1 font-normal">
          <span className={cn("grid size-4 place-items-center rounded-full border transition-colors", done[i] && "border-primary bg-primary text-primary-foreground")}>{done[i] ? <Check className="!size-3" /> : null}</span>
          <span className={cn(done[i] && "text-muted-foreground line-through")}>{t}</span>
        </Button>
      ))}
    </div>
  )
}

function Chat() {
  const [msgs, setMsgs] = React.useState([{ me: true, text: "Add a booking page?" }, { me: false, text: "Done: booking page with a calendar." }])
  const [turn, setTurn] = React.useState(0)
  const send = () => {
    const i = turn % ASKS.length
    setTurn((t) => t + 1)
    setMsgs((m) => [...m, { me: true, text: ASKS[i]! }].slice(-3))
    setTimeout(() => setMsgs((m) => [...m, { me: false, text: REPLIES[i]! }].slice(-3)), 700)
  }
  return (
    <div className="w-60 text-xs">
      <div className="flex h-28 flex-col justify-end gap-1.5 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_35%)]">
        {msgs.map((m, i) => (
          <div key={i + m.text} className={cn("w-fit max-w-[85%] animate-rise rounded-2xl px-3 py-1.5", m.me ? "ml-auto rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted")}>{m.text}</div>
        ))}
      </div>
      <Button variant="outline" size="xs" onPress={send} className="mt-3 w-full justify-between rounded-full text-muted-foreground">Ask for something else <SendHorizontal /></Button>
    </div>
  )
}

function Revenue() {
  return (
    <div className="w-44">
      <div className="text-xs text-muted-foreground">Revenue, Nov</div>
      <div className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums">$84,120</div>
      <div className="text-xs font-medium text-success">+18.2% vs Oct</div>
      <div className="mt-3 flex h-12 items-end gap-1">
        {BARS.map((h, i) => <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-brand-from to-brand-to" style={{ height: \`\${h}%\`, opacity: 0.45 + i * 0.07 }} />)}
      </div>
    </div>
  )
}

export default function Example() {
  return (
    // Scattered side by side from @2xl; in a narrower preview the windows stack down a taller desk instead of piling up.
    <div className="relative h-[50rem] w-full min-w-0 max-w-[860px] overflow-hidden @2xl:h-[420px] rounded-2xl border bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] bg-[length:20px_20px]">
      <p className="absolute inset-x-0 bottom-5 px-4 text-center font-hand text-xl text-muted-foreground">drag them around, or focus a title bar and use the arrow keys</p>
      <FloatingWindow title="ship-checklist" rotate={-3} className="absolute left-[4%] top-6 @2xl:left-[6%] @2xl:top-10"><Checklist /></FloatingWindow>
      <FloatingWindow title="agent session" rotate={2} parallax={22} className="absolute right-[4%] top-[18.5rem] @2xl:right-auto @2xl:left-[37%] @2xl:top-24"><Chat /></FloatingWindow>
      <FloatingWindow title="revenue" rotate={4} parallax={10} className="absolute left-[6%] top-[33.5rem] @2xl:left-auto @2xl:right-[5%] @2xl:top-8"><Revenue /></FloatingWindow>
    </div>
  )
}
`;export{e as default};