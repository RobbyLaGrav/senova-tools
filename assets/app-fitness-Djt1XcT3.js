var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { UNSAFE_PortalProvider } from "react-aria"
import { Button as AriaButton, CheckboxButton, CheckboxField, Dialog, Heading, Modal, ModalOverlay, RadioButton, RadioField, RadioGroup } from "react-aria-components"
import {
  Activity, Award, Bell, BookOpen, Check, ChevronLeft, ChevronRight, Clock, Droplet, Dumbbell, Flame, Footprints, HeartPulse, Moon, Pause, Play,
  Plus, Runner, Settings, Smartphone, SkipForward, Timer, TrendingUp, Trophy, User, X, Yoga, Zap,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { ActivityRings } from "@/components/ui/activity-rings"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { BarChart } from "@/components/ui/bar-chart"
import { BottomNav } from "@/components/ui/bottom-nav"
import { CheckboxIndicator } from "@/components/ui/checkbox"
import { DeviceFrame } from "@/components/ui/device-frame"
import { LineChart } from "@/components/ui/line-chart"
import { ProgressCircle } from "@/components/ui/progress-circle"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SheetKeyframes } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Sparkline } from "@/components/ui/sparkline"
import { Switch } from "@/components/ui/switch"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mobile app: habit and fitness tracker",
  description: "A native-feeling phone app for daily habits and workouts: activity rings that fill as you tick habits, streaks, a workout library with detail screens, an active workout with a running timer, a set and rep logger and a rest countdown, Finish that saves to history, weekly charts with personal bests, and goals as sliders. Tab bar, pushed screens, sheets, large titles and 44px tap targets. Shown in a device frame beside a short explanation, and full-bleed on a real phone.",
  category: "Mobile apps",
  tags: ["mobile app", "ios", "fitness", "habits", "workout", "activity rings", "streak", "timer", "rest timer", "charts", "goals", "tab bar", "device frame"],
  agent: "Use as the start of a fitness, habit or wellness app. Replace HABITS (each adds to a ring), WORKOUTS (exercises with sets, reps and weight, or timed holds), WEEK and BESTS. Rings are derived from habits, finished workouts and the goals in Profile, so changing a goal slider re-scales the rings at once. The active workout keeps its start time, pauses and logged sets in useFitApp, so leaving the screen or switching tabs keeps it running. Wire Finish to your API. Below 640px the device frame is dropped and the app fills the screen.",
  height: 900,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const USER = { name: "Maya Okafor", since: "March 2025" }

type RingKey = "move" | "exercise" | "habits"
type Habit = { id: string; name: string; detail: string; icon: React.ComponentType<{ className?: string }>; done: boolean; streak: number; move?: number; exercise?: number }
const HABITS: Habit[] = [
  { id: "walk", name: "Morning walk", detail: "20 min · +110 kcal", icon: Footprints, done: true, streak: 12, move: 110, exercise: 20 },
  { id: "water", name: "Drink 8 glasses", detail: "Water through the day", icon: Droplet, done: false, streak: 5 },
  { id: "stretch", name: "Stretch", detail: "10 min · +10 exercise min", icon: Yoga, done: false, streak: 3, move: 35, exercise: 10 },
  { id: "read", name: "Read 20 pages", detail: "Before bed", icon: BookOpen, done: true, streak: 21 },
  { id: "screens", name: "No phone first hour", detail: "After waking up", icon: Smartphone, done: false, streak: 0 },
  { id: "sleep", name: "Lights out by 11", detail: "Last night", icon: Moon, done: false, streak: 2 },
]
const BASE = { move: 240, exercise: 6 }

type Exercise = { name: string; sets: number; reps: number; weight: number; unit: "reps" | "sec"; rest: number }
type Workout = { id: string; name: string; kind: "Strength" | "Cardio" | "Mobility"; minutes: number; kcal: number; level: string; icon: React.ComponentType<{ className?: string }>; blurb: string; exercises: Exercise[] }
const WORKOUTS: Workout[] = [
  {
    id: "full", name: "Full body strength", kind: "Strength", minutes: 40, kcal: 290, level: "Intermediate", icon: Dumbbell, blurb: "Four compound moves with dumbbells. Leave one or two reps in the tank on every set.",
    exercises: [
      { name: "Goblet squat", sets: 3, reps: 10, weight: 20, unit: "reps", rest: 60 },
      { name: "Push-up", sets: 3, reps: 12, weight: 0, unit: "reps", rest: 45 },
      { name: "Bent-over row", sets: 3, reps: 10, weight: 16, unit: "reps", rest: 60 },
      { name: "Plank", sets: 2, reps: 45, weight: 0, unit: "sec", rest: 30 },
    ],
  },
  {
    id: "push", name: "Upper body push", kind: "Strength", minutes: 30, kcal: 210, level: "Intermediate", icon: Zap, blurb: "Chest, shoulders and triceps. Slow on the way down.",
    exercises: [
      { name: "Dumbbell bench press", sets: 4, reps: 8, weight: 18, unit: "reps", rest: 75 },
      { name: "Overhead press", sets: 3, reps: 8, weight: 12, unit: "reps", rest: 60 },
      { name: "Triceps dip", sets: 3, reps: 10, weight: 0, unit: "reps", rest: 45 },
    ],
  },
  {
    id: "intervals", name: "Interval run", kind: "Cardio", minutes: 24, kcal: 260, level: "All levels", icon: Runner, blurb: "Warm up, then one minute hard and ninety seconds easy, six times.",
    exercises: [
      { name: "Easy warm-up jog", sets: 1, reps: 300, weight: 0, unit: "sec", rest: 0 },
      { name: "Hard interval", sets: 6, reps: 60, weight: 0, unit: "sec", rest: 90 },
      { name: "Cool-down walk", sets: 1, reps: 180, weight: 0, unit: "sec", rest: 0 },
    ],
  },
  {
    id: "mobility", name: "Morning mobility", kind: "Mobility", minutes: 12, kcal: 45, level: "Beginner", icon: Yoga, blurb: "Open the hips and upper back before your day starts.",
    exercises: [
      { name: "Cat-cow", sets: 1, reps: 60, weight: 0, unit: "sec", rest: 10 },
      { name: "World's greatest stretch", sets: 2, reps: 5, weight: 0, unit: "reps", rest: 15 },
      { name: "Thoracic rotation", sets: 2, reps: 8, weight: 0, unit: "reps", rest: 15 },
    ],
  },
]

const WEEK = [
  { day: "Mon", minutes: 34, kcal: 520 }, { day: "Tue", minutes: 18, kcal: 410 }, { day: "Wed", minutes: 46, kcal: 610 },
  { day: "Thu", minutes: 0, kcal: 330 }, { day: "Fri", minutes: 28, kcal: 480 }, { day: "Sat", minutes: 52, kcal: 690 },
]
const MONTH = [
  { week: "Nov 2", minutes: 142 }, { week: "Nov 9", minutes: 168 }, { week: "Nov 16", minutes: 131 }, { week: "Nov 23", minutes: 178 },
]
const BESTS = [
  { id: "squat", label: "Goblet squat", value: "24 kg × 10", when: "Nov 26", trend: [16, 16, 18, 18, 20, 22, 24], icon: Dumbbell },
  { id: "run", label: "Fastest 5 km", value: "24:18", when: "Nov 21", trend: [27.5, 27, 26.2, 25.8, 25.1, 24.6, 24.3], icon: Runner },
  { id: "plank", label: "Longest plank", value: "2:30", when: "Nov 14", trend: [60, 75, 90, 95, 110, 130, 150], icon: Timer },
  { id: "streak", label: "Longest streak", value: "21 days", when: "Reading", trend: [4, 7, 9, 12, 15, 18, 21], icon: Flame },
]

