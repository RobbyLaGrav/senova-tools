// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Direction F, "Blueprint": every nested shape on the page follows one rule, inner radius = outer radius - padding,
// so the inner and outer curves share a centre at any size. The hero proves it: specimens resize and re-pad on a loop
// (or under your hands with the sliders) while a blueprint layer draws the padding box, both radii and their shared
// centre. The rest of the page is built on the same rule: nav, buttons, tiles, frames.
import * as React from "react"
import { ArrowRight, ArrowUpRight, Pause, Play, Search, Check, Sparkles } from "@/components/ui/icons"
import { Slider } from "@/components/ui/slider"
import { A } from "@site/router"
import { CopyButton } from "@site/parts/preview"
import { cn } from "@/lib/utils"
import { COUNTS, Live, Mark, Screen } from "./shared"
import { RulesSheet, RULE_COUNT } from "./f-rules"

/* ---------------------------------------------------------------- tokens */

const CSS = `
@property --r{syntax:"<length>";inherits:true;initial-value:24px}
@property --p{syntax:"<length>";inherits:true;initial-value:8px}
.bp{--bg:oklch(0.984 0.003 30);--surface:oklch(1 0 0);--surface-2:oklch(0.965 0.004 30);--ink:oklch(0.17 0.008 20);--ink-2:oklch(0.44 0.01 20);--ink-3:oklch(0.6 0.008 20);--line:oklch(0.17 0.008 20/.09);--line-2:oklch(0.17 0.008 20/.16);--crimson:oklch(0.54 0.2 18);--plan:oklch(0.55 0.2 18/.75);--plan-2:oklch(0.55 0.2 18/.22);--grid:oklch(0.55 0.2 18/.05);--grid-2:oklch(0.55 0.2 18/.1);--hi:rgb(255 255 255/.95);--shadow:0 1px 2px rgb(40 10 10/.05),0 18px 50px -24px rgb(60 10 20/.22)}
.dark .bp{--bg:oklch(0.13 0.006 20);--surface:oklch(0.175 0.008 20);--surface-2:oklch(0.205 0.009 20);--ink:oklch(0.97 0.003 20);--ink-2:oklch(0.73 0.008 20);--ink-3:oklch(0.56 0.008 20);--line:rgb(255 255 255/.08);--line-2:rgb(255 255 255/.14);--crimson:oklch(0.7 0.18 18);--plan:oklch(0.72 0.17 18/.85);--plan-2:oklch(0.72 0.17 18/.25);--grid:oklch(0.72 0.17 18/.05);--grid-2:oklch(0.72 0.17 18/.09);--hi:rgb(255 255 255/.06);--shadow:0 0 0 1px rgb(0 0 0/.35),0 30px 80px -30px rgb(0 0 0/.85)}
.bp{background:var(--bg);color:var(--ink);font-feature-settings:"ss01","cv11"}
.bp .h{letter-spacing:-0.042em;font-weight:600}
.bp .mono{font-family:"Geist Mono",ui-monospace,monospace}
/* The one rule. Any element with .nest takes --r and --p; its children read --ri. */
.bp .nest{border-radius:var(--r);padding:var(--p);--ri:max(0px,calc(var(--r) - var(--p)))}
.bp .inner{border-radius:var(--ri)}
.bp .tile{background:var(--surface);border:1px solid var(--line);box-shadow:inset 0 1px 0 var(--hi),var(--shadow)}
.bp .grid-bg{background-image:linear-gradient(var(--grid-2) 1px,transparent 1px),linear-gradient(90deg,var(--grid-2) 1px,transparent 1px),linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px;background-position:-1px -1px}
.bp .btn-crimson{background:linear-gradient(180deg,oklch(0.6 0.21 18),oklch(0.5 0.2 16));color:#fff;box-shadow:inset 0 1px 0 rgb(255 255 255/.25),0 8px 22px -10px oklch(0.55 0.21 18/.7)}
/* Blueprint layer */
.bp .plan{position:absolute;inset:0;pointer-events:none;color:var(--plan);font:500 10px/1 "Geist Mono",ui-monospace,monospace}
.bp .plan .dash{position:absolute;border:1px dashed var(--plan)}
.bp .plan .ghost{position:absolute;border:1px dashed var(--plan-2);border-radius:50%}
.bp .plan .dim{position:absolute;display:flex;align-items:center;justify-content:center}
.bp .plan .tick{position:absolute;background:var(--plan)}
.bp .plan .lbl{background:var(--bg);padding:1px 4px;border-radius:4px;white-space:nowrap}
/* hover reveals the plan on tiles */
.bp .reveal-plan .plan{opacity:0;transition:opacity .35s}
.bp .reveal-plan:hover .plan,.bp .reveal-plan:focus-within .plan{opacity:1}
@keyframes bp-seg{0%,22%{transform:translateX(0)}33%,55%{transform:translateX(100%)}66%,88%{transform:translateX(200%)}100%{transform:translateX(0)}}
.bp .seg-thumb{animation:bp-seg 7s cubic-bezier(.6,0,.2,1) infinite}
@media (prefers-reduced-motion:reduce){.bp .seg-thumb{animation:none}}
`

