var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ArrowLeft, ArrowRight, Calendar, Check, FolderOpen, Mail, MessageSquare, Plug, Sparkles, UserRound } from "@/components/ui/icons"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { Button } from "@/components/ui/button"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { TextField } from "@/components/ui/text-field"
import { Badge } from "@/components/ui/badge"
import { Stepper } from "@/components/ui/stepper"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "AI onboarding: connect data and pick a persona",
  description: "First-run setup for an AI assistant: connect data sources with live sync states, choose and name an assistant persona with a live greeting preview, then launch.",
  category: "AI",
  tags: ["ai", "onboarding", "setup", "integrations", "persona", "assistant", "connectors"],
  agent: "Show on first launch of an AI assistant. Replace SOURCES with your OAuth connectors (start the flow in connect()) and PERSONAS with your system prompt presets.",
  height: 820,
} satisfies Meta

const SOURCES = [
  { id: "gmail", name: "Gmail", desc: "Emails and threads", icon: Mail, tone: "bg-destructive/10 text-destructive" },
  { id: "calendar", name: "Google Calendar", desc: "Meetings and availability", icon: Calendar, tone: "bg-info/10 text-info" },
  { id: "drive", name: "Google Drive", desc: "Docs, sheets and PDFs", icon: FolderOpen, tone: "bg-success/12 text-success" },
  { id: "slack", name: "Slack", desc: "Channels you're in", icon: MessageSquare, tone: "bg-chart-5/12 text-chart-5" },
  { id: "github", name: "GitHub", desc: "Issues and pull requests", icon: GitHubIcon, tone: "bg-foreground/10 text-foreground" },
]
const PERSONAS = [
  { id: "concise", name: "Concise", orb: "from-sky-400 to-indigo-600", desc: "Short, direct answers. Bullet points over paragraphs.", greet: "Morning. 3 things need you today: the Q4 budget sign-off, Priya's PR, and a 2pm with Halcyon." },
  { id: "warm", name: "Warm", orb: "from-amber-300 to-rose-500", desc: "Friendly and encouraging, explains its reasoning.", greet: "Good morning! You've got a lighter day. Just three things, and I've already drafted replies for two of them." },
  { id: "analyst", name: "Analyst", orb: "from-emerald-300 to-teal-700", desc: "Data-first. Cites sources and flags uncertainty.", greet: "3 items today. Highest impact: Q4 budget (blocks 4 people). Confidence: high, based on 12 related threads." },
]
const STEPS = [{ title: "Connect" }, { title: "Persona" }, { title: "Ready" }]

