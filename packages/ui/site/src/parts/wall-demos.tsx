// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
/* One small, focused demo per tile on the home page wall: a single instance of the shipped component, doing the
   one thing it is for. The full examples (with every variant) live on each component's own page. */
import * as React from "react"
import { Mail, Search, Trash2, ArrowRight, LayoutList, Kanban as KanbanIcon, CalendarDays } from "@/components/ui/icons"
import { LikeButton } from "@/components/ui/like-button"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { OtpField } from "@/components/ui/otp-field"
import { HoldButton } from "@/components/ui/hold-button"
import { Rating } from "@/components/ui/rating"
import { Knob } from "@/components/ui/knob"
import { NumberTicker } from "@/components/ui/number-ticker"
import { TextRotate } from "@/components/ui/text-rotate"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { VoiceOrb, type VoiceOrbState } from "@/components/ui/voice-orb"
import { Gauge } from "@/components/ui/gauge"
import { TagField } from "@/components/ui/tag-field"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { Sparkline } from "@/components/ui/sparkline"
import { ColorSwatchPicker, ColorSwatchPickerItem } from "@/components/ui/color-swatch-picker"
import { RangeSlider } from "@/components/ui/range-slider"
import { ReactionsBar } from "@/components/ui/reactions-bar"
import { ActivityRings } from "@/components/ui/activity-rings"
import { BarList } from "@/components/ui/bar-list"
import { ToolCallCard } from "@/components/ui/tool-call-card"
import { ApprovalCard } from "@/components/ui/approval-card"
import { Typewriter } from "@/components/ui/typewriter"
import { PromptInput } from "@/components/ui/prompt-input"

function VoiceDemo() {
  const order: VoiceOrbState[] = ["idle", "listening", "thinking", "speaking"]
  const [i, setI] = React.useState(1)
  return <VoiceOrb state={order[i]!} level={i === 1 || i === 3 ? 0.4 : 0} size={132} onPress={() => setI((x) => (x + 1) % order.length)} showCaption />
}

function TickerDemo() {
  const [v, setV] = React.useState(128400)
  return (
    <button type="button" onClick={() => setV((x) => x + Math.round(Math.random() * 9000 + 1000))} className="flex flex-col items-center gap-1 rounded-2xl px-6 py-3 transition hover:bg-muted">
      <span className="text-5xl font-semibold tabular-nums tracking-tight"><NumberTicker value={v} /></span>
      <span className="text-xs text-muted-foreground">Click to add sign-ups</span>
    </button>
  )
}