type Session = { id: string; workout: string; name: string; when: string; seconds: number; sets: number; volume: number; kcal: number }
const HISTORY: Session[] = [
  { id: "h3", workout: "full", name: "Full body strength", when: "Sat, Nov 28", seconds: 2470, sets: 11, volume: 1860, kcal: 300 },
  { id: "h2", workout: "intervals", name: "Interval run", when: "Fri, Nov 27", seconds: 1520, sets: 8, volume: 0, kcal: 265 },
  { id: "h1", workout: "push", name: "Upper body push", when: "Wed, Nov 25", seconds: 1890, sets: 10, volume: 1420, kcal: 220 },
]

const HABIT_ICONS = [
  { id: "drop", icon: Droplet }, { id: "book", icon: BookOpen }, { id: "walk", icon: Footprints }, { id: "yoga", icon: Yoga }, { id: "moon", icon: Moon }, { id: "heart", icon: HeartPulse },
] as const

/* ---------------------------------------------------------------- helpers */

const clock = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, "0")}\`
const workoutOf = (id: string) => WORKOUTS.find((w) => w.id === id)!
const RING_COLORS: Record<RingKey, string> = { move: "var(--color-chart-1)", exercise: "var(--color-success)", habits: "var(--color-info)" }

function useIsPhone() {
  const [phone, setPhone] = React.useState(false)
  React.useEffect(() => {
    const mq = matchMedia("(max-width: 639px)")
    const on = () => setPhone(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return phone
}

/* ---------------------------------------------------------------- state */

type TabId = "today" | "workouts" | "progress" | "profile"
type ScreenRef = { id: "root" } | { id: "workout"; workout: string } | { id: "active" } | { id: "summary"; session: string } | { id: "session"; session: string }
const ROOT: ScreenRef = { id: "root" }

type SetLog = { reps: number; weight: number; done: boolean }
type Active = { workout: string; startedAt: number; pausedAt: number | null; pausedMs: number; ex: number; logs: SetLog[][]; restEnd: number | null; restTotal: number }

function useFitApp() {
  const [tab, setTab] = React.useState<TabId>("today")
  const [stacks, setStacks] = React.useState<Record<TabId, ScreenRef[]>>({ today: [ROOT], workouts: [ROOT], progress: [ROOT], profile: [ROOT] })
  const [dir, setDir] = React.useState<"push" | "pop" | "none">("none")
  const [habits, setHabits] = React.useState(HABITS)
  const [goals, setGoals] = React.useState({ move: 500, exercise: 30, habits: 5, workouts: 4 })
  const [history, setHistory] = React.useState(HISTORY)
  const [active, setActive] = React.useState<Active | null>(null)
  const [now, setNow] = React.useState(0)
  const [prefs, setPrefs] = React.useState({ reminders: true, restSound: true, health: false, units: "kg" as "kg" | "lb" })
  const seq = React.useRef(10)

  // Tick while a workout runs, so the timer and the rest countdown really move.
  React.useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [active])
  // When a rest ends, clear it and nudge.
  React.useEffect(() => {
    if (active?.restEnd && now >= active.restEnd) {
      setActive((a) => (a ? { ...a, restEnd: null } : a))
      toast("Rest over", { description: "Next set when you're ready.", timeout: 2500 })
    }
  }, [now, active?.restEnd])

  const stack = stacks[tab]
  const screen = stack[stack.length - 1]!
  const push = (s: ScreenRef) => { setDir("push"); setStacks((all) => ({ ...all, [tab]: [...all[tab], s] })) }
  const pop = () => { setDir("pop"); setStacks((all) => ({ ...all, [tab]: all[tab].length > 1 ? all[tab].slice(0, -1) : all[tab] })) }
  const goto = (t: TabId, path: ScreenRef[]) => { setDir("push"); setStacks((all) => ({ ...all, [t]: [ROOT, ...path] })); setTab(t) }
  const selectTab = (t: TabId) => { setDir("none"); if (t === tab) setStacks((all) => ({ ...all, [t]: [ROOT] })); else setTab(t) }

  const todaySessions = history.filter((h) => h.when === "Today")
  const habitsDone = habits.filter((h) => h.done)
  const rings = {
    move: BASE.move + habitsDone.reduce((n, h) => n + (h.move ?? 0), 0) + todaySessions.reduce((n, s) => n + s.kcal, 0),
    exercise: BASE.exercise + habitsDone.reduce((n, h) => n + (h.exercise ?? 0), 0) + todaySessions.reduce((n, s) => n + Math.round(s.seconds / 60), 0),
    habits: habitsDone.length,
  }

  const toggleHabit = (id: string, done: boolean) => {
    setHabits((list) => list.map((h) => (h.id === id ? { ...h, done, streak: Math.max(0, h.streak + (done ? 1 : -1)) } : h)))
    const h = habits.find((x) => x.id === id)!
    if (done && habitsDone.length + 1 === goals.habits) toast.success("Habit goal met", { description: \`\${goals.habits} of \${goals.habits} today. Your ring is closed.\` })
    else if (done && h.streak + 1 >= 7 && (h.streak + 1) % 7 === 0) toast.success(\`\${h.streak + 1}-day streak\`, { description: \`\${h.name}, \${(h.streak + 1) / 7} \${(h.streak + 1) / 7 === 1 ? "week" : "weeks"} running.\` })
  }
  const addHabit = (name: string, icon: React.ComponentType<{ className?: string }>) => {
    setHabits((list) => [...list, { id: \`h\${seq.current++}\`, name, detail: "New habit", icon, done: false, streak: 0 }])
    toast.success("Habit added", { description: \`\${name} is on today's list.\` })
  }

  const start = (id: string) => {
    const w = workoutOf(id)
    if (active && active.workout !== id) toast("Switched workouts", { description: \`\${workoutOf(active.workout).name} was discarded.\` })
    if (!active || active.workout !== id) setActive({ workout: id, startedAt: Date.now(), pausedAt: null, pausedMs: 0, ex: 0, logs: w.exercises.map((e) => Array.from({ length: e.sets }, () => ({ reps: e.reps, weight: e.weight, done: false }))), restEnd: null, restTotal: 0 })
    setDir("push")
    setStacks((all) => ({ ...all, workouts: [ROOT, { id: "workout", workout: id }, { id: "active" }] }))
    setTab("workouts")
  }
  const elapsed = active ? Math.max(0, ((active.pausedAt ?? now) - active.startedAt - active.pausedMs) / 1000) : 0
  const togglePause = () => setActive((a) => {
    if (!a) return a
    const t = Date.now()
    return a.pausedAt ? { ...a, pausedAt: null, pausedMs: a.pausedMs + (t - a.pausedAt), restEnd: a.restEnd ? a.restEnd + (t - a.pausedAt) : null } : { ...a, pausedAt: t }
  })
  const patchSet = (ex: number, i: number, fn: (s: SetLog) => SetLog) => setActive((a) => (a ? { ...a, logs: a.logs.map((sets, e) => (e === ex ? sets.map((s, j) => (j === i ? fn(s) : s)) : sets)) } : a))
  const logSet = (ex: number, i: number) => {
    if (!active) return
    const wasDone = active.logs[ex]![i]!.done
    patchSet(ex, i, (s) => ({ ...s, done: !s.done }))
    const rest = workoutOf(active.workout).exercises[ex]!.rest
    if (!wasDone && rest > 0) setActive((a) => (a ? { ...a, restEnd: Date.now() + rest * 1000, restTotal: rest } : a))
  }
  const setEx = (ex: number) => setActive((a) => (a ? { ...a, ex } : a))
  const skipRest = () => setActive((a) => (a ? { ...a, restEnd: null } : a))
  const addRest = () => setActive((a) => (a && a.restEnd ? { ...a, restEnd: a.restEnd + 15000, restTotal: a.restTotal + 15 } : a))
  const finish = () => {
    if (!active) return
    const w = workoutOf(active.workout)
    const sets = active.logs.flat().filter((s) => s.done)
    const seconds = Math.max(60, Math.round(elapsed))
    const session: Session = {
      id: \`s\${seq.current++}\`, workout: w.id, name: w.name, when: "Today", seconds, sets: sets.length,
      volume: sets.reduce((n, s) => n + s.reps * s.weight, 0), kcal: Math.round((w.kcal / (w.minutes * 60)) * seconds),
    }
    setHistory((list) => [session, ...list])
    setActive(null)
    setDir("push")
    setStacks((all) => ({ ...all, workouts: [ROOT, { id: "summary", session: session.id }] }))
    toast.success("Workout saved", { description: \`\${w.name} · \${clock(seconds)} · \${session.sets} sets\` })
  }
  const discard = () => {
    setActive(null)
    setDir("pop")
    setStacks((all) => ({ ...all, workouts: all.workouts.filter((s) => s.id !== "active") }))
    toast("Workout discarded", { description: "Nothing was saved." })
  }

  return {
    tab, selectTab, screen, stack, dir, push, pop, goto,
    habits, toggleHabit, addHabit, goals, setGoals, rings, history, prefs, setPrefs,
    active, elapsed, now, start, togglePause, patchSet, logSet, setEx, skipRest, addRest, finish, discard,
  }
}
type FitApp = ReturnType<typeof useFitApp>

/* ---------------------------------------------------------------- block */

export default function AppFitness() {
  const app = useFitApp()
  const phone = useIsPhone()
  return (
    <div data-theme="rose" className="relative bg-background text-foreground">
      {phone ? (
        <div className="h-svh">
          <PhoneApp app={app} />
        </div>
      ) : (
        <div className="flex min-h-svh items-center justify-center gap-16 bg-muted/40 px-6 py-10">
          <section aria-label="About the app" className="hidden max-w-[380px] lg:block">
            <p className="text-[13px] font-medium text-primary">Lumen Fit · iOS and Android</p>
            <h1 className="mt-2 text-[40px] font-semibold leading-[1.06] tracking-tight">Small habits, closed rings, real progress.</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/70">
              Tick a habit and watch the rings fill. Start a workout and the timer, sets and rest are handled for you, then it all lands in your weekly charts.
            </p>
            <ul className="mt-6 space-y-3 text-[14px]">
              <li className="flex gap-3"><Activity className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Three rings.</b> <span className="text-foreground/70">Move, exercise and habits, scaled to the goals you set.</span></span></li>
              <li className="flex gap-3"><Timer className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">A real workout timer.</b> <span className="text-foreground/70">Log a set and the rest countdown starts on its own.</span></span></li>
              <li className="flex gap-3"><Trophy className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Proof it's working.</b> <span className="text-foreground/70">Weekly minutes, trends and personal bests.</span></span></li>
            </ul>
            <p className="mt-8 text-xs text-muted-foreground">Try it: tick a habit, or start Full body strength. Esc goes back.</p>
          </section>
          <div className="w-[372px] shrink-0">
            <DeviceFrame width={372} statusBar={false} className="shadow-2xl">
              <PhoneApp app={app} />
            </DeviceFrame>
          </div>
        </div>
      )}
      <Toaster placement={phone ? "top-center" : "bottom-right"} />
    </div>
  )
}

/* ---------------------------------------------------------------- phone kit */

const pressable = "outline-none transition-transform duration-150 ease-out data-[pressed]:scale-[0.97] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"

function StatusBar() {
  return (
    <div aria-hidden className="relative z-20 flex h-11 shrink-0 items-center justify-between pl-8 pr-7 pt-1 text-[15px] font-semibold tabular-nums max-sm:hidden">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <svg viewBox="0 0 18 12" className="h-[11px] fill-current">
          <rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-[11px] fill-current">
          <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C13.5 1.4 10.9.3 8 .3S2.5 1.4.5 3.4l1.2 1.3C3.4 3.1 5.6 2.2 8 2.2Z" /><path d="M8 5.9c1.4 0 2.6.5 3.6 1.4l1.2-1.3C11.5 4.8 9.8 4 8 4s-3.5.8-4.8 2l1.2 1.3c1-.9 2.2-1.4 3.6-1.4Z" /><circle cx="8" cy="10" r="1.7" />
        </svg>
        <svg viewBox="0 0 27 12" className="h-[11px]">
          <rect x="0.5" y="0.5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" />
          <rect x="25" y="4" width="1.6" height="4" rx="0.8" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  )
}

function HomeIndicator() {
  return <div aria-hidden className="flex h-[22px] shrink-0 items-start justify-center pt-2 max-sm:hidden"><span className="h-[5px] w-[134px] rounded-full bg-foreground/85" /></div>
}

/** A screen: compact nav bar (back, centred title, actions), optional large title that hands over to the bar on scroll, a sticky footer. */
function Screen({ title, titleNode, large, back, actions, footer, anim, children, scrollRef }: {
  title: string; titleNode?: React.ReactNode; large?: boolean; back?: { label: string; onPress: () => void }; actions?: React.ReactNode; footer?: React.ReactNode
  anim?: string; children: React.ReactNode; scrollRef?: React.Ref<HTMLDivElement>
}) {
  const [scrolled, setScrolled] = React.useState(false)
  return (
    <div
      className={cn("absolute inset-0 flex flex-col", anim)}
      onKeyDown={(e) => { if (e.key === "Escape" && back && !e.defaultPrevented) { e.preventDefault(); back.onPress() } }}
    >
      <div className={cn("relative z-10 grid h-11 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-b px-1.5 transition-colors", scrolled ? "border-border bg-background/85 backdrop-blur-lg" : "border-transparent")}>
        <div className="flex min-w-0 justify-start">
          {back ? (
            <AriaButton autoFocus onPress={back.onPress} className={cn("flex h-11 min-w-11 items-center rounded-lg pr-2 text-[16px] text-primary", pressable)}>
              <ChevronLeft className="size-6" /><span className="truncate">{back.label}</span>
            </AriaButton>
          ) : null}
        </div>
        {titleNode ? <h1 className="min-w-0">{titleNode}</h1> : large ? (
          <span aria-hidden className={cn("max-w-[180px] truncate text-[16px] font-semibold transition-opacity duration-200", scrolled ? "opacity-100" : "opacity-0")}>{title}</span>
        ) : (
          <h1 className="max-w-[180px] truncate text-[16px] font-semibold">{title}</h1>
        )}
        <div className="flex min-w-0 items-center justify-end">{actions}</div>
      </div>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > (large ? 40 : 2))}>
        {large ? <h1 className="px-5 pb-3 text-[32px] font-bold leading-tight tracking-tight">{title}</h1> : null}
        {children}
      </div>
      {footer ? <div className="shrink-0 border-t bg-background/90 px-4 pb-2 pt-3 backdrop-blur-lg">{footer}</div> : null}
    </div>
  )
}

/** A bottom sheet that stays inside the phone screen. React Aria handles focus, Esc and outside taps. */
function AppSheet({ isOpen, onOpenChange, title, children }: { isOpen: boolean; onOpenChange: (open: boolean) => void; title: string; children: (close: () => void) => React.ReactNode }) {
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="absolute inset-0 z-50 flex flex-col justify-end bg-black/40 data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <SheetKeyframes />
      <Modal className="flex max-h-[88%] flex-col rounded-t-[28px] bg-card text-card-foreground shadow-xl outline-none data-[entering]:animate-[senova-sheet-in-bottom_0.4s_var(--ease-out-expo)_both] data-[exiting]:animate-slide-out-bottom">
        <Dialog aria-label={title} className="flex min-h-0 flex-1 flex-col outline-none">
          {({ close }) => (
            <>
              <div aria-hidden className="mx-auto mt-2 h-[5px] w-9 shrink-0 rounded-full bg-muted-foreground/30" />
              <div className="flex shrink-0 items-center gap-2 px-4 pb-1 pt-2">
                <Heading slot="title" className="flex-1 text-[18px] font-semibold tracking-tight">{title}</Heading>
                <AriaButton aria-label="Close" onPress={close} className={cn("grid size-11 place-items-center rounded-full", pressable)}>
                  <span className="grid size-8 place-items-center rounded-full bg-muted text-muted-foreground"><X className="size-4" /></span>
                </AriaButton>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">{children(close)}</div>
              <HomeIndicator />
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}

function Group({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("px-4", className)}>
      {title ? <h2 className="px-1 pb-1.5 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">{title}</h2> : null}
      <div className="divide-y overflow-hidden rounded-2xl border bg-card">{children}</div>
    </section>
  )
}

function Row({ icon, tone = "bg-primary/12 text-primary", label, detail, onPress, trailing, chevron = true, destructive }: {
  icon?: React.ReactNode; tone?: string; label: React.ReactNode; detail?: React.ReactNode; onPress?: () => void; trailing?: React.ReactNode; chevron?: boolean; destructive?: boolean
}) {
  return (
    <AriaButton onPress={onPress} className={cn("flex min-h-[52px] w-full items-center gap-3 px-3.5 py-2 text-left data-[pressed]:bg-muted data-[hovered]:bg-muted/50", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
      {icon ? <span className={cn("grid size-8 shrink-0 place-items-center rounded-[9px] [&_svg]:size-[18px]", tone)}>{icon}</span> : null}
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate text-[15px]", destructive && "text-destructive")}>{label}</span>
        {detail ? <span className="block truncate text-[12.5px] text-muted-foreground">{detail}</span> : null}
      </span>
      {trailing}
      {chevron ? <ChevronRight className="size-4 shrink-0 text-muted-foreground/70" /> : null}
    </AriaButton>
  )
}

/** A radio option that looks like a tile. Arrow keys move between options in its RadioGroup. */
function Choice({ value, isDisabled, className, children, "aria-label": ariaLabel }: { value: string; isDisabled?: boolean; className?: string; children: React.ReactNode; "aria-label"?: string }) {
  return (
    <RadioField value={value} isDisabled={isDisabled} className="flex shrink-0">
      <RadioButton aria-label={ariaLabel} className={cn("w-full cursor-default", pressable, className)}>{children}</RadioButton>
    </RadioField>
  )
}

/* ---------------------------------------------------------------- app */

function PhoneApp({ app }: { app: FitApp }) {
  const portal = React.useRef<HTMLDivElement>(null)
  const s = app.screen
  const hideTabs = s.id === "active"
  const anim = app.dir === "push" ? "animate-slide-in-right" : app.dir === "pop" ? "animate-fade-in" : undefined
  const key = \`\${app.tab}-\${app.stack.length}-\${s.id}\`
  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div className="relative flex size-full flex-col overflow-hidden bg-muted/40 text-foreground">
        <StatusBar />
        <div className="relative min-h-0 flex-1">
          {app.tab === "today" ? <TodayTab key={key} app={app} anim={anim} />
            : app.tab === "workouts" ? <WorkoutsTab key={key} app={app} anim={anim} />
            : app.tab === "progress" ? <ProgressTab key={key} app={app} anim={anim} />
            : <ProfileTab key={key} app={app} anim={anim} />}
        </div>
        <div className="shrink-0 border-t bg-background/90 backdrop-blur-lg">
          {app.active && !hideTabs ? (
            <AriaButton onPress={() => app.goto("workouts", [{ id: "workout", workout: app.active!.workout }, { id: "active" }])}
              className={cn("flex h-12 w-full items-center gap-3 border-b bg-primary/8 px-4 text-left", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
              <span className="relative grid size-2.5 place-items-center"><span className="absolute size-2.5 animate-ping rounded-full bg-primary/60" /><span className="size-2 rounded-full bg-primary" /></span>
              <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{workoutOf(app.active.workout).name}</span>
              <span className="text-[14px] font-semibold tabular-nums text-primary">{clock(app.elapsed)}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </AriaButton>
          ) : null}
          {hideTabs ? null : (
            <BottomNav
              position="static"
              className="border-t-0 bg-transparent backdrop-blur-none"
              value={app.tab}
              onChange={(id) => app.selectTab(id as TabId)}
              items={[
                { id: "today", label: "Today", icon: <Activity /> },
                { id: "workouts", label: "Workouts", icon: <Dumbbell />, badge: app.active ? true : undefined },
                { id: "progress", label: "Progress", icon: <TrendingUp /> },
                { id: "profile", label: "Profile", icon: <User /> },
              ]}
            />
          )}
          <HomeIndicator />
        </div>
        <div ref={portal} />
      </div>
    </UNSAFE_PortalProvider>
  )
}

/* ---------------------------------------------------------------- today */

function TodayTab({ app, anim }: { app: FitApp; anim?: string }) {
  const [adding, setAdding] = React.useState(false)
  const [name, setName] = React.useState("")
  const [icon, setIcon] = React.useState<string>("drop")
  const r = app.rings
  const pct = (v: number, g: number) => Math.min(100, Math.round((v / g) * 100))
  const best = Math.max(...app.habits.map((h) => h.streak))
  const left = Math.max(0, app.goals.habits - r.habits)
  return (
    <Screen title="Today" large anim={anim} actions={
      <AriaButton aria-label="Add a habit" onPress={() => setAdding(true)} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Plus className="size-6" /></AriaButton>
    }>
      <p className="-mt-2 px-5 pb-3 text-[13px] font-medium text-muted-foreground">Sunday, November 29</p>
      <div className="mx-4 rounded-3xl border bg-card p-4">
        <div className="flex items-center gap-4">
          <ActivityRings
            size={132}
            legend={false}
            rings={[
              { key: "move", label: "Move", value: r.move, goal: app.goals.move, unit: "kcal", color: RING_COLORS.move },
              { key: "exercise", label: "Exercise", value: r.exercise, goal: app.goals.exercise, unit: "min", color: RING_COLORS.exercise },
              { key: "habits", label: "Habits", value: r.habits, goal: app.goals.habits, color: RING_COLORS.habits },
            ]}
          />
          <dl className="min-w-0 flex-1 space-y-2.5">
            {([
              ["move", "Move", r.move, app.goals.move, "kcal"],
              ["exercise", "Exercise", r.exercise, app.goals.exercise, "min"],
              ["habits", "Habits", r.habits, app.goals.habits, ""],
            ] as const).map(([k, label, v, g, unit]) => (
              <div key={k}>
                <dt className="text-[12px] font-medium text-muted-foreground">{label}</dt>
                <dd className="flex items-baseline gap-1 tabular-nums">
                  <span className="text-[19px] font-bold leading-tight tracking-tight transition-colors" style={{ color: RING_COLORS[k] }}>{v}</span>
                  <span className="text-[13px] text-muted-foreground">/ {g}{unit ? \` \${unit}\` : ""}</span>
                  {v >= g ? <Check className="ml-0.5 size-3.5 text-success" aria-label="Goal met" /> : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2.5 text-[13px]">
          <Flame className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1">{left ? <>{left} {left === 1 ? "habit" : "habits"} to go</> : <b className="font-semibold">Habit ring closed. Nice work.</b>}</span>
          <span className="text-[12px] tabular-nums text-muted-foreground">Move {pct(r.move, app.goals.move)}%</span>
        </div>
      </div>

      <div className="flex items-baseline justify-between px-5 pb-2 pt-6">
        <h2 className="text-[17px] font-semibold tracking-tight">Habits</h2>
        <span className="text-[12.5px] text-muted-foreground">Best streak {best} days</span>
      </div>
      <div className="mx-4 divide-y overflow-hidden rounded-2xl border bg-card">
        {app.habits.map((h) => (
          <CheckboxField key={h.id} isSelected={h.done} onChange={(v) => app.toggleHabit(h.id, v)} className="flex">
            <CheckboxButton className="group/checkbox flex min-h-[60px] w-full cursor-default items-center gap-3 px-3.5 py-2 text-left outline-none transition-colors data-[pressed]:bg-muted data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground/70 transition-colors group-data-[selected]/checkbox:bg-info/12 group-data-[selected]/checkbox:text-info"><h.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate text-[15px] font-medium transition-colors", h.done && "text-muted-foreground line-through decoration-foreground/25")}>{h.name}</span>
                <span className="block truncate text-[12.5px] text-muted-foreground">{h.detail}</span>
              </span>
              <span className={cn("flex items-center gap-0.5 text-[12.5px] font-semibold tabular-nums", h.streak ? "text-primary" : "text-muted-foreground/60")} aria-label={\`\${h.streak} day streak\`}>
                <Flame className="size-3.5" />{h.streak}
              </span>
              <CheckboxIndicator size="lg" className="size-7 rounded-full transition-transform group-data-[pressed]/checkbox:scale-90 group-data-[selected]/checkbox:border-info group-data-[selected]/checkbox:bg-info [&_svg]:size-4" />
            </CheckboxButton>
          </CheckboxField>
        ))}
      </div>

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Suggested workout</h2>
      <div className="px-4 pb-8">
        <AriaButton onPress={() => app.goto("workouts", [{ id: "workout", workout: "full" }])} className={cn("flex w-full items-center gap-3.5 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-4 text-left text-white shadow-lg shadow-primary/20", pressable)}>
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20"><Dumbbell className="size-6" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-semibold">Full body strength</span>
            <span className="block text-[13px] opacity-90">40 min · closes your exercise ring</span>
          </span>
          <span className="grid size-10 place-items-center rounded-full bg-white text-primary"><Play className="size-4 fill-current" /></span>
        </AriaButton>
      </div>

      <AppSheet isOpen={adding} onOpenChange={setAdding} title="New habit">
        {(close) => (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (!n) return; app.addHabit(n, HABIT_ICONS.find((x) => x.id === icon)!.icon); setName(""); close() }}>
            <TextField autoFocus label="Habit" placeholder="Meditate 5 minutes" value={name} onChange={setName} />
            <div>
              <p className="pb-2 text-sm font-medium">Icon</p>
              <RadioGroup aria-label="Icon" orientation="horizontal" value={icon} onChange={setIcon} className="flex gap-2">
                {HABIT_ICONS.map((x) => (
                  <Choice key={x.id} value={x.id} aria-label={x.id} className={cn("grid size-11 place-items-center rounded-xl border", icon === x.id ? "border-primary bg-primary/10 text-primary" : "bg-background")}><x.icon className="size-5" /></Choice>
                ))}
              </RadioGroup>
            </div>
            <Button type="submit" isDisabled={!name.trim()} className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)}>Add habit</Button>
          </form>
        )}
      </AppSheet>
    </Screen>
  )
}

/* ---------------------------------------------------------------- workouts */

function WorkoutsTab({ app, anim }: { app: FitApp; anim?: string }) {
  const s = app.screen
  const [kind, setKind] = React.useState<"All" | Workout["kind"]>("All")
  if (s.id === "workout") return <WorkoutDetail app={app} anim={anim} id={s.workout} />
  if (s.id === "active") return <ActiveWorkout app={app} anim={anim} />
  if (s.id === "summary" || s.id === "session") return <SessionScreen app={app} anim={anim} id={s.session} />
  const list = WORKOUTS.filter((w) => kind === "All" || w.kind === kind)
  return (
    <Screen title="Workouts" large anim={anim}>
      <div className="px-4 pb-4">
        <SegmentedControl aria-label="Workout type" fullWidth value={kind} onChange={(v) => setKind(v as typeof kind)}>
          {(["All", "Strength", "Cardio", "Mobility"] as const).map((k) => <SegmentedControlItem key={k} value={k}>{k}</SegmentedControlItem>)}
        </SegmentedControl>
      </div>
      <ul className="space-y-2.5 px-4">
        {list.map((w) => (
          <li key={w.id}>
            <AriaButton onPress={() => app.push({ id: "workout", workout: w.id })} className={cn("flex w-full items-center gap-3.5 rounded-2xl border bg-card p-3.5 text-left", pressable)}>
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><w.icon className="size-7" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2"><span className="truncate text-[15.5px] font-semibold">{w.name}</span>{app.active?.workout === w.id ? <Badge size="sm" dot>Live</Badge> : null}</span>
                <span className="block text-[12.5px] text-muted-foreground">{w.kind} · {w.level}</span>
                <span className="mt-1 flex gap-3 text-[12.5px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="size-3.5" />{w.minutes} min</span>
                  <span className="flex items-center gap-1"><Flame className="size-3.5" />{w.kcal} kcal</span>
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </AriaButton>
          </li>
        ))}
      </ul>
      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">History</h2>
      <div className="mx-4 mb-8 divide-y overflow-hidden rounded-2xl border bg-card">
        {app.history.slice(0, 5).map((h) => (
          <Row key={h.id} icon={React.createElement(workoutOf(h.workout).icon)} label={h.name} detail={\`\${h.when} · \${clock(h.seconds)} · \${h.sets} sets\`} onPress={() => app.push({ id: "session", session: h.id })} />
        ))}
      </div>
    </Screen>
  )
}

function WorkoutDetail({ app, anim, id }: { app: FitApp; anim?: string; id: string }) {
  const w = workoutOf(id)
  const live = app.active?.workout === id
  const sets = w.exercises.reduce((n, e) => n + e.sets, 0)
  return (
    <Screen title={w.name} anim={anim} back={{ label: app.stack.length > 2 ? "Back" : "Workouts", onPress: app.pop }}
      footer={<Button className={cn("h-14 w-full rounded-2xl text-[17px]", pressable)} onPress={() => app.start(id)}>{live ? <><Timer className="size-5" /> Resume · {clock(app.elapsed)}</> : <><Play className="size-5 fill-current" /> Start</>}</Button>}>
      <div className="px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-5 text-white">
          <span aria-hidden className="absolute -right-10 -top-10 size-44 rounded-full bg-white/10" />
          <w.icon className="relative size-9" />
          <p className="relative mt-6 text-[13px] font-medium opacity-90">{w.kind} · {w.level}</p>
          <h2 className="relative text-[26px] font-bold leading-tight tracking-tight">{w.name}</h2>
        </div>
        <div className="mt-3 grid grid-cols-3 divide-x rounded-2xl border bg-card py-3 text-center">
          {[["Time", \`\${w.minutes} min\`], ["Burn", \`\${w.kcal} kcal\`], ["Sets", String(sets)]].map(([k, v]) => (
            <div key={k}><p className="text-[12px] text-muted-foreground">{k}</p><p className="text-[16px] font-semibold tabular-nums">{v}</p></div>
          ))}
        </div>
        <p className="px-1 pt-4 text-[14px] leading-relaxed text-foreground/75">{w.blurb}</p>
      </div>
      <h2 className="px-5 pb-2 pt-5 text-[17px] font-semibold tracking-tight">Exercises</h2>
      <ol className="mx-4 mb-6 divide-y overflow-hidden rounded-2xl border bg-card">
        {w.exercises.map((e, i) => (
          <li key={e.name} className="flex min-h-[56px] items-center gap-3 px-3.5 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[13px] font-semibold tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium">{e.name}</span>
              <span className="block text-[12.5px] text-muted-foreground">{e.sets} × {e.unit === "sec" ? clock(e.reps) : \`\${e.reps} reps\`}{e.weight ? \` · \${e.weight} \${app.prefs.units === "kg" ? "kg" : "lb"}\` : ""}{e.rest ? \` · \${e.rest}s rest\` : ""}</span>
            </span>
          </li>
        ))}
      </ol>
    </Screen>
  )
}

function ActiveWorkout({ app, anim }: { app: FitApp; anim?: string }) {
  const a = app.active
  const [leaving, setLeaving] = React.useState(false)
  if (!a) {
    return (
      <Screen title="Workout" anim={anim} back={{ label: "Back", onPress: app.pop }}>
        <p className="px-6 py-12 text-center text-muted-foreground">No workout running.</p>
      </Screen>
    )
  }
  const w = workoutOf(a.workout)
  const e = w.exercises[a.ex]!
  const logs = a.logs[a.ex]!
  const doneSets = a.logs.flat().filter((s) => s.done).length
  const total = a.logs.flat().length
  const resting = a.restEnd != null
  const restLeft = resting ? Math.max(0, Math.ceil((a.restEnd! - app.now) / 1000)) : 0
  const paused = a.pausedAt != null
  const unit = app.prefs.units
  return (
    <Screen title={w.name} anim={anim} back={{ label: "Workout", onPress: app.pop }}
      actions={<AriaButton onPress={() => setLeaving(true)} className={cn("h-11 rounded-lg px-2 text-[16px] font-semibold text-primary", pressable)}>Finish</AriaButton>}
      footer={
        <div className="flex gap-2">
          <Button variant="outline" aria-label={paused ? "Resume" : "Pause"} className={cn("h-14 w-16 rounded-2xl bg-card", pressable)} onPress={app.togglePause}>{paused ? <Play className="size-5 fill-current" /> : <Pause className="size-5" />}</Button>
          {a.ex < w.exercises.length - 1 ? (
            <Button className={cn("h-14 flex-1 rounded-2xl text-[16px]", pressable)} onPress={() => app.setEx(a.ex + 1)}>Next: {w.exercises[a.ex + 1]!.name}<SkipForward className="size-4" /></Button>
          ) : (
            <Button className={cn("h-14 flex-1 rounded-2xl text-[16px]", pressable)} onPress={app.finish}><Check className="size-5" /> Finish and save</Button>
          )}
        </div>
      }>
      <div className="px-4 text-center">
        <p className="text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground">{paused ? "Paused" : "Elapsed"}</p>
        <p role="timer" aria-label="Elapsed time" className={cn("text-[60px] font-bold leading-none tracking-tighter tabular-nums transition-opacity", paused && "animate-pulse opacity-60")}>{clock(app.elapsed)}</p>
        <div className="mx-auto mt-3 flex max-w-[240px] items-center gap-2">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: \`\${(doneSets / total) * 100}%\` }} /></span>
          <span className="text-[12px] tabular-nums text-muted-foreground">{doneSets}/{total} sets</span>
        </div>
      </div>

      {resting ? (
        <div className="mx-4 mt-4 flex items-center gap-4 rounded-3xl border border-success/30 bg-success/8 p-3.5 animate-zoom-in" aria-live="polite">
          <ProgressCircle aria-label="Rest left" value={(restLeft / a.restTotal) * 100} size={64} tone="success" showValue={false}>
            <span className="text-[17px] font-bold tabular-nums">{restLeft}</span>
          </ProgressCircle>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">Rest</span>
            <span className="block text-[12.5px] text-muted-foreground">Breathe. {clock(restLeft)} left.</span>
          </span>
          <Button variant="outline" size="sm" className={cn("h-11 rounded-xl bg-card", pressable)} onPress={app.addRest}>+15s</Button>
          <Button variant="ghost" size="sm" className={cn("h-11 rounded-xl", pressable)} onPress={app.skipRest}>Skip</Button>
        </div>
      ) : null}

      <div className="flex items-center gap-1 px-2 pt-5">
        <AriaButton aria-label="Previous exercise" isDisabled={a.ex === 0} onPress={() => app.setEx(a.ex - 1)} className={cn("grid size-11 place-items-center rounded-full text-primary data-[disabled]:opacity-30", pressable)}><ChevronLeft className="size-6" /></AriaButton>
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[12px] text-muted-foreground">Exercise {a.ex + 1} of {w.exercises.length}</p>
          <h2 className="truncate text-[20px] font-bold tracking-tight">{e.name}</h2>
        </div>
        <AriaButton aria-label="Next exercise" isDisabled={a.ex === w.exercises.length - 1} onPress={() => app.setEx(a.ex + 1)} className={cn("grid size-11 place-items-center rounded-full text-primary data-[disabled]:opacity-30", pressable)}><ChevronRight className="size-6" /></AriaButton>
      </div>

      <div className="mx-4 mb-6 mt-3 overflow-hidden rounded-2xl border bg-card">
        <div className="grid grid-cols-[32px_1fr_1fr_48px] items-center gap-2 border-b px-3 py-2 text-[11.5px] font-medium uppercase tracking-wide text-muted-foreground">
          <span>Set</span><span className="text-center">{e.unit === "sec" ? "Seconds" : "Reps"}</span><span className="text-center">{e.weight ? unit : "Load"}</span><span className="sr-only">Done</span>
        </div>
        {logs.map((s, i) => (
          <div key={i} className={cn("grid grid-cols-[32px_1fr_1fr_48px] items-center gap-2 border-b px-3 py-1.5 last:border-b-0 transition-colors", s.done && "bg-success/6")}>
            <span className="text-[15px] font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
            <MiniStepper label={\`Set \${i + 1} \${e.unit === "sec" ? "seconds" : "reps"}\`} value={s.reps} step={e.unit === "sec" ? 5 : 1} onChange={(v) => app.patchSet(a.ex, i, (x) => ({ ...x, reps: Math.max(1, v) }))} format={(v) => (e.unit === "sec" ? clock(v) : String(v))} />
            {e.weight ? (
              <MiniStepper label={\`Set \${i + 1} weight\`} value={s.weight} step={2} onChange={(v) => app.patchSet(a.ex, i, (x) => ({ ...x, weight: Math.max(0, v) }))} format={String} />
            ) : <span className="text-center text-[13px] text-muted-foreground">Body</span>}
            <AriaButton aria-label={s.done ? \`Undo set \${i + 1}\` : \`Log set \${i + 1}\`} onPress={() => app.logSet(a.ex, i)}
              className={cn("grid size-11 place-items-center rounded-full border-2 transition-colors", pressable, "data-[pressed]:scale-90", s.done ? "border-success bg-success text-success-foreground" : "border-input text-muted-foreground")}>
              <Check className="size-5" />
            </AriaButton>
          </div>
        ))}
      </div>

      <AppSheet isOpen={leaving} onOpenChange={setLeaving} title="End workout?">
        {(close) => (
          <div>
            <p className="text-[14px] leading-relaxed text-muted-foreground">{doneSets} of {total} sets logged in {clock(app.elapsed)}. Save it to your history, or throw it away.</p>
            <Button className={cn("mt-5 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => { close(); app.finish() }}><Check className="size-5" /> Finish and save</Button>
            <Button variant="ghost" className={cn("mt-2 h-12 w-full rounded-2xl text-[16px] text-destructive", pressable)} onPress={() => { close(); app.discard() }}>Discard workout</Button>
            <Button variant="ghost" className={cn("mt-1 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={close}>Keep going</Button>
          </div>
        )}
      </AppSheet>
    </Screen>
  )
}

function MiniStepper({ label, value, step, onChange, format }: { label: string; value: number; step: number; onChange: (v: number) => void; format: (v: number) => string }) {
  return (
    <div role="group" aria-label={label} className="flex items-center justify-center">
      <AriaButton aria-label="Less" onPress={() => onChange(value - step)} className={cn("grid size-11 place-items-center rounded-full text-muted-foreground", pressable, "data-[pressed]:scale-90")}><span className="grid size-7 place-items-center rounded-full bg-muted"><MinusGlyph /></span></AriaButton>
      <output aria-live="polite" className="min-w-8 text-center text-[16px] font-semibold tabular-nums">{format(value)}</output>
      <AriaButton aria-label="More" onPress={() => onChange(value + step)} className={cn("grid size-11 place-items-center rounded-full text-muted-foreground", pressable, "data-[pressed]:scale-90")}><span className="grid size-7 place-items-center rounded-full bg-muted"><Plus className="size-3.5" /></span></AriaButton>
    </div>
  )
}
const MinusGlyph = () => <span aria-hidden className="h-0.5 w-3 rounded-full bg-current" />

function SessionScreen({ app, anim, id }: { app: FitApp; anim?: string; id: string }) {
  const s = app.history.find((h) => h.id === id)
  if (!s) return null
  const fresh = app.screen.id === "summary"
  const w = workoutOf(s.workout)
  return (
    <Screen title={fresh ? "Saved" : s.name} anim={anim} back={{ label: "Workouts", onPress: app.pop }}>
      <div className="flex flex-col items-center px-6 pb-6 pt-2 text-center">
        <span className={cn("grid size-20 place-items-center rounded-full bg-primary/10 text-primary", fresh && "animate-zoom-in")}>{fresh ? <Award className="size-10" /> : <w.icon className="size-9" />}</span>
        <h2 className="mt-4 text-[24px] font-bold tracking-tight">{fresh ? "Workout complete" : s.name}</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">{fresh ? \`\${s.name} is in your history and your rings.\` : s.when}</p>
      </div>
      <div className="mx-4 grid grid-cols-2 gap-2.5">
        {[
          ["Time", clock(s.seconds), Clock], ["Sets", String(s.sets), Check],
          ["Volume", s.volume ? \`\${s.volume.toLocaleString("en-US")} \${app.prefs.units}\` : "Body weight", Dumbbell], ["Burned", \`\${s.kcal} kcal\`, Flame],
        ].map(([k, v, I]) => {
          const Icon = I as React.ComponentType<{ className?: string }>
          return (
            <div key={k as string} className="rounded-2xl border bg-card p-3.5">
              <Icon className="size-4 text-primary" />
              <p className="mt-2 text-[12px] text-muted-foreground">{k as string}</p>
              <p className="text-[19px] font-bold tabular-nums tracking-tight">{v as string}</p>
            </div>
          )
        })}
      </div>
      <div className="space-y-2 px-4 pb-8 pt-5">
        {fresh ? <Button className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => app.goto("today", [])}>See today's rings</Button> : null}
        <Button variant={fresh ? "ghost" : "default"} className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => (fresh ? app.goto("progress", []) : app.push({ id: "workout", workout: s.workout }))}>
          {fresh ? "View progress" : <><Play className="size-4 fill-current" /> Do it again</>}
        </Button>
      </div>
    </Screen>
  )
}

/* ---------------------------------------------------------------- progress */

function ProgressTab({ app, anim }: { app: FitApp; anim?: string }) {
  const [range, setRange] = React.useState<"week" | "month">("week")
  const week = [...WEEK, { day: "Sun", minutes: app.rings.exercise, kcal: app.rings.move }]
  const total = week.reduce((n, d) => n + d.minutes, 0)
  const workoutsThisWeek = 4 + app.history.filter((h) => h.when === "Today").length
  return (
    <Screen title="Progress" large anim={anim}>
      <div className="px-4 pb-4">
        <SegmentedControl aria-label="Range" fullWidth value={range} onChange={(v) => setRange(v as "week" | "month")}>
          <SegmentedControlItem value="week">This week</SegmentedControlItem>
          <SegmentedControlItem value="month">4 weeks</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className="mx-4 rounded-3xl border bg-card p-4">
        <p className="text-[12.5px] font-medium text-muted-foreground">Exercise minutes</p>
        <p className="text-[28px] font-bold tabular-nums tracking-tight">{range === "week" ? total : MONTH.reduce((n, w) => n + w.minutes, 0) + total}<span className="ml-1 text-[14px] font-medium text-muted-foreground">min</span></p>
        {range === "week" ? (
          <BarChart key="week" data={week} index="day" series={[{ key: "minutes", label: "Minutes", color: RING_COLORS.exercise }]} height={170} showYAxis={false} barSize={22} radius={6} label="Exercise minutes this week" />
        ) : (
          <BarChart key="month" data={[...MONTH, { week: "Nov 30", minutes: total }]} index="week" series={[{ key: "minutes", label: "Minutes", color: RING_COLORS.exercise }]} height={170} showYAxis={false} barSize={30} radius={6} label="Exercise minutes per week" />
        )}
      </div>
      <div className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border bg-card p-3.5">
          <p className="text-[12px] text-muted-foreground">Workouts</p>
          <p className="text-[22px] font-bold tabular-nums tracking-tight">{workoutsThisWeek}<span className="text-[13px] font-medium text-muted-foreground"> / {app.goals.workouts}</span></p>
          <div className="mt-2 flex gap-1">{Array.from({ length: app.goals.workouts }, (_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < workoutsThisWeek ? "bg-primary" : "bg-muted")} />)}</div>
        </div>
        <div className="rounded-2xl border bg-card p-3.5">
          <p className="text-[12px] text-muted-foreground">Avg. move</p>
          <p className="text-[22px] font-bold tabular-nums tracking-tight">{Math.round(week.reduce((n, d) => n + d.kcal, 0) / week.length)}<span className="text-[13px] font-medium text-muted-foreground"> kcal</span></p>
          <Sparkline data={week.map((d) => d.kcal)} type="area" width="100%" height={24} color={RING_COLORS.move} label="Move per day" className="mt-1" />
        </div>
      </div>
      <div className="mx-4 mt-3 rounded-3xl border bg-card p-4">
        <p className="text-[12.5px] font-medium text-muted-foreground">Calories burned</p>
        <LineChart data={week} index="day" series={[{ key: "kcal", label: "kcal", color: RING_COLORS.move }]} height={140} showYAxis={false} showDots="always" label="Calories burned this week" />
      </div>

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Personal bests</h2>
      <div className="mx-4 mb-8 divide-y overflow-hidden rounded-2xl border bg-card">
        {BESTS.map((b) => (
          <Row key={b.id} icon={<b.icon />} label={b.label} detail={b.when} chevron={false}
            onPress={() => toast(\`\${b.label}: \${b.value}\`, { description: \`Set \${b.when}. Up from \${b.id === "run" ? "27:30" : b.trend[0]} seven sessions ago.\` })}
            trailing={<span className="flex items-center gap-2.5"><Sparkline data={b.id === "run" ? b.trend.map((v) => -v) : b.trend} width={48} height={20} color="var(--color-primary)" label={\`\${b.label} trend\`} /><span className="text-[15px] font-semibold tabular-nums">{b.value}</span></span>} />
        ))}
      </div>
    </Screen>
  )
}

/* ---------------------------------------------------------------- profile */

function ProfileTab({ app, anim }: { app: FitApp; anim?: string }) {
  const g = app.goals
  const set = (k: keyof typeof g) => (v: number | number[]) => app.setGoals((x) => ({ ...x, [k]: Array.isArray(v) ? v[0]! : v }))
  return (
    <Screen title="Profile" large anim={anim} actions={
      <AriaButton aria-label="Settings" onPress={() => toast("Settings", { description: "Units, reminders and health sync are below." })} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Settings className="size-[22px]" /></AriaButton>
    }>
      <div className="mx-4 flex items-center gap-3.5 rounded-2xl border bg-card p-3.5">
        <Avatar name={USER.name} size="xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[18px] font-semibold tracking-tight">{USER.name}</p>
          <p className="text-[13px] text-muted-foreground">Member since {USER.since}</p>
          <div className="mt-1 flex gap-1.5"><Badge variant="soft" size="sm"><Flame />21-day best</Badge><Badge variant="outline" size="sm">{app.history.length} workouts</Badge></div>
        </div>
      </div>

      <h2 className="px-5 pb-1.5 pt-6 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">Daily goals</h2>
      <div className="mx-4 space-y-5 rounded-2xl border bg-card p-4">
        <GoalSlider label="Move" icon={<Flame />} color={RING_COLORS.move} value={g.move} min={200} max={1000} step={10} unit="kcal" onChange={set("move")} />
        <GoalSlider label="Exercise" icon={<Zap />} color={RING_COLORS.exercise} value={g.exercise} min={10} max={90} step={5} unit="min" onChange={set("exercise")} />
        <GoalSlider label="Habits" icon={<Check />} color={RING_COLORS.habits} value={g.habits} min={1} max={Math.max(6, app.habits.length)} step={1} unit="a day" onChange={set("habits")} />
      </div>
      <h2 className="px-5 pb-1.5 pt-6 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">Weekly goal</h2>
      <div className="mx-4 rounded-2xl border bg-card p-4">
        <GoalSlider label="Workouts" icon={<Dumbbell />} color="var(--color-primary)" value={g.workouts} min={1} max={7} step={1} unit="a week" onChange={set("workouts")} />
      </div>

      <h2 className="px-5 pb-1.5 pt-6 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">Preferences</h2>
      <div className="mx-4 divide-y overflow-hidden rounded-2xl border bg-card">
        {([
          ["reminders", "Habit reminders", "8:00 AM and 8:30 PM"],
          ["restSound", "Rest timer sound", "A soft chime when rest ends"],
          ["health", "Sync health data", "Steps and heart rate from your phone"],
        ] as const).map(([k, label, detail]) => (
          <div key={k} className="flex min-h-[56px] items-center px-3.5 py-2">
            <Switch size="lg" labelPosition="start" isSelected={app.prefs[k]} onChange={(v) => { app.setPrefs((p) => ({ ...p, [k]: v })); if (k === "health" && v) toast.success("Health sync on", { description: "8,214 steps imported for today." }) }} description={detail}>
              <span className="text-[15px] font-normal">{label}</span>
            </Switch>
          </div>
        ))}
        <div className="flex min-h-[56px] items-center gap-3 px-3.5 py-2">
          <span className="flex-1 text-[15px]">Weight units</span>
          <SegmentedControl aria-label="Weight units" size="sm" value={app.prefs.units} onChange={(v) => app.setPrefs((p) => ({ ...p, units: v as "kg" | "lb" }))}>
            <SegmentedControlItem value="kg">kg</SegmentedControlItem>
            <SegmentedControlItem value="lb">lb</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div className="mx-4 mb-8 mt-5 divide-y overflow-hidden rounded-2xl border bg-card">
        <Row icon={<Bell />} label="Notification schedule" detail="Quiet from 10 PM to 7 AM" onPress={() => toast("Quiet hours", { description: "No reminders between 10 PM and 7 AM." })} />
        <Row icon={<HeartPulse />} label="Export my data" detail="Workouts and habits as CSV" onPress={() => toast.success("Export ready", { description: "We emailed you a download link." })} />
      </div>
    </Screen>
  )
}

function GoalSlider({ label, icon, color, value, min, max, step, unit, onChange }: {
  label: string; icon: React.ReactNode; color: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number | number[]) => void
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg [&_svg]:size-4" style={{ color, background: \`color-mix(in oklch, \${color} 14%, transparent)\` }}>{icon}</span>
        <span className="flex-1 text-[15px] font-medium">{label}</span>
        <span className="text-[15px] font-semibold tabular-nums" style={{ color }}>{value} <span className="text-[12.5px] font-normal text-muted-foreground">{unit}</span></span>
      </div>
      <Slider aria-label={\`\${label} goal\`} showValue={false} size="lg" value={value} minValue={min} maxValue={max} step={step} onChange={onChange} />
    </div>
  )
}
`;export{e as default};