/* ---------------------------------------------------------------- the study engine */

type P = { w: number; h: number; r: number; p: number }
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const mix = (a: P, b: P, t: number): P => ({ w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t, r: a.r + (b.r - a.r) * t, p: a.p + (b.p - a.p) * t })

function apply(el: HTMLElement, v: P) {
  el.style.setProperty("--w", `${v.w}px`)
  el.style.setProperty("--h", `${v.h}px`)
  el.style.setProperty("--r", `${v.r}px`)
  el.style.setProperty("--p", `${v.p}px`)
  const ri = Math.max(0, v.r - v.p)
  const text: Record<string, number> = { w: v.w, h: v.h, r: v.r, p: v.p, ri }
  el.querySelectorAll<HTMLElement>("[data-k]").forEach((n) => {
    const k = n.dataset.k!
    n.textContent = String(Math.round(text[k] ?? 0))
  })
}

/** Runs a specimen's loop with requestAnimationFrame (style variables only, no React renders) while it is on screen. */
function useStudy(frames: P[], playing: boolean, manual: P | null, current?: React.MutableRefObject<P>) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!playing) { const v = manual ?? frames[0]!; apply(el, v); if (current) current.current = v; return }
    let raf = 0, start = 0, visible = true
    const MOVE = 1500, HOLD = 1300, D = MOVE + HOLD
    const io = new IntersectionObserver(([x]) => { visible = !!x?.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick) })
    io.observe(el)
    function tick(now: number) {
      raf = 0
      if (!visible) return
      if (!start) start = now
      const t = now - start
      const i = Math.floor(t / D) % frames.length
      const k = ease(Math.min(1, (t % D) / MOVE))
      const v = mix(frames[i]!, frames[(i + 1) % frames.length]!, k)
      apply(el!, v)
      if (current) current.current = v
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [frames, playing, manual, current])
  return ref
}

