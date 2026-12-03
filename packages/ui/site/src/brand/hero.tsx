// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/hero.tsx, the /studio hero). Next.js pieces are swapped for the
// docs site's router; the quote button is inlined as BrandButton (same classes as the site's QuoteButton).

import * as React from "react"
import { ArrowRight, ArrowUpRight, Move } from "@/components/ui/icons"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

import { cn } from "@/lib/utils"
import { icons } from "@/components/ui/icons"
import { components, blocks } from "@site/registry"
import { A } from "@site/router"
import { ChatCard, TasksCard } from "@site/brand/hero-cards"
import { HeroBackdrop } from "@site/brand/hero-backdrop"

// Live counts, so the hero never drifts from the catalogue.
const COUNTS = {
  components: components.filter((c) => c.meta.category !== "Hooks").length,
  blocks: blocks.length,
  icons: Object.keys(icons).length,
}

// The /studio page's one big moment (it presents Senova UI, the open-source
// component library): the brand-ribbon backdrop, a plain-English headline
// that says what it is, two clear next steps, and the SENOVA
// wordmark as a brand band that reacts to the cursor. Two working cards float
// in the corners on wide screens only (phones and tablets get a clean hero).
// More widgets (StatCard, CalendarCard, LoginCard, SettingsCard, TeamCard,
// BarsCard) live in hero-cards.tsx if you want to swap one in.
const cards = [
  { Card: TasksCard, pos: "right-0 top-[6%] origin-top-right", rotate: 3, depth: 22, side: 1 },
  { Card: ChatCard, pos: "left-0 bottom-[4%] origin-bottom-left", rotate: -3, depth: 16, side: -1 },
]

const ease = [0.16, 1, 0.3, 1] as const

// The most recently dragged card stacks on top.
let topZ = 1

