var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { RotateCcw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Scribble } from "@/components/ui/scribble"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Scribble",
  description: "Hand-drawn underline, circle, highlight, strike or box marks around inline text, drawn with rough organic strokes.",
  category: "Signature",
  tags: ["hand-drawn", "underline", "highlight", "circle", "marker", "sketch", "emphasis", "rough"],
  agent: "Wrap a word or short phrase inside a heading or paragraph. Props: type (underline | circle | highlight | strike | box), color, strokeWidth, roughness, seed (fix the drawing), animate ('view' | 'mount' | false), delay. Use one or two per section for emphasis; for plain marker highlights in body text use Highlight.",
} satisfies Meta

export default function Example() {
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-[760px] flex-col items-center gap-8 text-center">
      <div key={run} className="flex flex-col items-center gap-6">
        <h2 className="font-display text-5xl leading-[1.1] tracking-tight">
          Design tools are <Scribble type="strike" color="var(--muted-foreground)" delay={0.2}>slow</Scribble>{" "}
          <Scribble type="circle" delay={0.6} strokeWidth={2}>fast</Scribble> now.
        </h2>
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
          Orbit turns a <Scribble type="highlight" delay={1}>rough sketch</Scribble> into a working screen, keeps your{" "}
          <Scribble type="underline" delay={1.4} color="var(--chart-2)">design tokens</Scribble> in sync and ships the code to your{" "}
          <Scribble type="box" delay={1.8} color="var(--chart-3)">repo</Scribble>.
        </p>
      </div>
      <Button variant="outline" size="sm" onPress={() => setRun((n) => n + 1)}><RotateCcw /> Draw again</Button>
    </div>
  )
}
`;export{e as default};