var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowRight, ArrowUp, BookOpen, Copy, Image as ImageIcon, Layers, Plus, RefreshCw, Share, Sparkles, ThumbsUp } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Input } from "@/components/ui/text-field"
import { ShimmerText } from "@/components/ui/shimmer-text"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Search answers: cited AI answer with sources",
  description: "Perplexity-style answer engine: query header, source cards, a streamed answer with inline numbered citations that highlight their source, related images and follow-up questions.",
  category: "AI",
  tags: ["ai", "search", "answer engine", "citations", "sources", "rag", "perplexity"],
  agent: "Use as the results page of an AI search product. Replace SOURCES and ANSWER with your retrieval + generation output; citations are [n] markers in the answer text.",
  height: 860,
} satisfies Meta

const QUERY = "How do heat pumps work in very cold climates?"
const SOURCES = [
  { domain: "energy.gov", title: "Cold-climate air-source heat pumps", hue: "bg-chart-1" },
  { domain: "nature.com", title: "Field performance of heat pumps below −20 °C", hue: "bg-chart-2" },
  { domain: "iea.org", title: "The Future of Heat Pumps: analysis", hue: "bg-chart-3" },
  { domain: "nytimes.com", title: "Heat pumps work in the cold. Here's how.", hue: "bg-chart-4" },
  { domain: "neep.org", title: "Cold Climate ASHP specification list", hue: "bg-chart-5" },
]
const ANSWER = [
  "Heat pumps move heat rather than make it. Even at −20 °C, outdoor air still holds thermal energy, and a refrigerant with a very low boiling point can absorb it [1].",
  "Modern **cold-climate models** use variable-speed (inverter) compressors and vapor injection, which keep them delivering most of their rated capacity down to about −25 °C [2][5].",
  "Efficiency drops as it gets colder: a typical unit has a coefficient of performance (COP) near 4 at 8 °C and around 1.5 to 2 at −20 °C, still **50 to 100% more efficient** than electric resistance heat [2][3].",
  "In practice, homes in Norway, Maine and Quebec run on heat pumps year-round; installers size the system for the coldest week and sometimes keep a small backup heater [3][4].",
]
const FOLLOWUPS = ["How much does a cold-climate heat pump cost to install?", "Heat pump vs gas furnace running costs in Canada", "What does HSPF2 mean on a spec sheet?"]

