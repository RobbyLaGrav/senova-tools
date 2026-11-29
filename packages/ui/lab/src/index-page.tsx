// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Lab index: the analysis behind the next interface era and links to the four directions.
import * as React from "react"
import "@fontsource-variable/instrument-sans/index.css"
import "@fontsource/instrument-serif/index.css"

const FORCES: [string, string, string][] = [
  ["Generic is now free", "AI tools and component kits produce a competent interface in seconds, so most new products look the same: rounded cards, neutral greys, one gradient.",
    "When polish costs nothing, what signals quality is a point of view: visible human craft, warmth, character and a material you can name."],
  ["Software acts on its own", "Agents now do part of the work. The interface shifts from a tool you operate to work you supervise.",
    "A new visual grammar is needed: what's proposed, what an agent did, what needs you, and how to accept or undo it in one key."],
  ["Attention is the scarce resource", "Feeds, badges and toasts compete for every second. People are tired of screens that shout.",
    "Calm by default: status becomes ambient (colour, light, a single mark), and only what changed or needs you moves."],
  ["The web platform caught up", "Variable fonts, wide-gamut colour, view transitions, scroll-driven animation and container queries ship in every browser.",
    "Expressive type, real materials and fluid motion no longer cost megabytes of JavaScript, so restraint is a choice, not a limit."],
  ["Tactility is coming back", "After a decade of flat sameness, people respond to texture, grain, hand-drawn marks and controls that feel physical.",
    "Material over decoration: paper, metal, light and illustrated worlds, each used honestly and sparingly."],
]

const INSPO: [string, string, string][] = [
  ["Warm AI brands", "Ivory paper, one earthy accent, serif headlines, generous air, a sober publication-like voice.", "Warmth and restraint make a powerful technology feel trustworthy."],
  ["Illustrated developer clouds", "Hand-drawn characters and a whole little world wrapped around a deeply technical product.", "Illustration makes infrastructure feel human, so personality can live inside a serious tool."],
  ["Industrial instruments", "Engraved labels, dot-matrix displays, knobs and switches with honest travel.", "Tactility and at-a-glance legibility, which suit numbers people check all day."],
  ["Fluid system interfaces", "Islands that morph, surfaces that reshape around the task, status shown as light.", "One continuous surface instead of pages and modals, and an agent that is a presence, not a chat box."],
]

const DIRECTIONS = [
  { id: "field-notes", n: "A", name: "Field Notes", material: "Paper & ink", thesis: "Software that feels handmade again. The agent marks up your work like a thoughtful editor.", swatch: ["#F4EFE6", "#1F1A17", "#C8553D", "#6F8F72"] },
  { id: "instrument", n: "B", name: "Instrument", material: "Metal & light", thesis: "Your business as a precision instrument: tactile controls, dot-matrix numbers, one signal colour.", swatch: ["#E7E6E1", "#1B1C1E", "#FF5A1F", "#3DBE6B"] },
  { id: "fluid", n: "C", name: "Fluid", material: "Light & space", thesis: "One surface that reshapes itself around you. Status is ambient colour; the agent is a living capsule.", swatch: ["#F3F4F7", "#111318", "#7FB8C9", "#F5B999"] },
  { id: "storybook", n: "D", name: "Storybook", material: "An illustrated world", thesis: "Every business is a journey. The pipeline is a map, and the agent is a small character who helps.", swatch: ["#1E2A3A", "#F6EBDD", "#F26B4F", "#7FD1B9"] },
]

