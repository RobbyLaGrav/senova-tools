// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// The craft rules, each as a small loop that flips between "without" and "with" so the difference is visible.
// Every card is one rule from docs/design/craft-rules.md; the library and site follow all of them (scripts/audit-craft.mjs).
import * as React from "react"
import { Check, Trash2, ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/* ---------------------------------------------------------------- the frame every rule sits in */

function useLoop(period = 3200, enabled = true) {
  const [on, setOn] = React.useState(true)
  const [tick, setTick] = React.useState(0)
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!enabled) return
    let visible = false
    const io = new IntersectionObserver(([x]) => { visible = !!x?.isIntersecting })
    if (ref.current) io.observe(ref.current)
    const id = setInterval(() => { if (visible) setOn((v) => !v) }, period)
    const t = setInterval(() => { if (visible) setTick((v) => v + 1) }, 140)
    return () => { clearInterval(id); clearInterval(t); io.disconnect() }
  }, [period, enabled])
  return { on, setOn, tick, ref }
}

type Demo = (p: { on: boolean; tick: number }) => React.ReactNode

function Rule({ n, title, line, children, dark }: { n: number; title: string; line: string; children: Demo; dark?: boolean }) {
  const [pinned, setPinned] = React.useState<null | boolean>(null)
  const { on, tick, ref } = useLoop(3200, pinned === null)
  const state = pinned ?? on
  return (
    <figure ref={ref} className="nest tile flex flex-col [--p:6px] [--r:26px]">
      <button
        type="button"
        onClick={() => setPinned(pinned === null ? !state : pinned ? false : null)}
        aria-label={`${title}: showing ${state ? "with" : "without"} the rule. Press to switch.`}
        className={cn("inner grid-bg relative h-[220px] overflow-hidden text-left [contain:paint]", dark ? "bg-[oklch(0.16_0.006_20)] text-white" : "bg-[var(--surface-2)]")}
      >
        <span className="absolute inset-0 grid place-items-center p-5">{children({ on: state, tick })}</span>
        <span className={cn("absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-300", state ? "bg-[var(--crimson)] text-white" : "bg-black/10 text-current dark:bg-white/15")}>
          {state ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-current opacity-60" />}{state ? "With" : "Without"}{pinned !== null && " · pinned"}
        </span>
      </button>
      <figcaption className="px-3 pb-2.5 pt-3.5">
        <div className="flex items-baseline gap-2"><span className="mono text-[11px] tabular-nums text-[var(--crimson)]">{String(n).padStart(2, "0")}</span><span className="text-[14px] font-medium">{title}</span></div>
        <p className="mt-1 text-[12.5px] leading-snug text-[var(--ink-3)]">{line}</p>
      </figcaption>
    </figure>
  )
}

/* ---------------------------------------------------------------- small shared drawings */

const Phone = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn("relative block h-[180px] w-[100px] rounded-[22px] bg-[oklch(0.2_0.01_20)] p-[5px] shadow-lg", className)}>
    <span className="relative block size-full overflow-hidden rounded-[17px] bg-[var(--surface)]">{children}</span>
  </span>
)
const Tap = ({ show, className }: { show: boolean; className?: string }) => (
  <span aria-hidden className={cn("pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--crimson)]/35 ring-2 ring-[var(--crimson)]/60 transition-all duration-300", show ? "scale-100 opacity-100" : "scale-150 opacity-0", className)} />
)

/* ---------------------------------------------------------------- the rules */

