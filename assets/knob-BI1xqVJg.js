var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Knob } from "@/components/ui/knob"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Knob",
  description: "A rotary dial with drag-to-turn, Shift for fine control, double-click reset and full slider keyboard semantics.",
  category: "Inputs",
  tags: ["knob", "dial", "rotary", "audio", "gain", "volume", "control"],
  agent: "Use in audio, lighting or hardware-style UIs where many compact controls sit together. Props: value/onChange, minValue/maxValue/step, formatOptions, size (px), label, showValue, arcClassName. For standard forms prefer Slider.",
} satisfies Meta

export default function Example() {
  const [gain, setGain] = useState(-6)
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm font-semibold tracking-tight">Channel 1 · Vocals</p>
          <span className="rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">Live</span>
        </div>
        <div className="flex flex-wrap items-end justify-center gap-6">
          <Knob label="Gain" value={gain} onChange={setGain} minValue={-24} maxValue={12} step={0.5} defaultValue={0} formatOptions={{ signDisplay: "exceptZero", maximumFractionDigits: 1 }} size={96} />
          <Knob label="Low" defaultValue={40} arcClassName="stroke-chart-2" />
          <Knob label="Mid" defaultValue={55} arcClassName="stroke-chart-3" />
          <Knob label="High" defaultValue={70} arcClassName="stroke-chart-4" />
          <Knob label="Pan" defaultValue={50} formatOptions={{ maximumFractionDigits: 0 }} size={64} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-6 text-center text-xs text-muted-foreground">
        <span>Drag up/down · Shift for fine · Double-click to reset</span>
        <Knob aria-label="Disabled send" defaultValue={30} size={48} showValue={false} isDisabled />
      </div>
    </div>
  )
}
`;export{e as default};