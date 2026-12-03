var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Clock, Coins, Code2, Gauge, Play, RotateCcw, Settings2, Square, Trophy } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { TextField } from "@/components/ui/text-field"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Model playground: parameters and side-by-side compare",
  description: "Developer playground: system prompt, temperature, max tokens and top-p sliders, then run one prompt against two models and compare streamed outputs with latency, tokens and cost.",
  category: "AI",
  tags: ["ai", "playground", "llm", "parameters", "temperature", "compare", "eval", "developer"],
  agent: "Use in an AI platform console. Replace run() with two parallel streaming API calls using the chosen params; MODELS carries per-token pricing for the cost readout.",
  height: 820,
} satisfies Meta

const MODELS = [
  { id: "forge-large", name: "forge-large-2026-10", price: 15, speed: 38 },
  { id: "forge-medium", name: "forge-medium-2026-09", price: 3, speed: 22 },
  { id: "forge-small", name: "forge-small-2026-08", price: 0.4, speed: 12 },
]
const OUTPUTS: Record<string, string> = {
  "forge-large": "Here's a refund policy that's fair and easy to follow:\\n\\n1. Full refund within 30 days, no questions asked.\\n2. After 30 days, prorated credit for unused months on annual plans.\\n3. Refunds go back to the original payment method within 5–7 business days.\\n\\nTo request one, reply to your receipt email or visit Settings → Billing → Request refund.",
  "forge-medium": "Our refund policy:\\n\\n• You can get a full refund within 30 days of purchase.\\n• Annual plans cancelled later get credit for the remaining months.\\n• Refunds are processed in about a week.\\n\\nContact support or use the billing page to start a refund.",
  "forge-small": "Refunds are available within 30 days. After that we can give credit on annual plans. Contact support to request a refund and it will be processed in 5-7 days.",
}

interface Run { text: string; done: boolean; ms: number; tokens: number }