export default function AiOnboarding() {
  const [step, setStep] = React.useState(0)
  const [state, setState] = React.useState<Record<string, "idle" | "syncing" | "on">>({ gmail: "on", calendar: "syncing" })
  const [persona, setPersona] = React.useState("warm")
  const [name, setName] = React.useState("Sage")
  const p = PERSONAS.find((x) => x.id === persona)!
  const connected = Object.values(state).filter((s) => s !== "idle").length

  React.useEffect(() => {
    const syncing = Object.entries(state).filter(([, s]) => s === "syncing")
    if (!syncing.length) return
    const t = setTimeout(() => setState((s) => ({ ...s, [syncing[0]![0]]: "on" })), 1600)
    return () => clearTimeout(t)
  }, [state])

  return (
    <div className="grid min-h-[820px] bg-background lg:grid-cols-[1fr_440px]">
      <div className="flex flex-col px-5 py-8 sm:px-12 sm:py-10">
        <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="size-6 rounded-full bg-gradient-to-br from-emerald-300 to-teal-700" />Sage</div>
        <Stepper steps={STEPS} currentStep={step} onStepChange={setStep} size="sm" className="mx-auto mt-8 max-w-md" />
        <div key={step} className="mx-auto mt-10 w-full max-w-xl flex-1 animate-fade-in">
          {step === 0 ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Connect your work</h1>
              <p className="mt-2 text-muted-foreground">Sage reads what you connect to give answers grounded in your actual work. You can disconnect any time.</p>
              <ul className="mt-8 grid gap-2.5">
                {SOURCES.map((s) => {
                  const st = state[s.id] ?? "idle"
                  return (
                    <li key={s.id} className={cn("flex items-center gap-3 rounded-xl border p-3 transition-colors sm:p-4", st === "on" && "border-success/30 bg-success/[0.04]")}>
                      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", s.tone)}><s.icon className="size-5" /></span>
                      <div className="min-w-0 flex-1"><p className="text-sm font-medium">{s.name}</p><p className="truncate text-xs text-muted-foreground">{st === "syncing" ? "Syncing your last 90 days…" : s.desc}</p></div>
                      {st === "on" ? <Badge variant="success"><Check /> Connected</Badge> : (
                        <Button size="sm" variant="outline" isPending={st === "syncing"} onPress={() => setState((x) => ({ ...x, [s.id]: "syncing" }))}><Plug /> Connect</Button>
                      )}
                    </li>
                  )
                })}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">🔒 Data is encrypted and never used to train models.</p>
            </>
          ) : step === 1 ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Choose a personality</h1>
              <p className="mt-2 text-muted-foreground">This sets the tone. You can fine-tune it later in settings.</p>
              <RadioCards aria-label="Persona" value={persona} onChange={setPersona} columns={3} className="mt-8">
                {PERSONAS.map((x) => <RadioCard key={x.id} value={x.id} title={x.name} description={x.desc} icon={<span className={cn("size-4 rounded-full bg-gradient-to-br", x.orb)} />} />)}
              </RadioCards>
              <TextField label="Assistant name" value={name} onChange={setName} className="mt-6 max-w-xs" />
            </>
          ) : (
            <div className="flex flex-col items-center py-10 text-center">
              <span className={cn("size-20 animate-float rounded-full bg-gradient-to-br shadow-xl", p.orb)} />
              <h1 className="mt-8 text-3xl font-semibold tracking-tight">{name || "Sage"} is ready</h1>
              <p className="mt-2 max-w-sm text-muted-foreground">Connected to {connected} sources. First summary arrives tomorrow at 8:00 AM.</p>
              <Button size="lg" className="mt-8" onPress={() => toast.success(\`Opening a chat with \${name || "Sage"}\`)}><Sparkles /> Start chatting</Button>
            </div>
          )}
        </div>
        {step < 2 ? (
          <div className="mx-auto mt-8 flex w-full max-w-xl items-center justify-between">
            {step > 0 ? <Button variant="ghost" onPress={() => setStep(step - 1)}><ArrowLeft /> Back</Button> : <Button variant="ghost" className="text-muted-foreground" onPress={() => { setStep(2); toast("Setup skipped", { description: "You can connect sources later in Settings." }) }}>Skip for now</Button>}
            <Button onPress={() => setStep(step + 1)} isDisabled={step === 0 && connected === 0}>Continue <ArrowRight /></Button>
          </div>
        ) : null}
      </div>

      <aside className="relative hidden overflow-hidden border-l bg-muted/40 p-10 lg:flex lg:flex-col lg:justify-center">
        <div aria-hidden className={cn("absolute -right-24 -top-24 size-80 rounded-full bg-gradient-to-br opacity-25 blur-3xl transition-all duration-700", p.orb)} />
        <p className="relative text-xs font-medium uppercase tracking-wider text-muted-foreground">Preview</p>
        <div className="relative mt-4 rounded-2xl border bg-background p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <span className={cn("size-9 rounded-full bg-gradient-to-br shadow-inner transition-all duration-500", p.orb)} />
            <div><p className="text-sm font-semibold">{name || "Sage"}</p><p className="text-xs text-muted-foreground">{p.name} · just now</p></div>
          </div>
          <p key={persona} className="mt-4 animate-fade-in text-sm leading-relaxed">{p.greet}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {SOURCES.filter((s) => state[s.id] === "on").map((s) => <Badge key={s.id} variant="outline" size="sm"><s.icon /> {s.name}</Badge>)}
          </div>
        </div>
        <div className="relative mt-4 ml-10 flex items-center gap-2 rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-md"><UserRound className="size-4" />Draft the budget reply for me</div>
      </aside>
      <Toaster />
    </div>
  )
}
`;export{e as default};