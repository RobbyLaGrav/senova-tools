var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components"
import { UNSAFE_PortalProvider } from "react-aria"
import { Camera, Check, Lock, MapPin, MessageCircle, Pause, Phone, Play, RotateCcw, SparkleClean, X } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { LiveStatus, type LiveStatusAction, type LiveStatusStep } from "@/components/ui/live-status"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Toaster, type ToastContent } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Live Status",
  description: "A live, glanceable status for something in progress: a compact pill at the top of the screen that morphs into a card with steps on a progress bar, a ticking ETA and actions, plus a large card for the lock screen. Step changes are announced once, not every second.",
  category: "Mobile",
  tags: ["mobile", "live status", "status pill", "tracking", "delivery", "eta", "countdown", "progress", "timeline", "steps", "lock screen", "pill", "order status"],
  agent: "Use for something the user is waiting on right now (a delivery, a ride, a cleaner, a build). variant=\\"pill\\" sits at the top of an app screen and expands on tap or long press (add \`contained\` inside a DeviceFrame, \`insetTop\` to clear the status bar); variant=\\"card\\" for a lock screen or the top of a list. Key props: \`steps\` + \`currentStep\` + \`stepProgress\` (0-1 towards the next step), \`endsAt\` (self-ticking) or \`remaining\` (seconds, from your own clock), \`etaLabel\`, \`actions\` (tone primary/default/destructive). For finished events use a toast or notification instead.",
} satisfies Meta

const TOTAL = 12 * 60
const PREP_UNTIL = 11 * 60
const STEPS: LiveStatusStep[] = [
  { id: "ordered", label: "Ordered" },
  { id: "preparing", label: "Preparing" },
  { id: "on-the-way", label: "On the way" },
  { id: "arrived", label: "Arrived" },
]
const TITLES = ["Booking confirmed", "Your cleaner is getting ready", "Your cleaner is on the way", "Your cleaner has arrived"]

function phase(remaining: number) {
  if (remaining > PREP_UNTIL) return { step: 1, progress: (TOTAL - remaining) / (TOTAL - PREP_UNTIL) }
  if (remaining > 0) return { step: 2, progress: (PREP_UNTIL - remaining) / PREP_UNTIL }
  return { step: 3, progress: 1 }
}

const SPEEDS = { "1": "Real time", "10": "10×", "60": "60×" } as const
type Speed = keyof typeof SPEEDS

function useToastQueue() {
  return React.useMemo(() => new ToastQueue<ToastContent>({ maxVisibleToasts: 2 }), [])
}

function PhoneToaster({ queue, portal }: { queue: ToastQueue<ToastContent>; portal: React.RefObject<HTMLDivElement | null> }) {
  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <Toaster queue={queue} placement="bottom-center" className="absolute bottom-5 w-[calc(100%-1.5rem)]" />
    </UNSAFE_PortalProvider>
  )
}

