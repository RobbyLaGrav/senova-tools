var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Pause, Play, RotateCcw, Sparkles } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { StreamingText } from "@/components/ui/streaming-text"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Streaming Text",
  description: "Reveals a reply token by token at a natural, uneven cadence, with fresh tokens fading up from a soft blur and a breathing caret.",
  category: "AI",
  tags: ["llm", "typing", "tokens", "stream", "caret", "generation"],
  agent: "Use for any model output that should appear as it is generated. Pass the full \`text\` (or the text so far for a live stream; it keeps going as it grows). \`streaming={false}\` shows it instantly, \`playing\` pauses, \`speed\` is tokens per second. For markdown replies use AIMessage, which uses the same hook (useStreamingText).",
} satisfies Meta

const ANSWER =
  "Your churn spike lines up with the March 4 pricing change. Of the 212 accounts that cancelled, 71% were on the legacy Starter plan, and most left within 9 days of their first invoice at the new rate. Win-back offers to that cohort would cost roughly $4,800 a month and recover an estimated $19,000 in ARR."

const LIVE = [
  "Drafting a reply to Priya… ",
  "Thanks for flagging the export bug. ",
  "We traced it to the CSV encoder dropping rows with emoji in the notes field, ",
  "and a fix is rolling out tonight. ",
  "I've credited your workspace for this month.",
]

export default function Example() {
  const [run, setRun] = React.useState(0)
  const [playing, setPlaying] = React.useState(true)
  const [speed, setSpeed] = React.useState("38")
  const [done, setDone] = React.useState(false)
  const [live, setLive] = React.useState("")

  React.useEffect(() => {
    setLive("")
    let i = 0
    const id = setInterval(() => {
      i++
      if (i > LIVE.length) { clearInterval(id); return }
      setLive(LIVE.slice(0, i).join(""))
    }, 900)
    return () => clearInterval(id)
  }, [run])

  return (
    <div className="grid w-full max-w-3xl gap-4 @2xl:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col rounded-2xl border bg-card p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="flex size-5 items-center justify-center rounded-md bg-gradient-to-br from-brand-from to-brand-to text-white"><Sparkles className="size-3" /></span>
          Revenue analyst
          <span className="ml-auto tabular-nums">{done ? "Done" : playing ? "Streaming" : "Paused"}</span>
        </div>
        <p className="min-h-32 text-[15px] leading-relaxed text-foreground">
          <StreamingText key={run} text={ANSWER} playing={playing} speed={Number(speed)} onComplete={() => setDone(true)} />
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
          <Button size="sm" variant="outline" onPress={() => setPlaying((p) => !p)} isDisabled={done}>
            {playing ? <Pause /> : <Play />} {playing ? "Pause" : "Resume"}
          </Button>
          <Button size="sm" variant="ghost" onPress={() => { setDone(false); setPlaying(true); setRun((r) => r + 1) }}>
            <RotateCcw /> Replay
          </Button>
          <SegmentedControl size="sm" aria-label="Speed" value={speed} onChange={setSpeed} className="ml-auto">
            <SegmentedControlItem value="14">Slow</SegmentedControlItem>
            <SegmentedControlItem value="38">Natural</SegmentedControlItem>
            <SegmentedControlItem value="90">Fast</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-dashed bg-muted/30 p-5">
        <p className="text-xs font-medium text-muted-foreground">Live stream: text arrives in network chunks, the reveal stays smooth</p>
        <p className="text-sm leading-relaxed">
          <StreamingText text={live} holdCaret={live.length < LIVE.join("").length} />
        </p>
        <p className="mt-auto font-mono text-[11px] text-muted-foreground">{live.length} chars received</p>
      </div>
    </div>
  )
}
`;export{e as default};