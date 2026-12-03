var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { FocusScope } from "react-aria"
import { Button as AriaButton } from "react-aria-components"
import { Bell, CalendarCheck, Check, CircleCheck, CreditCard, MapPin, RotateCcw, ShieldCheck, Sparkles, Star } from "@/components/ui/icons"
import { AppOnboarding, type OnboardingPage } from "@/components/ui/app-onboarding"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "App Onboarding",
  description: "First-run intro pages that swipe with touch, a mouse drag, arrow keys or Next/Back, with animated clickable page dots, parallax visuals, Skip, an optional permission step and progress announced to screen readers.",
  category: "Mobile",
  tags: ["mobile", "onboarding", "intro", "welcome", "walkthrough", "first run", "carousel", "pager", "permission", "notifications", "phone"],
  agent: "Use for the first screens of a phone app or PWA. Pass \`pages\` ({ id, visual, visualClassName, title, body, permission }); \`permission\` turns a page into an ask step ({ allowLabel, laterLabel, onRequest: () => Promise<boolean> }) where your onRequest shows a pre-prompt or calls the platform API. Handle \`onFinish\` (Get started) and optionally \`onSkip\`; \`index\`/\`onIndexChange\` control the page. It fills its parent, so give it a height (a DeviceFrame screen, or h-dvh). For a product tour over a real UI use Tour; for a multi-step form use MultiStepForm.",
} satisfies Meta

/** Small, decorative compositions of library parts; the visuals are hidden from screen readers. */
function ProsVisual() {
  return (
    <div aria-hidden className="relative w-full max-w-[210px]">
      <div className="absolute inset-x-4 -top-3 h-14 rotate-[-4deg] rounded-2xl border bg-card/70 shadow-sm" />
      <div className="relative flex flex-col gap-3 rounded-2xl border bg-card p-3.5 shadow-lg">
        <div className="flex items-center gap-2.5">
          <Avatar name="Marco Diaz" size="md" status="online" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold">Marco Diaz</p>
            <p className="flex items-center gap-1 text-[12px] text-muted-foreground">
              <Star className="size-3 fill-warning text-warning" /> 4.9 · 312 jobs
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="success" size="sm"><ShieldCheck /> Background checked</Badge>
          <Badge variant="secondary" size="sm">Deep clean</Badge>
        </div>
      </div>
      <div className="absolute -right-3 -top-5 flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
        <Sparkles className="size-5" />
      </div>
    </div>
  )
}

function BookVisual() {
  const slots = ["8:00", "9:30", "11:00", "1:30", "3:00", "4:30"]
  return (
    <div aria-hidden className="w-full max-w-[210px] rounded-2xl border bg-card p-3.5 shadow-lg">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Thursday, Dec 4</p>
        <CalendarCheck className="size-4 text-info" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {slots.map((s) => (
          <span key={s} className={cn("rounded-lg border py-1.5 text-center text-[12px] font-medium tabular-nums", s === "9:30" ? "border-primary bg-primary text-primary-foreground shadow-sm" : "bg-background text-muted-foreground")}>
            {s}
          </span>
        ))}
      </div>
      <span className="mt-3 flex h-8 items-center justify-center rounded-full bg-foreground text-[12px] font-semibold text-background">Book 9:30 · $96</span>
    </div>
  )
}