function AppScreen({ children, step }: { children: React.ReactNode; step: number }) {
  const checklist = [
    { label: "Kitchen and dining", done: step >= 3 },
    { label: "Two bedrooms, change linens", done: false },
    { label: "Bathroom deep clean", done: false },
    { label: "Inside the oven (add-on)", done: false },
  ]
  return (
    <div className="flex size-full flex-col bg-muted/40 px-3.5 pb-5 pt-[96px]">
      {children}
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Fieldnote · Today</p>
      <h3 className="text-[22px] font-semibold tracking-tight">Deep clean</h3>
      <div className="mt-3 rounded-2xl bg-background p-3.5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><SparkleClean className="size-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium">2 bed · 1 bath · 3 hours</p>
            <p className="flex items-center gap-1 truncate text-[12px] text-muted-foreground"><MapPin className="size-3 shrink-0" /> 418 Valencia St, Apt 3</p>
          </div>
        </div>
        <div className="mt-3 flex justify-between border-t pt-3 text-[12px]">
          <span className="text-muted-foreground">Total</span>
          <span className="font-medium tabular-nums">$96.00</span>
        </div>
      </div>
      <p className="mb-1.5 mt-4 px-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Checklist</p>
      <ul className="flex flex-col divide-y rounded-2xl bg-background px-3.5 shadow-xs">
        {checklist.map((c) => (
          <li key={c.label} className="flex items-center gap-2.5 py-2.5 text-[13px]">
            <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border", c.done ? "border-success bg-success text-success-foreground" : "border-muted-foreground/30")}>
              {c.done ? <Check className="size-2.5" strokeWidth={3} /> : null}
            </span>
            <span className={cn("truncate", c.done && "text-muted-foreground line-through")}>{c.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function LockScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex size-full flex-col overflow-hidden bg-gradient-to-b from-brand-from/35 via-background to-brand-to/30 px-3 pb-4 pt-[60px]">
      <div aria-hidden className="absolute -left-16 top-24 size-56 rounded-full bg-brand-to/25 blur-3xl" />
      <div aria-hidden className="absolute -right-12 bottom-24 size-48 rounded-full bg-brand-from/30 blur-3xl" />
      <div className="relative flex flex-col items-center text-foreground">
        <Lock aria-hidden className="size-3.5 opacity-70" />
        <p className="mt-1 text-[13px] font-medium opacity-80">Saturday, November 28</p>
        <p className="font-display text-[68px] leading-none tracking-tight tabular-nums">9:41</p>
      </div>
      <div className="relative mt-6 flex flex-col gap-2">{children}</div>
      <div className="relative mt-auto flex items-center justify-between px-5">
        <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-background/50 backdrop-blur"><Camera className="size-4" /></span>
        <span aria-hidden className="h-1 w-24 rounded-full bg-foreground/40" />
        <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-background/50 backdrop-blur"><MessageCircle className="size-4" /></span>
      </div>
    </div>
  )
}

export default function Example() {
  const [remaining, setRemaining] = React.useState(TOTAL)
  const [speed, setSpeed] = React.useState<Speed>("10")
  const [running, setRunning] = React.useState(true)
  const [ended, setEnded] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const appQueue = useToastQueue()
  const lockQueue = useToastQueue()
  const appPortal = React.useRef<HTMLDivElement>(null)
  const lockPortal = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!running || ended || remaining <= 0) return
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 0.25 * Number(speed))), 250)
    return () => clearInterval(id)
  }, [running, ended, speed, remaining <= 0])

  const { step, progress } = phase(remaining)
  const arrived = step === 3
  const restart = () => {
    setRemaining(TOTAL)
    setEnded(false)
    setRunning(true)
  }

  const actionsFor = (queue: ToastQueue<ToastContent>): LiveStatusAction[] => [
    {
      id: "call",
      label: "Call",
      icon: <Phone />,
      tone: "primary",
      onAction: () => {
        const key: string = queue.add({ title: "Calling Maya…", description: "Bright & Co. · (415) 555-0142", action: { label: "Hang up", onAction: () => queue.close(key) } }, { timeout: 5000 })
      },
    },
    {
      id: "message",
      label: "Message",
      icon: <MessageCircle />,
      onAction: () => {
        const key: string = queue.add(
          { title: arrived ? "Sent: “Key is under the mat”" : "Sent: “Door code is 4821”", variant: "success", action: { label: "Undo", onAction: () => queue.close(key) } },
          { timeout: 5000 },
        )
      },
    },
    {
      id: "end",
      label: arrived ? "Done" : "End",
      icon: arrived ? <Check /> : <X />,
      tone: arrived ? "default" : "destructive",
      onAction: () => {
        setEnded(true)
        setExpanded(false)
        const key: string = queue.add(
          { title: arrived ? "Visit marked as started" : "Live updates turned off", description: "You'll still get a text when Maya arrives.", action: { label: "Undo", onAction: () => { setEnded(false); queue.close(key) } } },
          { timeout: 6000 },
        )
      },
    },
  ]

  const shared = {
    title: TITLES[step],
    subtitle: "Maya Ruiz · Bright & Co. · Blue Corolla",
    leading: <Avatar name="Maya Ruiz" />,
    steps: STEPS,
    currentStep: step,
    stepProgress: progress,
    remaining,
    etaLabel: arrived ? "Arrived 9:53 am" : "Arrives 9:53 am",
  }

  return (
    <div className="@container w-full">
      <div className="flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-6">
        <div className="w-[300px] max-w-full shrink-0">
          <DeviceFrame width={300}>
            <div className="relative size-full">
              <AppScreen step={step}>
                {!ended ? (
                  <LiveStatus
                    {...shared}
                    variant="pill"
                    contained
                    insetTop={40}
                    compactLabel={arrived ? "Arrived" : step === 1 ? "Getting ready" : "On the way"}
                    expanded={expanded}
                    onExpandedChange={setExpanded}
                    actions={actionsFor(appQueue)}
                  />
                ) : null}
              </AppScreen>
              <div ref={appPortal} className="pointer-events-none absolute inset-x-0 bottom-0 z-50 [&>*]:pointer-events-auto" />
            </div>
          </DeviceFrame>
          <PhoneToaster queue={appQueue} portal={appPortal} />
        </div>

        <div className="w-[300px] max-w-full shrink-0">
          <DeviceFrame width={300}>
            <div className="relative size-full">
              <LockScreen>
                {!ended ? (
                  <LiveStatus {...shared} variant="card" eyebrow="Fieldnote · Live" actions={actionsFor(lockQueue)} />
                ) : (
                  <div className="rounded-[22px] bg-background/70 p-3.5 text-[13px] shadow-md backdrop-blur-xl">
                    <p className="font-medium">Fieldnote</p>
                    <p className="text-muted-foreground">Live updates are off for this visit.</p>
                  </div>
                )}
                <div className="rounded-[22px] bg-background/60 p-3.5 shadow-md backdrop-blur-xl">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[13px] font-medium">Northwind Bank</p>
                    <p className="text-[11px] text-muted-foreground">8:02 am</p>
                  </div>
                  <p className="text-[12.5px] text-muted-foreground">$96.00 hold from Fieldnote for today's clean.</p>
                </div>
              </LockScreen>
              <div ref={lockPortal} className="pointer-events-none absolute inset-x-0 bottom-0 z-50 [&>*]:pointer-events-auto" />
            </div>
          </DeviceFrame>
          <PhoneToaster queue={lockQueue} portal={lockPortal} />
        </div>

        <aside aria-label="Simulation controls" className="flex w-full max-w-[300px] flex-col gap-4 text-[13px] text-muted-foreground @[1000px]:w-60">
          <div className="flex flex-col gap-2">
            <span id="la-speed" className="text-xs font-medium text-foreground">Clock speed</span>
            <SegmentedControl aria-labelledby="la-speed" size="sm" fullWidth value={speed} onChange={(v) => setSpeed(v as Speed)}>
              {(Object.keys(SPEEDS) as Speed[]).map((k) => (
                <SegmentedControlItem key={k} value={k}>{SPEEDS[k]}</SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="flex-1" isDisabled={ended || arrived} onPress={() => setRunning((r) => !r)}>
              {running ? <><Pause /> Pause</> : <><Play /> Resume</>}
            </Button>
            <Button size="sm" variant="outline" className="flex-1" onPress={restart}>
              <RotateCcw /> Restart
            </Button>
          </div>
          <ul className="flex flex-col gap-2">
            <li><span className="font-medium text-foreground">Tap or long-press</span> the pill to morph it into a card; tap outside or press <Kbd size="sm">Esc</Kbd> to shrink it.</li>
            <li>The hairline under the pill shows progress even when compact.</li>
            <li>Step changes are announced once to screen readers; the countdown isn't read out every second.</li>
          </ul>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};