/** The drawing over a specimen: padding box, both radii from one shared centre, and the dimensions. */
function Plan({ dims = true }: { dims?: boolean }) {
  const corner = (pos: "tl" | "br") => {
    const s = pos === "tl" ? { left: 0, top: 0 } : { right: 0, bottom: 0 }
    const si = pos === "tl" ? { left: "var(--p)", top: "var(--p)" } : { right: "var(--p)", bottom: "var(--p)" }
    const c = pos === "tl" ? { left: "calc(var(--r) - 4px)", top: "calc(var(--r) - 4px)" } : { right: "calc(var(--r) - 4px)", bottom: "calc(var(--r) - 4px)" }
    return (
      <>
        <span className="ghost" style={{ ...s, width: "calc(var(--r) * 2)", height: "calc(var(--r) * 2)" }} />
        <span className="ghost" style={{ ...si, width: "calc(var(--ri) * 2)", height: "calc(var(--ri) * 2)" }} />
        <span className="absolute size-2" style={c}><span className="absolute inset-x-0 top-1/2 h-px bg-[var(--plan)]" /><span className="absolute inset-y-0 left-1/2 w-px bg-[var(--plan)]" /></span>
      </>
    )
  }
  return (
    <div className="plan" aria-hidden>
      <span className="dash" style={{ inset: 0, borderRadius: "var(--r)" }} />
      <span className="dash" style={{ inset: "var(--p)", borderRadius: "var(--ri)", opacity: 0.7 }} />
      {corner("tl")}
      {corner("br")}
      {/* radius labels at the shared centre */}
      <span className="tick w-px" style={{ left: "var(--r)", top: -10, height: "calc(var(--r) + 10px)", opacity: 0.45 }} />
      <span className="dim" style={{ left: "var(--r)", top: -18, height: 1 }}><span className="lbl absolute left-0 -translate-x-1/2 -translate-y-1/2">R <b data-k="r" /> · r <b data-k="ri" /></span></span>
      {/* padding: a dimension across the left edge */}
      <span className="dim" style={{ left: 0, top: "50%", width: "var(--p)", height: 1 }}>
        <span className="tick inset-x-0 top-0 h-px" /><span className="tick left-0 -top-1 h-2 w-px" /><span className="tick right-0 -top-1 h-2 w-px" />
        <span className="lbl absolute right-full top-1/2 mr-2 -translate-y-1/2">p <b data-k="p" /></span>
      </span>
      {dims && (
        <>
          <span className="dim" style={{ left: 0, right: 0, bottom: -18, height: 1 }}>
            <span className="tick inset-x-0 top-0 h-px opacity-50" /><span className="tick left-0 -top-1 h-2 w-px" /><span className="tick right-0 -top-1 h-2 w-px" />
            <span className="lbl relative -top-px"><b data-k="w" /></span>
          </span>
          <span className="dim" style={{ top: 0, bottom: 0, right: -18, width: 1 }}>
            <span className="tick inset-y-0 left-0 w-px opacity-50" /><span className="tick -left-1 top-0 h-px w-2" /><span className="tick -left-1 bottom-0 h-px w-2" />
            <span className="lbl relative -left-px"><b data-k="h" /></span>
          </span>
        </>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- specimens */

type Spec = { id: string; name: string; note: string; frames: P[]; pill?: boolean; body: React.ReactNode; dark?: boolean }

const box = "relative w-[var(--w)] h-[var(--h)]"

const SPECS: Spec[] = [
  {
    id: "search", name: "Search field", note: "A pill holding a pill. The button's radius is the field's minus the padding.", pill: true,
    frames: [{ w: 440, h: 60, r: 30, p: 6 }, { w: 380, h: 72, r: 36, p: 12 }, { w: 470, h: 52, r: 26, p: 4 }],
    body: (
      <div className={cn(box, "nest tile flex items-center gap-3")}>
        <Search className="ml-3 size-4 shrink-0 text-[var(--ink-3)]" />
        <span className="flex-1 truncate text-[15px] text-[var(--ink-3)]">Search 320 components…</span>
        <span className="inner btn-crimson flex h-full items-center px-[max(14px,calc(var(--ri)*.8))] text-[14px] font-medium">Search</span>
      </div>
    ),
  },
  {
    id: "card", name: "Card", note: "The photo sits inside the padding, so its corner curves around the card's.",
    frames: [{ w: 300, h: 330, r: 28, p: 8 }, { w: 340, h: 300, r: 36, p: 18 }, { w: 280, h: 350, r: 22, p: 6 }],
    body: (
      <div className={cn(box, "nest tile flex flex-col")}>
        <div className="inner min-h-0 flex-1 bg-[linear-gradient(135deg,oklch(0.62_0.2_18),oklch(0.75_0.14_40)_55%,oklch(0.85_0.08_70))]" />
        <div className="px-2 pb-1 pt-3"><div className="text-[14px] font-semibold">Harbor House</div><div className="text-[12.5px] text-[var(--ink-3)]">Clinic · 4 rooms · Open today</div></div>
      </div>
    ),
  },
  {
    id: "segmented", name: "Segmented control", note: "The sliding thumb keeps the track's curve at every padding.", pill: true,
    frames: [{ w: 360, h: 48, r: 24, p: 4 }, { w: 400, h: 60, r: 30, p: 8 }, { w: 330, h: 44, r: 22, p: 3 }],
    body: (
      <div className={cn(box, "nest tile grid grid-cols-3 !bg-[var(--surface-2)]")}>
        <div className="relative col-start-1 row-start-1"><span className="seg-thumb inner absolute inset-0 bg-[var(--surface)] shadow-[0_1px_3px_rgb(0_0_0/.12)]" /></div>
        {["Day", "Week", "Month"].map((t, k) => <span key={t} className="relative row-start-1 grid place-items-center text-[13.5px] font-medium" style={{ gridColumn: k + 1 }}>{t}</span>)}
      </div>
    ),
  },
  {
    id: "phone", name: "Phone", note: "Bezel and screen: one centre, two radii.", dark: true,
    frames: [{ w: 230, h: 380, r: 46, p: 10 }, { w: 250, h: 360, r: 52, p: 16 }, { w: 220, h: 400, r: 40, p: 7 }],
    body: (
      <div className={cn(box, "nest bg-[oklch(0.2_0.01_20)] shadow-[0_30px_60px_-30px_rgb(0_0_0/.6),inset_0_0_0_1px_rgb(255_255_255/.08)]")}>
        <div className="inner flex size-full flex-col overflow-hidden bg-[linear-gradient(180deg,oklch(0.97_0.01_30),oklch(0.93_0.03_20))] p-4 text-[oklch(0.2_0.01_20)]">
          <div className="mx-auto h-5 w-20 rounded-full bg-[oklch(0.2_0.01_20)]" />
          <div className="mt-6 text-[11px] text-[oklch(0.45_0.01_20)]">Tuesday</div>
          <div className="text-[26px] font-semibold tracking-tight">9:41</div>
          <div className="mt-auto rounded-2xl bg-white/80 p-3 text-[11.5px] shadow-sm">Your clean is booked for 10:30.</div>
        </div>
      </div>
    ),
  },
  {
    id: "toast", name: "Toast", note: "Icon and action both touch the padding box, so both take the inner radius.",
    frames: [{ w: 420, h: 64, r: 20, p: 8 }, { w: 380, h: 76, r: 26, p: 12 }, { w: 440, h: 58, r: 16, p: 6 }],
    body: (
      <div className={cn(box, "nest tile flex items-center gap-3")}>
        <span className="inner grid aspect-square h-full shrink-0 place-items-center bg-[oklch(0.62_0.15_150/.15)] text-[oklch(0.5_0.15_150)]"><Check className="size-4" /></span>
        <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium">Invoice sent to Harbor House</span><span className="block truncate text-[12px] text-[var(--ink-3)]">$2,400 · due in 14 days</span></span>
        <span className="inner flex h-full items-center bg-[var(--surface-2)] px-4 text-[13px] font-medium">Undo</span>
      </div>
    ),
  },
  {
    id: "dialog", name: "Dialog", note: "The buttons sit in the bottom corners, curved to match the dialog.",
    frames: [{ w: 360, h: 200, r: 26, p: 10 }, { w: 400, h: 190, r: 32, p: 16 }, { w: 340, h: 210, r: 20, p: 6 }],
    body: (
      <div className={cn(box, "nest tile flex flex-col")}>
        <div className="flex-1 px-3 pt-3"><div className="text-[15px] font-semibold">Delete this view?</div><div className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">The saved filters go with it. Records stay where they are.</div></div>
        <div className="grid grid-cols-2 gap-[var(--p)]">
          <span className="inner grid h-11 place-items-center bg-[var(--surface-2)] text-[13.5px] font-medium">Cancel</span>
          <span className="inner btn-crimson grid h-11 place-items-center text-[13.5px] font-medium">Delete</span>
        </div>
      </div>
    ),
  },
]

/** Scales its child down to fit narrow containers without changing the specimen's own numbers. */
function FitBox({ children, width, height, maxHeight = Infinity }: { children: React.ReactNode; width: number; height: number; maxHeight?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [s, setS] = React.useState(1)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { const w = e!.contentRect.width; setS(Math.min(1, w / width, maxHeight / height)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [width, height, maxHeight])
  return (
    <div ref={ref} className="relative w-full min-w-0" style={{ height: height * s }}>
      <div style={{ transform: `translateX(-50%) scale(${s})`, width, height }} className="absolute left-1/2 top-0 grid origin-top place-items-center">{children}</div>
    </div>
  )
}

function Specimen({ spec, playing = true, manual = null, current, dims = true }: { spec: Spec; playing?: boolean; manual?: P | null; current?: React.MutableRefObject<P>; dims?: boolean }) {
  const ref = useStudy(spec.frames, playing, manual, current)
  return (
    <div ref={ref} className="relative">
      {/* The plan sits behind the part, at the same box */}
      <div className="relative w-[var(--w)] h-[var(--h)] [--ri:max(0px,calc(var(--r)_-_var(--p)))]">
        <div className="absolute inset-0"><Plan dims={dims} /></div>
        <div className="relative">{spec.body}</div>
        <div className="absolute inset-0 [&_.plan_.dash]:opacity-60"><Plan dims={false} /></div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- hero study */

function Study() {
  const [i, setI] = React.useState(0)
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const [playing, setPlaying] = React.useState(!reduced)
  const [manual, setManual] = React.useState<P | null>(null)
  const current = React.useRef<P>(SPECS[0]!.frames[0]!)
  const spec = SPECS[i]!
  const maxW = Math.max(...spec.frames.map((f) => f.w)) + 110
  const maxH = Math.max(...spec.frames.map((f) => f.h)) + 70
  const v = manual ?? current.current
  const take = (patch: Partial<P>) => {
    setPlaying(false)
    const base = manual ?? current.current
    const next = { ...base, ...patch }
    if (spec.pill && patch.h !== undefined) next.r = next.h / 2
    next.r = Math.min(next.r, Math.min(next.w, next.h) / 2)
    setManual(next)
  }
  const pick = (k: number) => { setI(k); setManual(null); current.current = SPECS[k]!.frames[0]!; setPlaying(!reduced) }

  return (
    <div className="nest tile [--r:32px] [--p:8px]">
      <div className="inner relative overflow-hidden bg-[var(--surface-2)]">
        <div className="grid-bg absolute inset-0" />
        <div className="relative flex flex-wrap items-center gap-1 p-3">
          <div role="tablist" aria-label="Specimens" className="nest flex max-w-full gap-1 overflow-x-auto bg-[var(--surface)] [--p:4px] [--r:20px] [box-shadow:0_0_0_1px_var(--line)] [scrollbar-width:none]">
            {SPECS.map((s, k) => (
              <button key={s.id} role="tab" aria-selected={k === i} onClick={() => pick(k)} className={cn("inner h-8 shrink-0 whitespace-nowrap px-3 text-[12.5px] transition", k === i ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]")}>{s.name}</button>
            ))}
          </div>
          <button type="button" onClick={() => { if (playing) { setManual({ ...current.current }); setPlaying(false) } else { setManual(null); setPlaying(true) } }} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] text-[var(--ink-2)] hover:text-[var(--ink)]">
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}{playing ? "Pause" : "Play"}
          </button>
        </div>
        <div className="relative px-6 pb-4 pt-6">
          <FitBox width={maxW} height={maxH}><Specimen key={spec.id} spec={spec} playing={playing} manual={manual} current={current} /></FitBox>
        </div>
        <div className="relative border-t border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_70%,transparent)] px-5 py-4 backdrop-blur">
          <p className="text-[13px] text-[var(--ink-2)]">{spec.note}</p>
          <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-3">
            <Slider size="sm" label="Padding" value={Math.round(v.p)} minValue={0} maxValue={24} onChange={(p) => take({ p: p as number })} formatValue={(n) => `${n}px`} />
            <Slider size="sm" label={spec.pill ? "Height" : "Radius"} value={Math.round(spec.pill ? v.h : v.r)} minValue={spec.pill ? 40 : 0} maxValue={spec.pill ? 84 : 60} onChange={(n) => take(spec.pill ? { h: n as number } : { r: n as number })} formatValue={(n) => `${n}px`} />
            <Slider size="sm" label="Width" value={Math.round(v.w)} minValue={Math.min(...spec.frames.map((f) => f.w)) - 20} maxValue={maxW - 110} onChange={(w) => take({ w: w as number })} formatValue={(n) => `${n}px`} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- page */

function Nav() {
  return (
    <div className="sticky top-3 z-40 px-3">
      <nav aria-label="Main" className="nest tile mx-auto flex h-14 max-w-[1180px] items-center gap-2 [--p:6px] [--r:28px] backdrop-blur-xl [background:color-mix(in_oklab,var(--surface)_82%,transparent)]">
        <A href="/lab/f" className="inner flex h-full items-center gap-2 px-3 text-[14.5px] font-semibold tracking-tight"><Mark className="size-6" />Senova UI</A>
        <div className="hidden h-full items-center md:flex">
          {[["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Themes", "/themes"], ["Docs", "/docs"]].map(([t, h]) => <A key={t} href={h} className="inner flex h-full items-center px-3.5 text-[13.5px] text-[var(--ink-2)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">{t}</A>)}
        </div>
        <div className="ml-auto flex h-full items-center gap-1.5">
          <A href="https://klyroe.ai" className="inner hidden h-full items-center gap-1.5 px-3.5 text-[13.5px] text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] sm:flex"><Sparkles className="size-3.5 text-[var(--crimson)]" />Build with Klyroe</A>
          <A href="/docs/installation" className="inner btn-crimson flex h-full items-center px-4 text-[13.5px] font-medium">Get started</A>
        </div>
      </nav>
    </div>
  )
}

const BENTO = [
  { slug: "command", t: "Command menu", cls: "md:col-span-7 md:row-span-2" },
  { slug: "activity-rings", t: "Activity rings", cls: "md:col-span-5" },
  { slug: "otp-field", t: "One-time code", cls: "md:col-span-5" },
  { slug: "combo-chart", t: "Charts", cls: "md:col-span-5" },
  { slug: "date-range-picker", t: "Date ranges", cls: "md:col-span-7" },
]

const TEMPLATES = [["template-daylight-crm", "Daylight CRM"], ["template-saas-dashboard", "Analytics"], ["template-project-management", "Projects"], ["template-booking-app", "Booking"]] as const

function Templates() {
  const [i, setI] = React.useState(0)
  return (
    <section aria-labelledby="bp-templates" className="mx-auto mt-40 max-w-[1180px] px-5">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="bp-templates" className="h max-w-[600px] text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02]">Or start from a finished app.</h2>
        <div role="tablist" aria-label="Templates" className="nest tile flex gap-1 [--p:4px] [--r:22px]">
          {TEMPLATES.map(([, t], k) => <button key={t} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={cn("inner h-9 px-3.5 text-[13px] transition", k === i ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]")}>{t}</button>)}
        </div>
      </div>
      <div className="nest tile mt-10 [--p:10px] [--r:34px]">
        <Screen key={TEMPLATES[i]![0]} slug={TEMPLATES[i]![0]} scale={0.6} interactive className="inner aspect-[16/9.4] bg-[var(--surface-2)] max-sm:aspect-[3/4]" />
      </div>
    </section>
  )
}

export default function Blueprint() {
  const cmd = "npx shadcn@latest add senova-ui/theme"
  return (
    <div className="bp min-h-screen overflow-x-clip pb-1">
      <style>{CSS}</style>
      <Nav />

      {/* Hero: the rule, stated and proved */}
      <header className="mx-auto grid max-w-[1180px] items-center gap-14 px-5 pt-[clamp(3.5rem,9vh,7rem)] lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="mono text-[13px] tracking-[0.08em] text-[var(--crimson)]">R = r + p</p>
          <h1 className="h mt-6 text-[clamp(3rem,6.4vw,5.6rem)] leading-[0.95]">Every curve<br />agrees.</h1>
          <p className="mt-7 max-w-[460px] text-[17px] leading-relaxed text-[var(--ink-2)]">
            Open-source React components, blocks and finished apps, drawn to one measured system. Change the size or the padding and the inside curve still follows the outside, at every scale.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <A href="/docs/installation" className="btn-crimson inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium">Get started <ArrowRight className="size-4" /></A>
            <A href="/components" className="inline-flex h-12 items-center rounded-full border border-[var(--line-2)] px-6 text-[15px] font-medium hover:bg-[var(--surface)]">Browse components</A>
          </div>
          <div className="nest mt-8 flex w-fit max-w-full items-center gap-2 border border-[var(--line)] bg-[var(--surface)] [--p:4px] [--r:22px]">
            <span className="mono truncate pl-3 text-[12.5px] text-[var(--ink-2)]"><span className="text-[var(--crimson)]">$</span> {cmd}</span>
            <CopyButton text={cmd} className="inner" />
          </div>
        </div>
        <Study />
      </header>

      {/* Specimen sheet */}
      <section aria-labelledby="bp-sheet" className="mx-auto mt-40 max-w-[1180px] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="bp-sheet" className="h max-w-[640px] text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02]">One rule, everywhere a shape sits inside another.</h2>
          <p className="max-w-[360px] text-[15px] leading-relaxed text-[var(--ink-2)]">Fields, cards, controls, devices, notices and dialogs. Each one below keeps resizing; the curves never fall out of step.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPECS.map((s) => {
            const w = Math.max(...s.frames.map((f) => f.w)) + 110, h = Math.max(...s.frames.map((f) => f.h)) + 70
            return (
              <figure key={s.id} className="nest tile [--p:6px] [--r:28px]">
                <div className="inner grid-bg relative grid h-[340px] place-items-center overflow-hidden bg-[var(--surface-2)] px-3 [grid-template-columns:minmax(0,1fr)]">
                  <FitBox width={w} height={h} maxHeight={320}><Specimen spec={s} dims={false} /></FitBox>
                </div>
                <figcaption className="flex items-baseline justify-between gap-3 px-3 pb-2 pt-3.5">
                  <span className="text-[14px] font-medium">{s.name}</span>
                  <span className="mono text-[11.5px] text-[var(--ink-3)]">r = R − p</span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </section>

      {/* The other rules: details nobody names, everybody feels */}
      <section aria-labelledby="bp-rules" className="mx-auto mt-40 max-w-[1180px] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="bp-rules" className="h max-w-[640px] text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02]">{RULE_COUNT} details you feel before you notice them.</h2>
          <p className="max-w-[360px] text-[15px] leading-relaxed text-[var(--ink-2)]">Each card flips between without and with. Press one to hold it. Every part in the library follows all of them, and a test checks every page.</p>
        </div>
        <RulesSheet />
      </section>

      {/* Live parts, each framed by the rule; hover shows the plan */}
      <section aria-labelledby="bp-parts" className="mx-auto mt-40 max-w-[1180px] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="bp-parts" className="h max-w-[560px] text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02]">The real parts, running.</h2>
          <p className="max-w-[340px] text-[15px] leading-relaxed text-[var(--ink-2)]">Click, type, drag. Point at a tile to see the frame it is drawn on.</p>
        </div>
        <div className="mt-14 grid gap-4 md:auto-rows-[300px] md:grid-cols-12">
          {BENTO.map((b) => (
            <article key={b.slug} className={cn("reveal-plan nest tile relative flex flex-col [--p:8px] [--r:28px] max-md:h-[360px]", b.cls)}>
              <Plan dims={false} />
              <div className="inner relative min-h-0 flex-1 overflow-hidden bg-[var(--surface-2)]"><Live slug={b.slug} className="size-full p-4" minScale={0.6} /></div>
              <div className="flex items-center justify-between gap-4 pl-3 pt-2">
                <h3 className="text-[14px] font-medium">{b.t}</h3>
                <A href={`/components/${b.slug}`} aria-label={`Open ${b.t}`} className="inner grid size-9 place-items-center bg-[var(--surface-2)] text-[var(--ink-2)] transition hover:text-[var(--crimson)]"><ArrowUpRight className="size-3.5" /></A>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Klyroe */}
      <section aria-labelledby="bp-klyroe" className="mx-auto mt-40 max-w-[1180px] px-5">
        <div className="nest tile [--p:10px] [--r:36px]">
          <div className="inner grid-bg relative overflow-hidden bg-[var(--surface-2)] px-6 py-16 text-center sm:px-12">
            <p className="mono text-[11.5px] uppercase tracking-[0.16em] text-[var(--crimson)]">Klyroe</p>
            <h2 id="bp-klyroe" className="h mx-auto mt-5 max-w-[720px] text-[clamp(2.2rem,4.8vw,4rem)] leading-[1]">Describe the site you want. Klyroe builds it.</h2>
            <p className="mx-auto mt-5 max-w-[520px] text-[16px] leading-relaxed text-[var(--ink-2)]">Klyroe, the AI assistant from Senova Systems, builds websites and apps from a sentence, using these parts.</p>
            <A href="https://klyroe.ai" className="nest tile mx-auto mt-10 flex h-[64px] w-full max-w-[600px] items-center gap-3 text-left [--p:7px] [--r:32px]">
              <Sparkles className="ml-3 size-4 shrink-0 text-[var(--crimson)]" />
              <span className="flex-1 truncate text-[15px] text-[var(--ink-3)]">A booking site for my dental clinic, calm and bright…</span>
              <span className="inner btn-crimson flex h-full items-center gap-1.5 px-5 text-[14px] font-medium">Build it <ArrowRight className="size-4" /></span>
            </A>
          </div>
        </div>
      </section>

      <Templates />

      {/* Numbers */}
      <section aria-label="In the library" className="mx-auto mt-40 max-w-[1180px] px-5">
        <div className="nest tile grid grid-cols-2 gap-[var(--p)] [--p:6px] [--r:28px] md:grid-cols-4">
          {[[COUNTS.components, "Components"], [COUNTS.blocks, "Blocks"], [COUNTS.templates, "Templates"], [COUNTS.icons, "Animated icons"]].map(([n, t]) => (
            <div key={t} className="inner bg-[var(--surface-2)] p-7">
              <div className="h text-[clamp(2.4rem,4vw,3.4rem)] leading-none tabular-nums">{n}</div>
              <div className="mt-3 text-[13.5px] text-[var(--ink-3)]">{t}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Close */}
      <section className="mx-auto mt-40 max-w-[1180px] px-5 text-center">
        <h2 className="h mx-auto max-w-[760px] text-[clamp(2.6rem,6vw,5rem)] leading-[0.98]">Measured once. Right at every size.</h2>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <A href="/docs/installation" className="btn-crimson inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium">Get started <ArrowRight className="size-4" /></A>
          <A href="https://klyroe.ai" className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--line-2)] px-6 text-[15px] font-medium hover:bg-[var(--surface)]"><Sparkles className="size-4 text-[var(--crimson)]" />Build with Klyroe</A>
        </div>
      </section>

      <footer className="mx-auto mt-32 max-w-[1180px] px-5 pb-8">
        <div className="nest tile grid gap-10 px-4 py-8 text-[13px] text-[var(--ink-2)] [--p:8px] [--r:28px] sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2"><A href="/lab/f" className="flex items-center gap-2 text-[14.5px] font-semibold text-[var(--ink)]"><Mark className="size-6" />Senova UI</A><p className="mt-4">MIT licensed. © 2026 Senova Systems LLC.</p></div>
          {[["Library", [["Components", "/components"], ["Blocks", "/blocks"], ["Templates", "/templates"], ["Icons", "/icons"]]], ["Guides", [["Installation", "/docs/installation"], ["Themes", "/themes"], ["For agents", "/agents"]]], ["Senova", [["Klyroe", "https://klyroe.ai"], ["Licence", "/docs"]]]].map(([h, ls]) => (
            <div key={h as string}><p className="font-medium text-[var(--ink)]">{h as string}</p><ul className="mt-4 space-y-2.5">{(ls as string[][]).map(([t, href]) => <li key={t}><A href={href!} className="hover:text-[var(--ink)]">{t}</A></li>)}</ul></div>
          ))}
        </div>
      </footer>
    </div>
  )
}