function NotifyVisual() {
  return (
    <div aria-hidden className="flex w-full max-w-[220px] flex-col gap-2">
      {[
        { icon: <MapPin className="size-4" />, tone: "bg-info/15 text-info", title: "Arriving in 10 min", text: "Marco · silver van, 7KX 204", time: "now" },
        { icon: <CircleCheck className="size-4" />, tone: "bg-success/15 text-success", title: "Your clean is done", text: "Tap to see photos and rate", time: "2h" },
      ].map((n, i) => (
        <div key={n.title} className={cn("flex items-start gap-2.5 rounded-2xl border bg-card/95 p-3 shadow-md backdrop-blur", i === 1 && "scale-[0.96] opacity-80")}>
          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl", n.tone)}>{n.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[13px] font-semibold">{n.title}</span>
              <span className="text-[11px] text-muted-foreground">{n.time}</span>
            </span>
            <span className="block truncate text-[12px] text-muted-foreground">{n.text}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

function PayVisual() {
  return (
    <div aria-hidden className="relative w-full max-w-[200px] rounded-2xl border bg-card p-4 shadow-lg">
      <p className="text-[12px] text-muted-foreground">Deep clean · 3 hrs</p>
      <p className="mt-0.5 text-[26px] font-semibold tracking-tight tabular-nums">$96.00</p>
      <div className="mt-3 flex flex-col gap-1.5 text-[12px]">
        <span className="flex justify-between"><span className="text-muted-foreground">Held on card</span><span className="tabular-nums">•••• 4242</span></span>
        <span className="flex justify-between"><span className="text-muted-foreground">Charged</span><span className="font-medium text-success">After approval</span></span>
      </div>
      <span className="absolute -right-3 -top-3 flex size-10 items-center justify-center rounded-full bg-success text-success-foreground shadow-lg ring-4 ring-background">
        <Check className="size-5" />
      </span>
    </div>
  )
}

/** A stand-in for the platform's permission prompt, kept inside the phone. */
function PermissionPrompt({ onAnswer }: { onAnswer: (granted: boolean) => void }) {
  return (
    <div className="absolute inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/40 p-6">
      <FocusScope contain autoFocus restoreFocus>
        <div
          role="alertdialog"
          aria-modal
          aria-labelledby="ob-prompt-title"
          aria-describedby="ob-prompt-desc"
          onKeyDown={(e) => e.key === "Escape" && onAnswer(false)}
          className="w-full animate-zoom-in overflow-hidden rounded-2xl bg-popover text-center text-popover-foreground shadow-xl"
        >
          <div className="px-4 pb-3 pt-4">
            <span className="mx-auto mb-2 flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary"><Bell className="size-5" /></span>
            <p id="ob-prompt-title" className="text-[15px] font-semibold leading-snug">Allow Tidewell to send you notifications?</p>
            <p id="ob-prompt-desc" className="mt-1 text-[12px] text-muted-foreground">Arrival times, job updates and receipts. No marketing.</p>
          </div>
          <div className="grid grid-cols-2 border-t">
            <AriaButton onPress={() => onAnswer(false)} className="cursor-default border-r py-2.5 text-[14px] text-muted-foreground outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">Don't allow</AriaButton>
            <AriaButton onPress={() => onAnswer(true)} className="cursor-default py-2.5 text-[14px] font-semibold text-primary outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">Allow</AriaButton>
          </div>
        </div>
      </FocusScope>
    </div>
  )
}

export default function Example() {
  const [index, setIndex] = React.useState(0)
  const [done, setDone] = React.useState<null | "finished" | "skipped">(null)
  const [notifications, setNotifications] = React.useState<boolean | null>(null)
  const [haptics, setHaptics] = React.useState(true)
  const [prompt, setPrompt] = React.useState<((granted: boolean) => void) | null>(null)
  const [run, setRun] = React.useState(0)

  const pages: OnboardingPage[] = [
    { id: "pros", visual: <ProsVisual />, visualClassName: "bg-primary/8", title: "Trusted pros, near you", body: "Every cleaner, plumber and handyperson is background checked and rated by your neighbours." },
    { id: "book", visual: <BookVisual />, visualClassName: "bg-info/10", title: "Book in under a minute", body: "Pick a time that suits you. Prices are fixed before you book, so there are no surprises." },
    {
      id: "notify",
      visual: <NotifyVisual />,
      visualClassName: "bg-warning/10",
      title: "Know when they're on the way",
      body: "Get arrival times and a note when the job is done. Only updates about your bookings.",
      permission: {
        allowLabel: "Turn on notifications",
        onRequest: () =>
          new Promise<boolean>((resolve) => {
            setPrompt(() => (granted: boolean) => {
              setPrompt(null)
              setNotifications(granted)
              resolve(granted)
            })
          }),
        grantedLabel: "Notifications are on",
        deniedLabel: "No problem. You can turn them on in Settings.",
      },
    },
    { id: "pay", visual: <PayVisual />, visualClassName: "bg-success/10", title: "Pay when it's done", body: "Your card is only charged after you approve the work. Tip and rate in one tap." },
  ]

  const restart = () => {
    setDone(null)
    setIndex(0)
    setNotifications(null)
    setRun((n) => n + 1)
  }

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit items-center gap-10">
        <DeviceFrame width={300}>
          <div className="relative size-full pt-8">
            {done ? (
              <div className="flex size-full animate-fade-in flex-col items-center justify-center gap-4 px-7 pb-10 text-center">
                <span className="flex size-16 animate-zoom-in items-center justify-center rounded-full bg-success/15 text-success">
                  <CircleCheck className="size-8" />
                </span>
                <div>
                  <h2 className="text-[22px] font-semibold tracking-tight">You're all set</h2>
                  <p className="mt-1.5 text-[14px] text-muted-foreground">
                    {done === "skipped" ? "You skipped the intro. Your first booking is two taps away." : "Book your first job and we'll take it from there."}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <Badge variant={notifications ? "success" : "secondary"} dot>{notifications ? "Notifications on" : "Notifications off"}</Badge>
                  <Badge variant="secondary"><CreditCard /> Pay after the job</Badge>
                </div>
                <Button variant="outline" className="mt-2 rounded-full" onPress={restart}>
                  <RotateCcw /> Start over
                </Button>
              </div>
            ) : (
              <AppOnboarding
                key={run}
                aria-label="Welcome to Tidewell"
                pages={pages}
                index={index}
                onIndexChange={setIndex}
                haptics={haptics}
                onFinish={() => setDone("finished")}
                onSkip={() => setDone("skipped")}
              />
            )}
            {prompt ? <PermissionPrompt onAnswer={prompt} /> : null}
          </div>
        </DeviceFrame>

        <aside aria-label="About this onboarding" className="hidden w-64 flex-col gap-5 @[720px]:flex">
          <div>
            <h4 className="text-sm font-semibold tracking-tight">Four ways to move</h4>
            <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-muted-foreground">
              <li><span className="font-medium text-foreground">Swipe</span> with a finger, or drag with the mouse; a quick flick turns the page.</li>
              <li><span className="font-medium text-foreground">Tap a dot</span> to jump; the active dot stretches.</li>
              <li><Kbd size="sm">←</Kbd> <Kbd size="sm">→</Kbd> <Kbd size="sm">Home</Kbd> <Kbd size="sm">End</Kbd> when focus is inside.</li>
              <li>Page 3 asks for notifications only after explaining why, and "Not now" never blocks.</li>
            </ul>
          </div>
          <Switch size="sm" isSelected={haptics} onChange={setHaptics} description="A short buzz on page change on phones that support it. Off with reduced motion.">Haptic feedback</Switch>
          <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-[13px]">
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Page</span><span className="font-medium tabular-nums">{done ? "Finished" : \`\${index + 1} of \${pages.length}\`}</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Notifications</span><span className="font-medium">{notifications === null ? "Not asked" : notifications ? "Allowed" : "Declined"}</span></div>
          </div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};