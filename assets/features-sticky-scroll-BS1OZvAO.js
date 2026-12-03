var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Brush, Component, Share2, Wand2 } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: sticky media with scrolling steps",
  description: "Scrollytelling section: the visual pins in place while text steps scroll past, and the visual morphs to match the step in view.",
  category: "Marketing",
  tags: ["features", "sticky", "scroll", "scrollytelling", "steps", "design tool"],
  agent: "Use for a 3-5 step narrative. Replace STEPS; the matching visual is chosen by index in Visual(). Active step is tracked with IntersectionObserver. On phones each step shows its visual inline.",
  height: 900,
} satisfies Meta

const STEPS = [
  { icon: Brush, title: "Sketch it rough", body: "Draw boxes, scribble labels, paste a screenshot. Draftboard understands intent, not just pixels." },
  { icon: Wand2, title: "Let it tidy up", body: "One shortcut turns your sketch into aligned, spaced layouts using your team’s real spacing scale." },
  { icon: Component, title: "Snap to components", body: "Shapes become instances of your design system: buttons, inputs and cards, with the right props." },
  { icon: Share2, title: "Hand off as code", body: "Engineers get React with your component imports, not a pile of absolutely positioned divs." },
]

function Visual({ step }: { step: number }) {
  const tidy = step >= 1
  const comp = step >= 2
  const code = step >= 3
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-3xl border bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-card [background-size:18px_18px]">
      <div className={cn("absolute inset-8 transition-all duration-700 ease-out-expo", code && "inset-y-8 left-8 right-[48%]")}>
        <div className={cn("absolute rounded-lg border-2 transition-all duration-700 ease-out-expo", tidy ? "left-0 top-0 h-8 w-1/2 rotate-0" : "left-[4%] top-[3%] h-9 w-[46%] -rotate-2 border-dashed", comp ? "border-transparent bg-foreground/90" : "border-foreground/60")} />
        <div className={cn("absolute rounded-lg border-2 transition-all duration-700 ease-out-expo", tidy ? "left-0 top-14 h-10 w-full rotate-0" : "left-[8%] top-[24%] h-12 w-[80%] rotate-1 border-dashed", comp ? "border-input bg-background shadow-xs" : "border-foreground/60")}>
          {comp ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">you@company.com</span> : null}
        </div>
        <div className={cn("absolute rounded-lg border-2 transition-all duration-700 ease-out-expo", tidy ? "left-0 top-28 h-10 w-full rotate-0" : "left-[2%] top-[46%] h-11 w-[70%] -rotate-1 border-dashed", comp ? "border-transparent bg-primary" : "border-foreground/60")}>
          {comp ? <span className="absolute inset-0 grid place-items-center text-xs font-medium text-primary-foreground">Create account</span> : null}
        </div>
        <div className={cn("absolute grid grid-cols-3 gap-2 transition-all duration-700 ease-out-expo", tidy ? "left-0 top-44 w-full" : "left-[10%] top-[70%] w-[75%] rotate-2")}>
          {[0, 1, 2].map((i) => <div key={i} className={cn("aspect-square rounded-lg border-2 transition-colors duration-700", comp ? "border-border bg-muted" : "border-dashed border-foreground/50")} />)}
        </div>
        {!tidy ? <span className="absolute bottom-2 right-2 rotate-3 font-display text-xl italic text-primary">signup?? ↖</span> : null}
      </div>
      <div className={cn("absolute inset-y-8 right-8 w-[40%] rounded-xl bg-foreground p-4 font-mono text-[10.5px] leading-5 text-background/80 transition-all duration-700 ease-out-expo", code ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0")}>
        <p><span className="text-chart-5">import</span> {"{ Button, Input }"}</p>
        <p className="pl-2"><span className="text-chart-5">from</span> <span className="text-chart-3">"@acme/ui"</span></p>
        <p className="mt-2">{"<Stack gap={3}>"}</p>
        <p className="pl-3">{"<Title>Sign up</Title>"}</p>
        <p className="pl-3">{"<Input type=\\"email\\" />"}</p>
        <p className="pl-3">{"<Button>Create</Button>"}</p>
        <p>{"</Stack>"}</p>
      </div>
      <div className="absolute bottom-4 left-4 flex gap-1.5">{STEPS.map((_, i) => <span key={i} className={cn("h-1.5 rounded-full transition-all duration-500", i === step ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30")} />)}</div>
    </div>
  )
}

export default function FeaturesStickyScroll() {
  const [active, setActive] = React.useState(0)
  const refs = React.useRef<(HTMLDivElement | null)[]>([])
  React.useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index)) }),
      { rootMargin: "-45% 0px -45% 0px" },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">Draftboard</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">From napkin to pull request in four moves</h2>
        </div>
        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            {STEPS.map((s, i) => (
              <div key={s.title} ref={(el) => { refs.current[i] = el }} data-index={i} className="flex min-h-0 flex-col justify-center py-8 lg:min-h-[480px] lg:py-0">
                <div className={cn("transition-opacity duration-500 lg:opacity-30", active === i && "lg:opacity-100")}>
                  <span className={cn("grid size-11 place-items-center rounded-xl border transition-colors", active === i ? "border-primary/30 bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}><s.icon className="size-5" /></span>
                  <p className="mt-6 font-mono text-xs text-muted-foreground">Step {i + 1} of {STEPS.length}</p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h3>
                  <p className="mt-3 max-w-md text-pretty text-muted-foreground sm:text-lg">{s.body}</p>
                </div>
                <div className="mt-8 lg:hidden"><Visual step={i} /></div>
              </div>
            ))}
          </div>
          <div className="relative hidden lg:block">
            <div className="sticky top-16"><Visual step={active} /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
`;export{e as default};