export const DEMOS: Record<string, React.ComponentType> = {
  "like-button": () => (
    <div className="flex items-center gap-2">
      <LikeButton count={1284} defaultSelected size="lg" />
      <LikeButton variant="outline" count={41} size="lg" />
    </div>
  ),
  "segmented-control": () => (
    <SegmentedControl aria-label="Layout" defaultValue="board">
      <SegmentedControlItem value="list" icon={<LayoutList />}>List</SegmentedControlItem>
      <SegmentedControlItem value="board" icon={<KanbanIcon />}>Board</SegmentedControlItem>
      <SegmentedControlItem value="cal" icon={<CalendarDays />}>Calendar</SegmentedControlItem>
    </SegmentedControl>
  ),
  "hold-button": () => <HoldButton confirmedLabel="Deleted"><Trash2 /> Hold to delete</HoldButton>,
  switch: () => (
    <div className="grid w-64 gap-4">
      <Switch labelPosition="start" defaultSelected description="When someone mentions you.">Mentions</Switch>
      <Switch labelPosition="start" description="Every Monday at 9 AM.">Weekly digest</Switch>
    </div>
  ),
  rating: () => <Rating label="How was your stay?" defaultValue={4} showValue size="lg" />,
  "magnetic-button": () => <MagneticButton variant="gradient" size="xl" className="rounded-full" strength={0.45}>Start free trial <ArrowRight /></MagneticButton>,
  slider: () => <div className="w-64"><Slider label="Monthly budget" defaultValue={1200} minValue={0} maxValue={5000} step={100} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} showTooltip /></div>,
  knob: () => <Knob label="Gain" defaultValue={0} minValue={-24} maxValue={12} step={0.5} formatOptions={{ signDisplay: "exceptZero", maximumFractionDigits: 1 }} size={104} />,
  "range-slider": () => <div className="w-64"><RangeSlider label="Price per night" minValue={0} maxValue={600} step={10} defaultValue={[120, 420]} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} thumbLabels={["Minimum price", "Maximum price"]} /></div>,
  "otp-field": () => <OtpField label="Code from your phone" length={6} groupSize={3} defaultValue="491" />,
  "tag-field": () => <div className="w-72"><TagField label="Invite teammates" placeholder="Add an email…" defaultValue={["maya@lumen.app", "dev@orbit.io"]} /></div>,
  typewriter: () => <div className="text-2xl font-semibold tracking-tight">Built for <Typewriter className="text-primary" phrases={["product teams.", "solo founders.", "people who ship."]} /></div>,
  "color-swatch-picker": () => (
    <ColorSwatchPicker aria-label="Finish" defaultValue="#c8102e" size="lg" className="gap-3">
      {["#c8102e", "#1f2937", "#e5e7eb", "#0f766e", "#b45309", "#6d28d9"].map((c) => <ColorSwatchPickerItem key={c} color={c} />)}
    </ColorSwatchPicker>
  ),
  "number-ticker": TickerDemo,
  "text-rotate": () => <div className="text-center text-3xl font-semibold leading-tight tracking-tight">Build <TextRotate words={["dashboards", "storefronts", "admin tools", "AI apps"]} wordClassName="text-primary" /><br />in an afternoon.</div>,
  "shimmer-text": () => <ShimmerText className="text-2xl font-semibold tracking-tight">Generating your site…</ShimmerText>,
  "reactions-bar": () => <ReactionsBar currentUser="You" defaultReactions={[{ emoji: "🚀", users: ["Priya", "Rosa"] }, { emoji: "👀", users: ["Jordan"] }, { emoji: "🎉", users: ["You", "Sam", "Lee"] }]} />,
  gauge: () => <Gauge value={64} label="CPU load" valueFormat="percent" size={200} />,
  "progress-circle": () => (
    <ProgressCircle aria-label="Quota" value={72} size="xl" label="Quota">
      <span className="text-2xl font-semibold tabular-nums tracking-tight">72%</span>
      <span className="text-[11px] text-muted-foreground">$1.44M of $2M</span>
    </ProgressCircle>
  ),
  "activity-rings": () => (
    <ActivityRings size={150} legend="right" rings={[
      { key: "move", label: "Move", value: 420, goal: 500, unit: "kcal", color: "var(--color-chart-1)" },
      { key: "exercise", label: "Exercise", value: 26, goal: 30, unit: "min", color: "var(--color-chart-2)" },
      { key: "stand", label: "Stand", value: 9, goal: 12, unit: "h", color: "var(--color-chart-3)" },
    ]} />
  ),
  sparkline: () => (
    <div className="flex w-64 items-center justify-between rounded-2xl border bg-card p-4 shadow-xs">
      <div><div className="text-xs text-muted-foreground">Revenue</div><div className="text-2xl font-semibold tabular-nums">$48.2k</div></div>
      <Sparkline data={[12, 18, 14, 22, 19, 27, 24, 31, 29, 38, 35, 44]} width={110} height={44} label="Revenue, 12 weeks" />
    </div>
  ),
  "bar-list": () => <div className="w-72"><BarList aria-label="Top pages" nameLabel="Page" valueLabel="Visitors" data={[{ name: "/pricing", value: 4820 }, { name: "/docs", value: 3910 }, { name: "/blog/launch", value: 2240 }, { name: "/changelog", value: 1310 }]} /></div>,
  "voice-orb": VoiceDemo,
  "tool-call-card": () => <div className="w-80"><ToolCallCard name="crm.search" title="Search deals" icon={<Search />} status="done" summary="12 open deals over $10k" args={{ stage: "open", minValue: 10000 }} result={{ count: 12 }} durationMs={420} /></div>,
  "approval-card": () => (
    <div className="w-80">
      <ApprovalCard icon={<Mail />} title="Send an email to dana@northwind.io" place="Mail · work account" risk="medium"
        reason="Follows up on the overdue invoice from your address."
        params={[{ label: "Subject", value: "Invoice INV-2041 is overdue" }]} />
    </div>
  ),
  "prompt-input": () => <div className="w-80"><PromptInput placeholder="Ask about your invoices…" /></div>,
}