const RULES: { title: string; line: string; dark?: boolean; demo: Demo }[] = [
  {
    title: "Concentric corners", line: "Inner radius = outer radius − padding, so both curves share a centre.",
    demo: ({ on }) => (
      <span className="relative block h-[120px] w-[190px] rounded-[28px] bg-[var(--surface)] p-3 shadow-md">
        <span className={cn("block size-full bg-[linear-gradient(135deg,oklch(0.62_0.2_18),oklch(0.78_0.12_50))] transition-[border-radius] duration-700", on ? "rounded-[16px]" : "rounded-[28px]")} />
        <span className="pointer-events-none absolute left-0 top-0 size-14 rounded-full border border-dashed border-[var(--crimson)]/60" />
        <span className={cn("pointer-events-none absolute border border-dashed border-[var(--crimson)]/60 transition-all duration-700", on ? "left-3 top-3 size-8 rounded-full" : "left-3 top-3 size-14 rounded-full")} />
      </span>
    ),
  },
  {
    title: "Steady numbers", line: "Tabular figures: timers and prices stop jittering sideways.",
    demo: ({ on, tick }) => {
      const n = (1111 + tick * 137) % 100000
      return (
        <span className="grid gap-2 text-center">
          <span className={cn("relative mx-auto block w-fit text-[40px] font-semibold tracking-tight", on ? "[font-variant-numeric:tabular-nums]" : "[font-variant-numeric:proportional-nums]")}>
            ${(n / 100).toFixed(2)}
            <span className="absolute -right-2 inset-y-1 w-px bg-[var(--crimson)]/60" />
          </span>
          <span className="mono text-[11px] text-[var(--ink-3)]">{on ? "right edge holds still" : "right edge wobbles"}</span>
        </span>
      )
    },
  },
  {
    title: "Comfortable targets", line: "At least 24 × 24 px to press, even when the icon is smaller.",
    demo: ({ on, tick }) => (
      <span className="relative flex items-center gap-1">
        {[0, 1, 2].map((k) => (
          <span key={k} className="relative grid place-items-center">
            <span className={cn("absolute rounded-full border border-dashed border-[var(--crimson)]/60 transition-all duration-500", on ? "size-11" : "size-5")} />
            <span className={cn("grid place-items-center rounded-full transition-all duration-500", on ? "size-11" : "size-5", k === tick % 3 && "bg-[var(--crimson)]/12")}><Trash2 className="size-3.5 text-[var(--ink-2)]" /></span>
          </span>
        ))}
        <Tap show={tick % 3 === 1} className={cn("top-1/2", on ? "left-[50%]" : "left-[62%]")} />
      </span>
    ),
  },
  {
    title: "Visible focus", line: "With a keyboard, you can always see where you are.",
    demo: ({ on, tick }) => (
      <span className="grid justify-items-center gap-4">
        <span className="flex gap-2">{["Back", "Save", "Share"].map((t, k) => <span key={t} className={cn("rounded-[10px] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-medium shadow-sm outline-offset-2 transition-[outline-color] duration-200", on && k === Math.floor(tick / 6) % 3 ? "outline-2 outline-[var(--crimson)] [outline-style:solid]" : "outline-0")}>{t}</span>)}</span>
        <span className={cn("rounded-md border border-[var(--line-2)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] shadow-[0_2px_0_var(--line-2)] transition-transform", tick % 6 === 0 && "translate-y-0.5 shadow-none")}>Tab ⇥</span>
      </span>
    ),
  },
  {
    title: "Hover only with a mouse", line: "On a phone, a tapped button doesn't stay stuck in its hover colour.",
    demo: ({ on, tick }) => {
      const tapped = tick % 14 > 3
      return (
        <Phone>
          <span className="absolute inset-x-2 top-14 grid gap-1.5">{["Inbox", "Deals", "Tasks"].map((t, k) => <span key={t} className={cn("rounded-[9px] px-2 py-1.5 text-[11px] transition-colors", k === 1 && tapped && !on ? "bg-[var(--crimson)]/15" : "bg-[var(--surface-2)]")}>{t}</span>)}</span>
          <Tap show={tick % 14 === 3} className="left-1/2 top-[79px]" />
        </Phone>
      )
    },
  },
  {
    title: "Calm motion", line: "With reduce motion on, things fade instead of flying in.",
    demo: ({ on, tick }) => {
      const showCard = tick % 16 > 4
      return (
        <span className="relative h-[120px] w-[200px]">
          <span className={cn("absolute inset-x-0 top-6 rounded-[14px] bg-[var(--surface)] p-3 text-[12px] shadow-md", on ? "transition-opacity duration-500" : "transition-[transform,opacity] duration-700 [transition-timing-function:cubic-bezier(.3,1.6,.5,1)]", showCard ? "opacity-100" : on ? "opacity-0" : "translate-x-[140%] rotate-6 opacity-0")}>
            Saved to Harbor House
          </span>
          <span className="mono absolute inset-x-0 bottom-0 text-center text-[11px] text-[var(--ink-3)]">reduce motion: {on ? "respected" : "ignored"}</span>
        </span>
      )
    },
  },
  {
    title: "No zoom on tap", line: "Fields are 16 px on phones, so tapping one doesn't zoom the page.",
    demo: ({ on, tick }) => {
      const focused = tick % 16 > 5
      return (
        <Phone>
          <span className={cn("absolute inset-0 origin-[50%_45%] p-2.5 transition-transform duration-500", focused && !on && "scale-[1.45]")}>
            <span className="block text-[9px] font-semibold">Sign in</span>
            <span className={cn("mt-2 block rounded-[7px] border bg-[var(--surface)] px-1.5 py-1 text-[var(--ink-3)]", focused ? "border-[var(--crimson)]" : "border-[var(--line-2)]", on ? "text-[10px]" : "text-[8px]")}>Email</span>
          </span>
          <Tap show={tick % 16 === 5} className="left-1/2 top-[40px]" />
        </Phone>
      )
    },
  },
  {
    title: "Instant taps", line: "No 300 ms wait for a double tap that never comes.",
    demo: ({ on, tick }) => {
      const t = tick % 12
      const lit = on ? t >= 2 : t >= 5
      return (
        <span className="grid w-[210px] gap-3">
          <span className="relative h-1.5 rounded-full bg-[var(--line-2)]"><span className="absolute inset-y-0 left-0 rounded-full bg-[var(--crimson)] transition-[width] duration-150" style={{ width: `${Math.min(100, (t / 11) * 100)}%` }} /></span>
          <span className="flex items-center justify-between">
            <span className={cn("rounded-[10px] px-4 py-2 text-[13px] font-medium transition-colors duration-100", lit ? "bg-[var(--crimson)] text-white" : "bg-[var(--surface)] shadow-sm")}>Pay $48</span>
            <span className="mono text-[11px] text-[var(--ink-3)]">{on ? "0 ms" : "300 ms"} delay</span>
          </span>
        </span>
      )
    },
  },
  {
    title: "Scroll stays put", line: "Reaching the end of a list doesn't drag the page behind it.",
    demo: ({ on, tick }) => {
      const t = tick % 18, list = Math.min(t, 8) * 9, page = !on && t > 8 ? (t - 8) * 6 : 0
      return (
        <span className="relative h-[170px] w-[210px] overflow-hidden rounded-[14px] bg-[var(--surface)] shadow-sm">
          <span className="absolute inset-x-0 transition-transform duration-150" style={{ transform: `translateY(${-page}px)` }}>
            {Array.from({ length: 9 }).map((_, k) => <span key={k} className="mx-3 mt-2 block h-2 rounded-full bg-[var(--line-2)]" style={{ width: `${60 + ((k * 23) % 35)}%` }} />)}
          </span>
          <span className="absolute inset-x-6 top-8 h-[96px] overflow-hidden rounded-[10px] bg-[var(--surface-2)] shadow-md ring-1 ring-[var(--line)]">
            <span className="block transition-transform duration-150" style={{ transform: `translateY(${-list}px)` }}>{Array.from({ length: 12 }).map((_, k) => <span key={k} className="block border-b border-[var(--line)] px-2 py-1 text-[10px]">Option {k + 1}</span>)}</span>
          </span>
        </span>
      )
    },
  },
  {
    title: "Steady page", line: "Opening a dialog doesn't shove the page sideways.",
    demo: ({ on, tick }) => {
      const open = tick % 14 > 5
      return (
        <span className="relative h-[150px] w-[220px] overflow-hidden rounded-[12px] bg-[var(--surface)] shadow-sm">
          <span className={cn("absolute inset-y-3 left-3 grid content-start gap-1.5 transition-transform duration-75", open && !on ? "translate-x-[7px]" : "", "right-5")}>{[80, 65, 90, 50, 70].map((w, k) => <span key={k} className="block h-2 rounded-full bg-[var(--line-2)]" style={{ width: `${w}%` }} />)}</span>
          <span className={cn("absolute inset-y-1 right-1 w-1.5 rounded-full bg-[var(--line-2)]", open && !on && "opacity-0")} />
          <span className={cn("absolute inset-0 grid place-items-center bg-black/25 transition-opacity", open ? "opacity-100" : "opacity-0")}><span className="rounded-[12px] bg-[var(--surface)] px-4 py-3 text-[11px] shadow-lg">Delete view?</span></span>
          <span className="absolute left-[23px] top-0 h-full w-px bg-[var(--crimson)]/50" />
        </span>
      )
    },
  },
  {
    title: "Balanced headings", line: "No single word stranded on the last line.",
    demo: ({ on }) => (
      <span className={cn("block w-[230px] text-[22px] font-semibold leading-tight tracking-tight", on ? "[text-wrap:balance]" : "[text-wrap:wrap]")}>Everything your front desk needs today</span>
    ),
  },
  {
    title: "Readable line length", line: "Running text stays under about 85 characters a line.",
    demo: ({ on }) => (
      <span className={cn("block text-[9.5px] leading-[1.55] text-[var(--ink-2)] transition-[max-width] duration-700", on ? "max-w-[230px]" : "max-w-[400px]")}>
        Every block ships its real states: empty, loading, offline and done. Lines that run too long make the eye lose its place on the way back, so text stays a comfortable width however wide the screen gets.
      </span>
    ),
  },
  {
    title: "Cut-off text can be read", line: "A truncated name still shows in full when you point at it.",
    demo: ({ on, tick }) => {
      const hover = tick % 16 > 6
      return (
        <span className="relative w-[200px]">
          <span className="flex items-center gap-2 rounded-[10px] bg-[var(--surface)] px-3 py-2 shadow-sm"><span className="size-6 shrink-0 rounded-[6px] bg-[var(--crimson)]/20" /><span className="truncate text-[12.5px]">Oakridge_Service_Agreement_signed_final_v3.pdf</span></span>
          <span className={cn("absolute -top-10 left-0 w-max max-w-[260px] rounded-[8px] bg-[var(--ink)] px-2.5 py-1.5 text-[11px] text-[var(--bg)] shadow-lg transition-opacity", hover && on ? "opacity-100" : "opacity-0")}>Oakridge_Service_Agreement_signed_final_v3.pdf</span>
          <span className={cn("absolute right-6 top-6 text-[16px] transition-opacity", hover ? "opacity-100" : "opacity-0")}>↖</span>
        </span>
      )
    },
  },
  {
    title: "Every picture described", line: "Screen readers say what the photo shows, not its file name.",
    demo: ({ on }) => (
      <span className="grid w-[220px] gap-3">
        <span className="h-[90px] rounded-[12px] bg-[linear-gradient(160deg,oklch(0.7_0.08_230),oklch(0.55_0.12_30)_70%)]" />
        <span className="flex items-start gap-2 text-[11.5px]"><span className="mt-0.5 rounded bg-[var(--ink)] px-1 text-[9px] text-[var(--bg)]">SR</span><span className="mono">{on ? "“Red lightship moored at the pier, evening”" : "“IMG_4021.jpg, image”"}</span></span>
      </span>
    ),
  },
  {
    title: "Every icon button named", line: "“Delete invoice, button”, not just “button”.",
    demo: ({ on }) => (
      <span className="grid justify-items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-[var(--surface)] shadow-sm"><Trash2 className="size-4" /></span>
        <span className="mono flex items-center gap-2 text-[11.5px]"><span className="rounded bg-[var(--ink)] px-1 text-[9px] text-[var(--bg)]">SR</span>{on ? "“Delete invoice, button”" : "“button”"}</span>
      </span>
    ),
  },
  {
    title: "Press feedback", line: "Buttons give a little as you press them.",
    demo: ({ on, tick }) => {
      const down = tick % 8 === 3 || tick % 8 === 4
      return (
        <span className="relative">
          <span className={cn("inline-flex rounded-full bg-[var(--crimson)] px-6 py-3 text-[14px] font-medium text-white shadow-[0_8px_20px_-8px_var(--crimson)] transition-transform duration-150", on && down && "scale-[0.96]")}>Send invoice</span>
          <Tap show={down} className="left-1/2 top-1/2" />
        </span>
      )
    },
  },
  {
    title: "Dark mode lifts surfaces", line: "Closer things are lighter, like light falling on them.", dark: true,
    demo: ({ on }) => (
      <span className="relative h-[140px] w-[220px]">
        <span className={cn("absolute inset-x-0 top-2 h-[110px] rounded-[16px] p-3 transition-colors duration-700", on ? "bg-[oklch(0.22_0.008_20)]" : "bg-[oklch(0.1_0.004_20)]")}><span className="block h-2 w-20 rounded-full bg-white/20" /></span>
        <span className={cn("absolute left-10 right-4 top-12 h-[80px] rounded-[12px] p-3 shadow-[0_20px_40px_-10px_rgb(0_0_0/.8)] transition-colors duration-700", on ? "bg-[oklch(0.28_0.01_20)]" : "bg-[oklch(0.07_0.003_20)]")}><span className="block h-2 w-14 rounded-full bg-white/25" /></span>
      </span>
    ),
  },
  {
    title: "Readable contrast", line: "4.5 : 1 for text, so it still reads in sunlight.",
    demo: ({ on }) => (
      <span className="grid w-[220px] gap-3">
        <span className={cn("text-[14px] transition-colors duration-700", on ? "text-[oklch(0.45_0.01_20)]" : "text-[oklch(0.78_0.005_20)]")}>Due in 14 days · Harbor House</span>
        <span className="relative h-1.5 rounded-full bg-[var(--line-2)]">
          <span className={cn("absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-700", on ? "w-[62%] bg-[oklch(0.6_0.15_150)]" : "w-[26%] bg-[var(--crimson)]")} />
          <span className="absolute -top-1 left-[40%] h-3.5 w-px bg-[var(--ink)]" />
        </span>
        <span className="mono flex justify-between text-[10.5px] text-[var(--ink-3)]"><span>{on ? "7.4 : 1" : "2.1 : 1"}</span><span>needs 4.5</span></span>
      </span>
    ),
  },
  {
    title: "Safe-area edges", line: "Bottom bars clear the phone's home indicator.",
    demo: ({ on }) => (
      <Phone>
        <span className={cn("absolute inset-x-0 bottom-0 flex items-start justify-around border-t border-[var(--line)] bg-[var(--surface)] pt-2 transition-[padding] duration-500", on ? "pb-[18px]" : "pb-1")}>
          {[0, 1, 2, 3].map((k) => <span key={k} className={cn("size-3.5 rounded-[4px]", k === 0 ? "bg-[var(--crimson)]" : "bg-[var(--line-2)]")} />)}
        </span>
        <span className="absolute bottom-1.5 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-full bg-[oklch(0.2_0.01_20)]" />
      </Phone>
    ),
  },
  {
    title: "Brand-coloured controls", line: "Native checkboxes and sliders wear the brand, not browser blue.",
    demo: ({ on }) => (
      <span className="grid gap-3" style={{ accentColor: on ? "var(--crimson)" : "#1a73e8" }}>
        <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" defaultChecked tabIndex={-1} className="size-4" />Send reminders</label>
        <label className="flex items-center gap-2 text-[13px]"><input type="radio" defaultChecked tabIndex={-1} className="size-4" />Weekly</label>
        <input type="range" defaultValue={64} tabIndex={-1} aria-label="Volume" className="w-[180px]" />
      </span>
    ),
  },
  {
    title: "The right keyboard", line: "Email brings up @, amounts bring up numbers.",
    demo: ({ on, tick }) => {
      const email = Math.floor(tick / 11) % 2 === 0
      const keys = on ? (email ? ["q", "w", "e", "r", "t", "@", ".", "_", ".com"] : ["1", "2", "3", "4", "5", "6", "7", "8", "9"]) : ["q", "w", "e", "r", "t", "y", "u", "i", "o"]
      return (
        <Phone>
          <span className="absolute inset-x-2 top-5 rounded-[7px] border border-[var(--crimson)] px-1.5 py-1 text-[9px]">{email ? "Email" : "Amount"}</span>
          <span className="absolute inset-x-0 bottom-0 grid grid-cols-3 gap-[3px] bg-[var(--surface-2)] p-1.5">{keys.map((k, i) => <span key={i} className={cn("grid h-5 place-items-center rounded-[4px] bg-[var(--surface)] text-[8.5px] shadow-[0_1px_0_var(--line-2)]", on && (k === "@" || /\d/.test(k)) && "text-[var(--crimson)] font-semibold")}>{k}</span>)}</span>
        </Phone>
      )
    },
  },
  {
    title: "Anchors land in view", line: "“Jump to Billing” stops below the sticky bar, not under it.",
    demo: ({ on }) => (
      <span className="relative h-[150px] w-[220px] overflow-hidden rounded-[12px] bg-[var(--surface)] shadow-sm">
        <span className={cn("absolute inset-x-0 px-3 transition-transform duration-700", on ? "top-10" : "top-2")}>
          <span className="block text-[13px] font-semibold">Billing</span>
          {[70, 85, 60].map((w, k) => <span key={k} className="mt-2 block h-2 rounded-full bg-[var(--line-2)]" style={{ width: `${w}%` }} />)}
        </span>
        <span className="absolute inset-x-0 top-0 flex h-8 items-center gap-1.5 border-b border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] px-3 text-[10px] backdrop-blur"><span className="size-3 rounded-[4px] bg-[var(--crimson)]" />Settings</span>
      </span>
    ),
  },
  {
    title: "Spacing on the grid", line: "Padding and gaps step in 4 px, so everything lines up.",
    demo: ({ on }) => (
      <span className="relative h-[150px] w-[200px] bg-[linear-gradient(var(--plan-2)_1px,transparent_1px)] bg-[length:100%_8px]">
        {[0, 1, 2].map((k) => <span key={k} className="absolute inset-x-3 h-8 rounded-[8px] bg-[var(--surface)] shadow-sm transition-[top] duration-700" style={{ top: on ? 8 + k * 48 : [11, 53, 105][k] }} />)}
      </span>
    ),
  },
  {
    title: "Big type sits tighter", line: "Large headings get negative tracking, so they don't look loose.",
    demo: ({ on }) => <span className={cn("text-[46px] font-semibold transition-[letter-spacing] duration-700", on ? "tracking-[-0.045em]" : "tracking-[0.01em]")}>Interfaces</span>,
  },
  {
    title: "No grey tap flash", line: "Taps show the part's own pressed state, not a browser grey box.",
    demo: ({ on, tick }) => {
      const down = tick % 10 === 4 || tick % 10 === 5
      return (
        <span className="relative w-[210px] rounded-[14px] bg-[var(--surface)] shadow-sm">
          {["Harbor House", "Oakridge Apartments"].map((t, k) => (
            <span key={t} className={cn("flex items-center justify-between px-3 py-2.5 text-[12.5px] transition-colors duration-100", k === 0 && "border-b border-[var(--line)]", k === 0 && down && (on ? "bg-[var(--crimson)]/10" : "bg-[rgb(120_120_120/.45)]"))}>{t}<ChevronRight className="size-3.5 text-[var(--ink-3)]" /></span>
          ))}
          <Tap show={down} className="left-1/2 top-[20px]" />
        </span>
      )
    },
  },
]

export function RulesSheet() {
  return (
    <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {/* Rule 1 (concentric corners) is the study at the top of the page. */}
      {RULES.slice(1).map((r, k) => <Rule key={r.title} n={k + 2} title={r.title} line={r.line} dark={r.dark}>{r.demo}</Rule>)}
    </div>
  )
}
export const RULE_COUNT = RULES.length