function FloatingCard({
  children,
  rotate,
  depth,
  side,
  index,
  pointerX,
  pointerY,
  exit,
  stage,
}: {
  children: React.ReactNode
  rotate: number
  depth: number
  side: number
  index: number
  pointerX: MotionValue<number>
  pointerY: MotionValue<number>
  exit: MotionValue<number>
  stage: React.RefObject<HTMLDivElement | null>
}) {
  // Mouse parallax, plus a drift upward as the hero scrolls away (deeper cards move more).
  const x = useTransform(pointerX, (v) => v * depth)
  const y = useTransform([pointerY, exit], ([v, p]: number[]) => v * depth - p * depth * 6)
  const [z, setZ] = React.useState(0)

  return (
    <motion.div style={{ x, y, zIndex: z }}>
      {/* Idle float, on its own layer so it never fights the drag. */}
      <motion.div
        animate={{ y: [0, -7, 0], rotate: [0, side * 0.6, 0] }}
        transition={{ duration: 6 + index * 0.8, repeat: Infinity, ease: "easeInOut", delay: 2 + index * 0.35 }}
      >
        <motion.div
          drag
          dragConstraints={stage}
          dragElastic={0.2}
          dragMomentum={false}
          onDragStart={() => setZ(++topZ)}
          initial={{ opacity: 0, x: side * 60, y: 40, rotate: rotate + side * 8, scale: 0.9 }}
          // The entrance delay lives on `animate` only, so hover and drag respond immediately.
          animate={{
            opacity: 1,
            x: 0,
            y: 0,
            rotate,
            scale: 1,
            transition: {
              type: "spring",
              stiffness: 90,
              damping: 15,
              delay: 1 + index * 0.12,
              opacity: { duration: 0.4, delay: 1 + index * 0.12 },
            },
          }}
          whileHover={{ rotate: 0, scale: 1.03 }}
          whileDrag={{ scale: 1.06, rotate: 0, cursor: "grabbing" }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="group relative cursor-grab touch-pan-y"
        >
          <span className="pointer-events-none absolute -top-2.5 -right-2.5 z-10 grid size-6 place-items-center rounded-full bg-ink text-site opacity-0 shadow transition-opacity group-hover:opacity-100">
            <Move className="size-3" strokeWidth={2} />
          </span>
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

const WORD = "Senova"

// One wordmark letter. It thins and narrows as the cursor comes close, using
// the display font's weight and width axes. Each letter shows its own slice of
// one brand gradient, so the word reads as a single ribbon of colour.
function Letter({
  char,
  index,
  mouseX,
  mouseY,
}: {
  char: string
  index: number
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const closeness = useTransform(() => {
    const x = mouseX.get()
    const y = mouseY.get()
    const el = ref.current
    if (!el || x < -1000) return 0
    const rect = el.getBoundingClientRect()
    const distance = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2))
    return Math.max(0, 1 - distance / 300)
  })
  const t = useSpring(closeness, { stiffness: 180, damping: 22 })
  const weight = useTransform(t, [0, 1], [800, 340])
  const width = useTransform(t, [0, 1], [100, 80])
  const fontVariationSettings = useMotionTemplate`"wght" ${weight}, "wdth" ${width}`
  const slice = `${(index / (WORD.length - 1)) * 100}% 50%`

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      className="inline-block"
      initial={{ y: "105%" }}
      animate={{ y: 0 }}
      transition={{ duration: 1.1, ease, delay: 0.5 + index * 0.05 }}
    >
      <motion.span
        className="text-brand-gradient inline-block bg-[length:600%_100%] pb-[0.04em]"
        style={{ fontVariationSettings, backgroundPosition: slice }}
      >
        {char}
      </motion.span>
    </motion.span>
  )
}

const wordmarkFade = "linear-gradient(to bottom, #000 15%, rgb(0 0 0 / 0.25) 100%)"

function Wordmark({ mouseX, mouseY }: { mouseX: MotionValue<number>; mouseY: MotionValue<number> }) {
  return (
    <div
      aria-hidden="true"
      className="flex justify-center overflow-hidden font-display text-[clamp(3.5rem,min(14vw,17svh),12rem)] leading-[0.82] font-extrabold tracking-[-0.055em] uppercase select-none"
      // Fades out towards its foot so the brand band melts into the page.
      style={{ maskImage: wordmarkFade, WebkitMaskImage: wordmarkFade }}
    >
      {WORD.split("").map((char, index) => (
        <Letter key={index} char={char} index={index} mouseX={mouseX} mouseY={mouseY} />
      ))}
    </div>
  )
}

// Pulls gently toward the cursor while hovered.
function Magnetic({ children, strength = 0.22 }: { children: React.ReactNode; strength?: number }) {
  const x = useSpring(0, { stiffness: 260, damping: 18 })
  const y = useSpring(0, { stiffness: 260, damping: 18 })
  return (
    <motion.div
      style={{ x, y }}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return
        const rect = event.currentTarget.getBoundingClientRect()
        x.set((event.clientX - rect.left - rect.width / 2) * strength)
        y.set((event.clientY - rect.top - rect.height / 2) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

// The headline copy rises in with a CSS animation (.hero-card-in), so it runs
// from the server-rendered HTML without waiting for hydration: the headline is
// the page's largest paint and shouldn't sit invisible until JS loads.
const rise = (ms: number) => ({ style: { "--delay": `${ms}ms` } as React.CSSProperties })

// The headline rises word by word (CSS .snv-word, also before hydration).
// The gradient phrase is split too, each word showing its own slice of one
// gradient (size/position from its character offset) so it still reads as
// one continuous sweep of colour. For "agent already knows" (19 characters
// with spaces): size = 19 / word length, position = word offset / (19 - word
// length), so agent 380% at 0%, already 271% at 6/12, knows 380% at 14/14.
const LEAD = ["The", "UI", "library", "your"]
const ACCENT = [
  { text: "agent", size: "380% 100%", position: "0% 50%" },
  { text: "already", size: "271% 100%", position: "50% 50%" },
  { text: "knows", size: "380% 100%", position: "100% 50%" },
]

function HeadlineWords() {
  const delay = (index: number) => ({ "--delay": `${80 + index * 55}ms` }) as React.CSSProperties
  return (
    <>
      {LEAD.map((text, index) => (
        <React.Fragment key={text}>
          <span className="snv-word" style={delay(index)}>
            {text}
          </span>{" "}
        </React.Fragment>
      ))}
      {ACCENT.map(({ text, size, position }, index) => (
        <React.Fragment key={text}>
          {index > 0 && " "}
          <span
            className={cn("snv-word text-brand-gradient", index === ACCENT.length - 1 && "pr-[0.04em]")}
            style={{ ...delay(LEAD.length + index), backgroundSize: size, backgroundPosition: position }}
          >
            {text}
          </span>
        </React.Fragment>
      ))}
    </>
  )
}

const arrowSwap = "size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
const focusRing =
  "focus-visible:ring-2 focus-visible:ring-scribble-blue focus-visible:ring-offset-2 focus-visible:ring-offset-site focus-visible:outline-none"

/** The site's one primary call to action: the brand gradient pill with a white arrow chip that swaps on hover. */
function BrandButton({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <A
      href={href}
      className={cn(
        "group inline-flex items-center justify-between gap-3 rounded-full bg-brand-gradient py-1.5 pr-1.5 pl-6 text-[15px] font-medium text-white shadow-[0_12px_30px_-12px_rgb(59_91_255/0.6)] transition-transform duration-200 active:scale-[0.97]",
        focusRing,
        className
      )}
    >
      {children}
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-[var(--brand-navy)]">
        <ArrowUpRight aria-hidden="true" strokeWidth={2} className={cn(arrowSwap, "group-hover:translate-x-6 group-hover:-translate-y-6")} />
        <ArrowUpRight aria-hidden="true" strokeWidth={2} className={cn(arrowSwap, "absolute -translate-x-6 translate-y-6 group-hover:translate-x-0 group-hover:translate-y-0")} />
      </span>
    </A>
  )
}

function Actions() {
  return (
    <div className="hero-card-in mt-9 flex flex-col items-center gap-3" {...rise(420)}>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
        <Magnetic>
          <BrandButton href="/docs/installation" className="btn-brand">
            Get started
          </BrandButton>
        </Magnetic>
        <A
          href="/components"
          className="group inline-flex items-center gap-2 rounded-full border border-hairline bg-site/60 px-5 py-3 text-[15px] font-medium backdrop-blur-sm transition-colors hover:border-ink/25 focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:outline-none"
        >
          Browse components
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
        </A>
      </div>
      <p className="font-hand text-xl leading-none text-ink-muted">free and MIT licensed. copy it, own it.</p>
    </div>
  )
}

const STACK = ["React Aria", "Tailwind CSS v4", "shadcn CLI", "MCP server", "MIT"]

/** Under the wordmark: the one command to start, what it's built on, and live counts. Replaces a tagline with proof. */
function ProofRow() {
  const cmd = "npx shadcn@latest add senova-ui/theme"
  const full = `npx shadcn@latest add ${typeof window === "undefined" ? "" : location.origin}${import.meta.env.BASE_URL}r/theme.json`
  const [copied, setCopied] = React.useState(false)
  return (
    <div className="hero-card-in flex flex-col gap-4 pt-[min(1.25rem,2svh)] pb-[min(2.25rem,4svh)] lg:flex-row lg:items-center lg:justify-between" {...rise(560)}>
      <button
        type="button"
        onClick={() => { navigator.clipboard?.writeText(full).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600) }}
        className="group flex w-full max-w-md items-center gap-3 rounded-full border border-hairline bg-site/70 py-2 pr-2 pl-4 text-left [font-family:'Geist_Mono',ui-monospace,Menlo,monospace] text-[13px] backdrop-blur-sm transition-colors hover:border-ink/25 focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:outline-none"
        aria-label={copied ? "Copied install command" : `Copy install command: ${full}`}
      >
        <span className="text-brand-cobalt">$</span>
        <span className="flex-1 truncate">{cmd}</span>
        <span className="rounded-full bg-ink/5 px-2.5 py-1 font-sans text-xs font-medium text-ink-muted group-hover:text-ink">{copied ? "Copied" : "Copy"}</span>
      </button>
      <ul aria-label="Built on" className="hidden flex-wrap sm:flex items-center gap-x-1 gap-y-2 text-[13px] text-ink-muted">
        {STACK.map((t, i) => (
          <li key={t} className="flex items-center gap-1">
            {i ? <span aria-hidden className="mx-1.5 size-1 rounded-full bg-ink/20" /> : null}{t}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-6">
      <dl className="flex items-center gap-6 text-ink">
        {([[COUNTS.components, "components"], [COUNTS.blocks, "blocks"], [COUNTS.icons, "icons"]] as const).map(([n, l]) => (
          <div key={l} className="flex items-baseline gap-1.5"><dt className="sr-only">{l}</dt><dd className="font-display text-2xl font-semibold tracking-tight tabular-nums">{n}</dd><span aria-hidden className="text-xs text-ink-muted">{l}</span></div>
        ))}
      </dl>
        <a href="#parts" className="group hidden items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-ink xl:inline-flex">
          What&apos;s inside<ArrowRight className="size-3.5 rotate-90 transition-transform group-hover:translate-y-0.5" strokeWidth={2} />
        </a>
      </div>
    </div>
  )
}

export function Hero() {
  const section = React.useRef<HTMLElement>(null)
  const stage = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  // Normalised pointer position (-0.5..0.5) for card parallax.
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const pointerX = useSpring(rawX, { stiffness: 80, damping: 20 })
  const pointerY = useSpring(rawY, { stiffness: 80, damping: 20 })
  // Viewport position for the wordmark's cursor reaction.
  const clientX = useMotionValue(-9999)
  const clientY = useMotionValue(-9999)

  // As the hero scrolls away, the copy sinks and fades and the cards lift off.
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] })
  const exit = useTransform(scrollYProgress, (p) => (reduce ? 0 : p))
  const contentY = useTransform(exit, [0, 1], [0, 110])
  const contentOpacity = useTransform(exit, [0, 0.55], [1, 0])

  function onPointerMove(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return
    const rect = event.currentTarget.getBoundingClientRect()
    rawX.set((event.clientX - rect.left) / rect.width - 0.5)
    rawY.set((event.clientY - rect.top) / rect.height - 0.5)
    clientX.set(event.clientX)
    clientY.set(event.clientY)
  }

  function onPointerLeave() {
    rawX.set(0)
    rawY.set(0)
    clientX.set(-9999)
    clientY.set(-9999)
  }

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      // The nav floats over the top of the hero, so the backdrop reaches up under it.
      // Exactly one screen tall (content scales with svh), so at 100% zoom the
      // headline, buttons and wordmark all sit above the fold.
      className="site-brand relative -mt-24 flex min-h-svh flex-col overflow-x-clip pt-24"
      // Hand-off target for the homepage intro (src/site/intro): while it plays,
      // the entrances below wait for its curtain and the backdrop fades up.
      data-snv-hero=""
    >
      <HeroBackdrop />

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 sm:px-8">
        <div ref={stage} className="relative flex flex-1 items-center justify-center py-[3svh]">
          <motion.div className="relative z-[1] flex max-w-5xl flex-col items-center text-center" style={{ y: contentY, opacity: contentOpacity }}>
            <h1
              id="hero-title"
              className="font-display text-[clamp(2.4rem,min(7.2vw,9.5svh),5.6rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance"
            >
              <HeadlineWords />
            </h1>

            <p
              {...rise(260)}
              className="hero-card-in hero-lead mt-[min(1.75rem,3svh)] max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg md:text-xl"
            >
              {COUNTS.components} open-source React components, {COUNTS.blocks} blocks and {COUNTS.icons} animated icons, built on react-aria and
              Tailwind CSS v4. Install with the shadcn CLI, keep the source, and let your coding agent find the
              right part.
            </p>

            <Actions />
          </motion.div>

          {cards.map(({ Card, pos, rotate, depth, side }, index) => (
            <div key={index} className={cn("absolute hidden scale-[0.8] xl:block 2xl:scale-90", pos)}>
              <FloatingCard
                rotate={rotate}
                depth={depth}
                side={side}
                index={index}
                pointerX={pointerX}
                pointerY={pointerY}
                exit={exit}
                stage={stage}
              >
                <Card />
              </FloatingCard>
            </div>
          ))}
        </div>

        <Wordmark mouseX={clientX} mouseY={clientY} />

        <ProofRow />
        <div className="brand-hairline" />
      </div>
    </section>
  )
}