function renderCited(text: string, onCite: (n: number) => void, hot: number | null) {
  return text.split(/(\\[\\d\\]|\\*\\*[^*]+\\*\\*)/g).map((t, i) => {
    const m = /^\\[(\\d)\\]$/.exec(t)
    if (m) {
      const n = Number(m[1])
      return (
        <button key={i} type="button" onMouseEnter={() => onCite(n)} onFocus={() => onCite(n)} onClick={() => { onCite(n); const s = SOURCES[n - 1]; if (s) toast(\`Source \${n}: \${s.title}\`, { description: s.domain }) }} aria-label={\`Source \${n}\`} className={cn("mx-0.5 inline-flex size-[18px] -translate-y-0.5 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums transition-colors", hot === n ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-primary/15 hover:text-primary")}>
          {n}
        </button>
      )
    }
    if (t.startsWith("**")) return <strong key={i} className="font-semibold text-foreground">{t.slice(2, -2)}</strong>
    return <React.Fragment key={i}>{t}</React.Fragment>
  })
}

export default function AiSearchAnswers() {
  const [shown, setShown] = React.useState(ANSWER.length)
  const [hot, setHot] = React.useState<number | null>(null)
  const [query, setQuery] = React.useState(QUERY)
  const [follow, setFollow] = React.useState("")
  const [blank, setBlank] = React.useState(false)
  const [tab, setTab] = React.useState<string>("answer")
  const [helpful, setHelpful] = React.useState(false)
  const followRef = React.useRef<HTMLFormElement>(null)

  React.useEffect(() => {
    if (shown >= ANSWER.length) return
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 900 : 650)
    return () => clearTimeout(t)
  }, [shown])

  const ask = (q: string) => { if (!q.trim()) return; setQuery(q); setShown(0); setFollow(""); setBlank(false); setTab("answer"); setHelpful(false) }

  return (
    <div className="min-h-[860px] bg-background">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background/85 px-4 py-3 backdrop-blur sm:px-8">
        <span className="flex items-center gap-2 font-semibold tracking-tight"><span className="flex size-7 items-center justify-center rounded-full border-2 border-primary"><span className="size-2 rounded-full bg-primary" /></span><span className="hidden sm:inline">Lookout</span></span>
        <div className="ml-auto flex gap-1"><Button variant="ghost" size="sm" onPress={() => { void navigator.clipboard?.writeText(\`https://lookout.search/s/\${query.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48)}\`).catch(() => {}); toast.success("Link copied", { description: "Anyone with the link can see this answer and its sources." }) }}><Share /> <span className="hidden sm:inline">Share</span></Button><Button variant="outline" size="sm" onPress={() => { setBlank(true); setQuery("Ask anything"); setFollow(""); setTimeout(() => followRef.current?.querySelector("input")?.focus(), 0) }}><Plus /> New</Button></div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <main className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{query}</h1>
          {blank ? <p className="mt-6 text-muted-foreground">Start a new search: type a question below and Lookout will read the web for you.</p> : null}
          <Tabs className={cn("mt-6", blank && "hidden")} selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
            <TabList aria-label="Result type">
              <Tab id="answer" icon={<Sparkles />}>Answer</Tab>
              <Tab id="sources" icon={<Layers />} count={SOURCES.length}>Sources</Tab>
              <Tab id="images" icon={<ImageIcon />}>Images</Tab>
            </TabList>
            <TabPanel id="answer" className="outline-none">
              <section aria-label="Sources" className="mt-2">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-medium"><BookOpen className="size-4 text-muted-foreground" />Sources</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SOURCES.slice(0, 3).map((s, i) => (
                    <a key={s.domain} href="#" onMouseEnter={() => setHot(i + 1)} onMouseLeave={() => setHot(null)} className={cn("flex flex-col justify-between gap-3 rounded-xl border bg-card p-3 text-left transition-all hover:bg-accent/50", hot === i + 1 && "border-primary/50 ring-2 ring-primary/15")}>
                      <span className="line-clamp-2 text-xs font-medium leading-snug">{s.title}</span>
                      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className={cn("flex size-4 items-center justify-center rounded-full text-[8px] font-bold text-white", s.hue)}>{s.domain[0]!.toUpperCase()}</span>{s.domain}<span className="ml-auto tabular-nums">{i + 1}</span></span>
                    </a>
                  ))}
                  <div className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/40 p-3">
                    <span className="flex -space-x-1">{SOURCES.slice(3).map((s) => <span key={s.domain} className={cn("size-4 rounded-full ring-2 ring-background", s.hue)} />)}</span>
                    <span className="text-[11px] text-muted-foreground">+{SOURCES.length - 3} more sources</span>
                  </div>
                </div>
              </section>

              <section aria-label="Answer" aria-live="polite" className="mt-8">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-primary" />Answer</h2>
                {shown === 0 ? (
                  <div className="grid gap-2.5"><ShimmerText className="text-sm">Reading 5 sources…</ShimmerText>{["w-full", "w-11/12", "w-4/5"].map((w) => <span key={w} className={cn("h-3 animate-pulse rounded bg-muted", w)} />)}</div>
                ) : (
                  <div className="grid gap-4 text-[15.5px] leading-7 text-foreground/90">
                    {ANSWER.slice(0, shown).map((p, i) => <p key={i} className="animate-fade-in">{renderCited(p, setHot, hot)}</p>)}
                  </div>
                )}
                {shown >= ANSWER.length ? (
                  <div className="mt-5 flex items-center gap-1 text-muted-foreground">
                    <Button variant="ghost" size="icon-sm" aria-label="Copy" onPress={() => { void navigator.clipboard?.writeText(ANSWER.join("\\n\\n").replace(/\\*\\*/g, "")).catch(() => {}); toast.success("Answer copied") }}><Copy /></Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Rewrite" onPress={() => setShown(0)}><RefreshCw /></Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Helpful" aria-pressed={helpful} className={cn(helpful && "text-primary")} onPress={() => { setHelpful((h) => !h); if (!helpful) toast("Thanks for the feedback") }}><ThumbsUp className={cn(helpful && "fill-current")} /></Button>
                  </div>
                ) : null}
              </section>

              {shown >= ANSWER.length ? (
                <section aria-label="Related" className="mt-8 animate-fade-in border-t pt-6">
                  <h2 className="mb-2 flex items-center gap-2 text-sm font-medium"><Layers className="size-4 text-muted-foreground" />Related</h2>
                  <ul className="divide-y">
                    {FOLLOWUPS.map((f) => (
                      <li key={f}><Button variant="ghost" onPress={() => ask(f)} className="h-auto w-full justify-between whitespace-normal rounded-none px-0 py-3 text-left font-normal data-[hovered]:bg-transparent data-[hovered]:text-primary">{f}<Plus className="text-primary" /></Button></li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </TabPanel>
            <TabPanel id="sources" className="outline-none">
              <ol className="grid gap-3">
                {SOURCES.map((s, i) => (
                  <li key={s.domain} className="flex gap-3 rounded-xl border p-4"><span className="text-sm tabular-nums text-muted-foreground">{i + 1}</span><div><p className="text-sm font-medium">{s.title}</p><p className="text-xs text-muted-foreground">{s.domain}</p></div></li>
                ))}
              </ol>
            </TabPanel>
            <TabPanel id="images" className="grid grid-cols-2 gap-3 outline-none sm:grid-cols-3">
              {["from-sky-200 to-slate-500", "from-slate-200 to-zinc-600", "from-orange-200 to-rose-400", "from-emerald-100 to-teal-600", "from-indigo-200 to-sky-600", "from-zinc-100 to-stone-500"].map((g) => <span key={g} className={cn("aspect-[4/3] rounded-xl bg-gradient-to-br", g)} />)}
            </TabPanel>
          </Tabs>

          <form ref={followRef} onSubmit={(e) => { e.preventDefault(); ask(follow) }} className="sticky bottom-4 mt-10 flex items-center gap-2 rounded-full border bg-card p-1.5 pl-5 shadow-lg">
            <Input aria-label="Ask a follow-up" placeholder={blank ? "Ask anything…" : "Ask a follow-up…"} value={follow} onChange={(e) => setFollow(e.target.value)} className="h-9 border-0 bg-transparent px-0 shadow-none data-[focused]:ring-0" />
            <Button type="submit" size="icon-sm" className="shrink-0 rounded-full" aria-label="Ask" isDisabled={!follow.trim()}><ArrowUp /></Button>
          </form>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-20 grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <span className="col-span-2 aspect-video rounded-xl bg-gradient-to-br from-sky-200 via-slate-300 to-slate-600" />
              <span className="aspect-square rounded-xl bg-gradient-to-br from-zinc-100 to-zinc-500" />
              <span className="aspect-square rounded-xl bg-gradient-to-br from-orange-100 to-rose-400" />
            </div>
            <Button variant="outline" className="w-full justify-between" onPress={() => { setBlank(false); setTab("images") }}>Search images <ArrowRight /></Button>
            <div className="mt-4 rounded-xl border p-4 text-sm">
              <p className="font-medium">Quick facts</p>
              <dl className="mt-3 grid gap-2 text-xs">
                {[["Works down to", "−30 °C"], ["COP at −20 °C", "1.5–2.0"], ["Typical lifespan", "15–20 yrs"]].map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium tabular-nums">{v}</dd></div>)}
              </dl>
            </div>
          </div>
        </aside>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};