export default function Index() {
  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#16171A]" style={{ fontFamily: '"Instrument Sans Variable", system-ui, sans-serif' }}>
      <div className="mx-auto max-w-[1180px] px-6 pb-28 pt-10">
        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#16171A]/50"><span>SENOVA LAB · 002</span><span>PROTOTYPES · NOT DEPLOYED</span></div>

        <h1 className="mt-20 max-w-4xl text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[0.98] tracking-[-0.035em]" style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}>
          What the next interface era <em>actually</em> looks like.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#16171A]/70">
          The first pass had the right ideas on a generic surface: a calm beige SaaS page with nicer type. You recognise an era from across the room,
          and that takes a material and a point of view. Here is the reasoning, then four directions built on the same CRM screen so you can compare them.
        </p>

        <Section n="01" title="Five forces shaping 2026">
          <div className="grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 md:grid-cols-2 lg:grid-cols-3">
            {FORCES.map(([t, what, so], i) => (
              <div key={t} className="bg-[#F6F5F1] p-6">
                <div className="font-mono text-[11px] text-[#16171A]/45">{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-2 text-[17px] font-semibold tracking-tight">{t}</div>
                <p className="mt-2 text-[14px] leading-relaxed text-[#16171A]/65">{what}</p>
                <p className="mt-3 border-t border-black/10 pt-3 text-[14px] leading-relaxed"><span className="font-medium">So:</span> {so}</p>
              </div>
            ))}
            <div className="flex flex-col justify-end bg-[#16171A] p-6 text-[#F6F5F1]">
              <div className="text-[13px] text-white/55">The thesis</div>
              <p className="mt-2 text-[22px] leading-snug" style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}>Calm by default, crafted in a real material, and honest about what the agent did.</p>
            </div>
          </div>
        </Section>

        <Section n="02" title="What we take from the best (and don't copy)">
          <div className="grid gap-4 md:grid-cols-2">
            {INSPO.map(([t, see, take]) => (
              <div key={t} className="rounded-2xl border border-black/10 p-6">
                <div className="text-[17px] font-semibold tracking-tight">{t}</div>
                <p className="mt-2 text-[14px] leading-relaxed text-[#16171A]/65"><span className="text-[#16171A]/45">What you see:</span> {see}</p>
                <p className="mt-2 text-[14px] leading-relaxed"><span className="text-[#16171A]/45">What we take:</span> {take}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#16171A]/55">We take qualities (warmth, craft, tactility, fluidity), never layouts, logos, characters or names. Every direction below has its own palette, type and drawing.</p>
        </Section>

        <Section n="03" title="Shared by every direction">
          <ul className="grid gap-x-8 gap-y-3 text-[15px] leading-relaxed md:grid-cols-2">
            {[
              "The same scenario: Dana at Northwind, Saturday 09:12, an agent proposes moving Oakridge to Won.",
              "The agent's proposal is drawn in place, with its reason, accepted with one key (Tab or Enter), dismissed with Esc.",
              "Provenance everywhere: people and the agent are always visually distinct.",
              "Screens open with a sentence that has the live numbers inside it.",
              "One signal colour means \"needs you\". Everything else stays calm.",
              "Keyboard-first, readable contrast, reduced motion respected, works on a phone.",
            ].map((t) => <li key={t} className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#16171A]" />{t}</li>)}
          </ul>
        </Section>

        <Section n="04" title="Four directions">
          <div className="grid gap-4 md:grid-cols-2">
            {DIRECTIONS.map((d) => (
              <a key={d.id} href={`#/${d.id}`} className="group flex flex-col rounded-2xl border border-black/10 bg-white/50 p-6 transition hover:-translate-y-0.5 hover:border-black/25 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16171A]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#16171A]/50">DIRECTION {d.n} · {d.material.toUpperCase()}</span>
                  <span className="flex -space-x-1.5">{d.swatch.map((c) => <span key={c} className="size-5 rounded-full ring-2 ring-[#F6F5F1]" style={{ background: c }} />)}</span>
                </div>
                <div className="mt-6 text-[34px] leading-none tracking-[-0.02em]" style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}>{d.name}</div>
                <p className="mt-3 text-[15px] leading-relaxed text-[#16171A]/70">{d.thesis}</p>
                <span className="mt-6 text-sm font-medium">Open prototype <span className="inline-block transition group-hover:translate-x-1">→</span></span>
              </a>
            ))}
          </div>
          <a href="#/v1" className="mt-4 inline-block text-[13px] text-[#16171A]/55 underline-offset-4 hover:underline">See the first pass (Living Ink v1)</a>
        </Section>
      </div>
    </div>
  )
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-24">
      <h2 className="mb-6 flex items-baseline gap-3 text-[15px] font-medium"><span className="font-mono text-[11px] text-[#16171A]/45">{n}</span>{title}<span className="h-px flex-1 -translate-y-1 bg-black/10" /></h2>
      {children}
    </section>
  )
}