export default function AiModelPlayground() {
  const [system, setSystem] = React.useState("You are a concise support assistant for Forge Cloud. Answer in plain language and use numbered lists for policies.")
  const [prompt, setPrompt] = React.useState("Write our refund policy for customers in under 80 words.")
  const [temp, setTemp] = React.useState(0.7)
  const [maxTokens, setMaxTokens] = React.useState(512)
  const [topP, setTopP] = React.useState(1)
  const [json, setJson] = React.useState(false)
  const [left, setLeft] = React.useState("forge-large")
  const [right, setRight] = React.useState("forge-medium")
  const [runs, setRuns] = React.useState<Record<string, Run>>({
    a: { text: OUTPUTS["forge-large"]!, done: true, ms: 2140, tokens: 86 },
    b: { text: OUTPUTS["forge-medium"]!, done: true, ms: 1180, tokens: 64 },
  })
  const timers = React.useRef<ReturnType<typeof setInterval>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearInterval), [])
  const running = Object.values(runs).some((r) => !r.done)

  const run = () => {
    timers.current.forEach(clearInterval)
    timers.current = []
    ;([["a", left], ["b", right]] as const).forEach(([slot, id]) => {
      const full = OUTPUTS[id]!
      const m = MODELS.find((x) => x.id === id)!
      let i = 0
      const start = Date.now()
      setRuns((r) => ({ ...r, [slot]: { text: "", done: false, ms: 0, tokens: 0 } }))
      const t = setInterval(() => {
        i = Math.min(full.length, i + Math.ceil(80 / m.speed) + 1)
        const done = i >= full.length
        setRuns((r) => ({ ...r, [slot]: { text: full.slice(0, i), done, ms: Date.now() - start + 400, tokens: Math.round(i / 4) } }))
        if (done) clearInterval(t)
      }, 30)
      timers.current.push(t)
    })
  }
  const stop = () => { timers.current.forEach(clearInterval); setRuns((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { ...v, done: true }]))) }

  const Panel = ({ slot, model, setModel }: { slot: "a" | "b"; model: string; setModel: (v: string) => void }) => {
    const r = runs[slot]!
    const m = MODELS.find((x) => x.id === model)!
    const other = runs[slot === "a" ? "b" : "a"]!
    const faster = r.done && other.done && r.ms < other.ms
    return (
      <div className="flex min-w-0 flex-col rounded-2xl border bg-card shadow-xs">
        <div className="flex items-center gap-2 border-b p-3">
          <Select aria-label={\`Model \${slot.toUpperCase()}\`} selectedKey={model} onSelectionChange={(k) => setModel(String(k))} className="min-w-0 flex-1 [&_button]:min-w-0">
            {MODELS.map((x) => <SelectItem key={x.id} id={x.id} textValue={x.name}><span className="font-mono text-xs">{x.name}</span></SelectItem>)}
          </Select>
          {faster ? <Badge variant="success" size="sm"><Trophy /> Faster</Badge> : null}
        </div>
        <div className="min-h-56 flex-1 whitespace-pre-wrap p-4 text-sm leading-relaxed">
          {r.text || <ShimmerText>Generating…</ShimmerText>}
          {!r.done && r.text ? <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink bg-primary" /> : null}
        </div>
        <div className="grid grid-cols-3 divide-x border-t text-xs">
          {[{ i: Clock, k: "Latency", v: \`\${(r.ms / 1000).toFixed(2)}s\` }, { i: Gauge, k: "Tokens", v: r.tokens }, { i: Coins, k: "Cost", v: \`$\${((r.tokens / 1_000_000) * m.price).toFixed(4)}\` }].map((s) => (
            <div key={s.k} className="flex items-center gap-1.5 px-3 py-2.5 text-muted-foreground"><s.i className="size-3.5 shrink-0" /><span className="hidden sm:inline">{s.k}</span><span className="ml-auto font-medium tabular-nums text-foreground">{s.v}</span></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="grid min-h-[820px] bg-muted/30 lg:grid-cols-[320px_1fr]">
      <aside className="flex flex-col gap-6 border-b bg-background p-5 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold tracking-tight"><span className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background"><Settings2 className="size-4" /></span>Forge Playground</span>
        </div>
        <TextField label="System prompt" multiline rows={5} value={system} onChange={setSystem} />
        <Slider label="Temperature" minValue={0} maxValue={2} step={0.1} value={temp} onChange={(v) => setTemp(v as number)} formatOptions={{ maximumFractionDigits: 1 }} />
        <Slider label="Max tokens" minValue={64} maxValue={4096} step={64} value={maxTokens} onChange={(v) => setMaxTokens(v as number)} />
        <Slider label="Top P" minValue={0} maxValue={1} step={0.05} value={topP} onChange={(v) => setTopP(v as number)} formatOptions={{ maximumFractionDigits: 2 }} />
        <Switch isSelected={json} onChange={setJson} labelPosition="start" description="Force the response to be valid JSON.">JSON mode</Switch>
        <Button variant="outline" size="sm" className="mt-auto" onPress={() => { setTemp(0.7); setMaxTokens(512); setTopP(1); setJson(false); toast("Parameters reset", { description: "temp 0.7 · max 512 · top_p 1.00" }) }}><RotateCcw /> Reset parameters</Button>
      </aside>

      <main className="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-lg font-semibold tracking-tight">Compare</h1>
          <Badge variant="outline" className="font-mono">temp {temp.toFixed(1)} · max {maxTokens} · top_p {topP.toFixed(2)}</Badge>
          <Button variant="ghost" size="sm" className="ml-auto" onPress={() => { const code = \`const res = await forge.chat.completions.create({\\n  model: "\${left}",\\n  temperature: \${temp.toFixed(1)},\\n  max_tokens: \${maxTokens},\\n  top_p: \${topP.toFixed(2)},\${json ? \`\\n  response_format: { type: "json_object" },\` : ""}\\n  messages: [\\n    { role: "system", content: \${JSON.stringify(system)} },\\n    { role: "user", content: \${JSON.stringify(prompt)} },\\n  ],\\n})\`; void navigator.clipboard?.writeText(code).catch(() => {}); toast.success("API code copied", { description: \`TypeScript call for \${left} with these parameters.\` }) }}><Code2 /> View code</Button>
        </div>
        <div className="rounded-2xl border bg-card p-3 shadow-xs">
          <TextField aria-label="User prompt" multiline rows={2} value={prompt} onChange={setPrompt} className="[&_textarea]:min-h-14 [&_textarea]:resize-none [&_textarea]:border-0 [&_textarea]:shadow-none [&_textarea]:data-[focused]:ring-0" />
          <div className="flex items-center justify-between gap-2 px-1 pt-2">
            <span className="text-xs text-muted-foreground">User message · {prompt.length} chars</span>
            {running ? <Button size="sm" variant="secondary" onPress={stop}><Square className="fill-current" /> Stop</Button> : <Button size="sm" onPress={run}><Play className="fill-current" /> Run both <kbd className="ml-1 hidden font-sans text-xs opacity-60 sm:inline">⌘↵</kbd></Button>}
          </div>
        </div>
        <div className={cn("grid flex-1 gap-4 md:grid-cols-2")}>
          {Panel({ slot: "a", model: left, setModel: setLeft })}
          {Panel({ slot: "b", model: right, setModel: setRight })}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};