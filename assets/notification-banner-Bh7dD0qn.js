var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import {
  AlarmClock,
  BookOpen,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  Clock,
  Compass,
  Mail,
  MessageCircle,
  Music,
  Package,
  Phone,
  Reply,
  Settings,
  Sun,
  Truck,
  Wallet,
} from "@/components/ui/icons"
import { NotificationBannerStack, useNotificationBanners, type BannerNotification } from "@/components/ui/notification-banner"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Notification Banner",
  description: "In-app notifications that slide down from the top: app tile, title, body, time and an optional thumbnail. Swipe up or Esc to dismiss, tap or Enter to open, pull down for quick actions like an inline Reply. Banners stack behind an \\"N more\\" pill, and the timeout pauses on hover, focus and while replying.",
  category: "Mobile",
  tags: ["mobile", "notification", "banner", "push", "heads-up", "swipe", "reply", "quick actions", "phone", "stack", "in-app"],
  agent: "Use for time-sensitive, in-app notices that shouldn't interrupt (a new message, a reminder, a delivery). \`const n = useNotificationBanners()\`; \`n.push({ app, icon, tone, title, body, time, thumbnail, actions })\`; render \`<NotificationBannerStack banners={n.banners} onDismiss={n.dismiss} onOpen={...} contained duration={6000} haptics?/>\`. Actions: \`{ id, label, icon, reply: { onSend } }\` opens an inline reply; \`{ onAction }\` runs and dismisses. Use Toast for results of the person's own actions, Notification Center for history, Offline Banner for app state.",
} satisfies Meta

type Thread = { from: string; lines: { me: boolean; text: string }[] }
type Screen = null | { kind: "messages"; thread: Thread } | { kind: "reminders" } | { kind: "delivery" }

const APPS = [
  { label: "Calendar", icon: Calendar, tone: "bg-background text-destructive" },
  { label: "Photos", icon: Camera, tone: "bg-gradient-to-br from-warning to-chart-5 text-white" },
  { label: "Weather", icon: Sun, tone: "bg-gradient-to-br from-info to-primary text-white" },
  { label: "Maps", icon: Compass, tone: "bg-gradient-to-br from-success to-chart-2 text-white" },
  { label: "Music", icon: Music, tone: "bg-gradient-to-br from-destructive to-chart-5 text-white" },
  { label: "Books", icon: BookOpen, tone: "bg-warning text-warning-foreground" },
  { label: "Wallet", icon: Wallet, tone: "bg-foreground text-background" },
  { label: "Settings", icon: Settings, tone: "bg-muted-foreground text-background" },
]
const DOCK = [
  { label: "Phone", icon: Phone, tone: "bg-success text-success-foreground" },
  { label: "Mail", icon: Mail, tone: "bg-info text-info-foreground" },
  { label: "Messages", icon: MessageCircle, tone: "bg-success text-success-foreground" },
  { label: "Clock", icon: Clock, tone: "bg-foreground text-background" },
]

function Parcel() {
  return (
    <span aria-hidden className="flex size-11 items-center justify-center bg-gradient-to-br from-warning/40 to-chart-4/30 text-warning [&_svg]:size-5">
      <Package />
    </span>
  )
}

export default function Example() {
  const stack = useNotificationBanners()
  const [haptics, setHaptics] = React.useState(false)
  const [screen, setScreen] = React.useState<Screen>(null)
  const [thread, setThread] = React.useState<Thread>({ from: "Maya Chen", lines: [{ me: false, text: "Are we still on for dinner at 7? I booked the window table at Lumen." }] })
  const [rentPaid, setRentPaid] = React.useState(false)
  const [log, setLog] = React.useState<string[]>([])
  const msgCount = React.useRef(0)
  const say = (s: string) => setLog((l) => [s, ...l].slice(0, 4))

  const MESSAGES = [
    "Are we still on for dinner at 7? I booked the window table at Lumen.",
    "Running 10 minutes late, grab a drink without me 🍋",
    "Also, can you bring the book you borrowed?",
  ]

  const pushMessage = () => {
    const text = MESSAGES[msgCount.current % MESSAGES.length]!
    msgCount.current++
    setThread((t) => (t.lines.some((l) => l.text === text) ? t : { ...t, lines: [...t.lines, { me: false, text }] }))
    stack.push({
      app: "Messages",
      icon: <MessageCircle />,
      tone: "success",
      title: "Maya Chen",
      body: text,
      time: "now",
      thumbnail: <Avatar name="Maya Chen" size="sm" />,
      actions: [
        {
          id: "reply",
          label: "Reply",
          icon: <Reply />,
          reply: {
            placeholder: "Message Maya…",
            onSend: (t) => {
              setThread((th) => ({ ...th, lines: [...th.lines, { me: true, text: t }] }))
              say(\`Replied to Maya: "\${t}"\`)
            },
          },
        },
        { id: "read", label: "Mark read", icon: <Check />, onAction: () => say("Marked Maya's message as read") },
      ],
    })
  }

  const pushReminder = () => {
    stack.push({
      id: "rent",
      app: "Reminders",
      icon: <AlarmClock />,
      tone: "warning",
      title: "Pay rent",
      body: "Due today · $1,850 to Halcyon Property Group",
      time: "9:41",
      actions: [
        {
          id: "done",
          label: "Mark done",
          icon: <Check />,
          onAction: () => {
            setRentPaid(true)
            say("Reminder done: Pay rent")
          },
        },
        {
          id: "snooze",
          label: "Snooze",
          icon: <Clock />,
          onAction: () => {
            say("Snoozed: comes back in 8 seconds (demo)")
            setTimeout(pushReminder, 8000)
          },
        },
      ],
    })
  }

  const pushDelivery = () => {
    stack.push({
      id: "parcel",
      app: "Orbit Deliveries",
      icon: <Truck />,
      tone: "info",
      title: "Arriving in 15 minutes",
      body: "Your order from Fieldnote Goods is 3 stops away. Driver: Luis.",
      time: "now",
      thumbnail: <Parcel />,
      actions: [
        { id: "track", label: "Track", icon: <Compass />, onAction: () => setScreen({ kind: "delivery" }) },
        { id: "door", label: "Leave at door", icon: <Package />, onAction: () => say("Asked Luis to leave it at the door") },
      ],
    })
  }

  const open = (b: BannerNotification) => {
    say(\`Opened \${b.app}: \${b.title}\`)
    if (b.app === "Messages") setScreen({ kind: "messages", thread })
    else if (b.app === "Reminders") setScreen({ kind: "reminders" })
    else setScreen({ kind: "delivery" })
  }

  return (
    <div className="flex w-full flex-col items-center gap-8 @3xl:flex-row @3xl:items-center @3xl:justify-center @3xl:gap-12">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative size-full overflow-hidden bg-gradient-to-b from-brand-from/35 via-info/20 to-brand-to/35">
            {/* Home screen */}
            <div className="flex size-full flex-col px-5 pb-4 pt-[22%]">
              <div className="mb-6 text-center">
                <p className="text-[44px] font-semibold leading-none tracking-tight tabular-nums text-foreground/90">9:41</p>
                <p className="mt-1 text-[13px] font-medium text-foreground/70">Thursday, November 14</p>
              </div>
              <ul aria-label="Apps" className="grid grid-cols-4 gap-x-3 gap-y-4">
                {APPS.map((a) => (
                  <li key={a.label} className="flex flex-col items-center gap-1">
                    <span aria-hidden className={cn("flex size-12 items-center justify-center rounded-[14px] shadow-sm [&_svg]:size-6", a.tone)}>
                      <a.icon />
                    </span>
                    <span className="text-[10px] font-medium text-foreground/80">{a.label}</span>
                  </li>
                ))}
              </ul>
              <ul aria-label="Dock" className="mt-auto grid grid-cols-4 gap-3 rounded-[24px] bg-background/40 p-2.5 backdrop-blur-xl">
                {DOCK.map((a) => (
                  <li key={a.label} className="flex justify-center">
                    <span role="img" aria-label={a.label} className={cn("flex size-12 items-center justify-center rounded-[14px] shadow-sm [&_svg]:size-6", a.tone)}>
                      <a.icon aria-hidden />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* An opened app */}
            {screen ? (
              <div className="absolute inset-0 z-10 flex animate-[zoom-in_0.3s_var(--ease-out-expo)_both] flex-col bg-background pt-[13%]">
                <div className="flex items-center gap-1 border-b px-2 pb-2">
                  <AriaButton
                    onPress={() => setScreen(null)}
                    className="flex h-8 cursor-default items-center gap-0.5 rounded-md pr-2 text-[15px] text-primary outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-5"
                  >
                    <ChevronLeft aria-hidden /> Home
                  </AriaButton>
                  <span className="ml-auto pr-3 text-[13px] font-semibold">
                    {screen.kind === "messages" ? "Maya Chen" : screen.kind === "reminders" ? "Reminders" : "Delivery"}
                  </span>
                </div>
                {screen.kind === "messages" ? (
                  <ol className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-3">
                    {thread.lines.map((l, i) => (
                      <li key={i} className={cn("max-w-[80%] rounded-2xl px-3 py-1.5 text-[13px] leading-snug", l.me ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted")}>
                        {l.text}
                      </li>
                    ))}
                  </ol>
                ) : screen.kind === "reminders" ? (
                  <div className="p-3">
                    <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                      <span className={cn("flex size-5 items-center justify-center rounded-full border-2 [&_svg]:size-3", rentPaid ? "border-success bg-success text-success-foreground" : "border-warning")}>
                        {rentPaid ? <Check strokeWidth={3} aria-hidden /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-[14px] font-medium", rentPaid && "text-muted-foreground line-through")}>Pay rent</span>
                        <span className="block text-[12px] text-muted-foreground">Today · $1,850</span>
                      </span>
                      <Button size="xs" variant={rentPaid ? "ghost" : "soft"} onPress={() => setRentPaid((p) => !p)}>
                        {rentPaid ? "Undo" : "Done"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 p-4">
                    <div className="relative h-36 overflow-hidden rounded-xl bg-muted">
                      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-[size:22px_22px]" />
                      <div aria-hidden className="absolute left-[18%] top-[60%] h-1.5 w-[60%] -rotate-12 rounded-full bg-info/60" />
                      <span aria-hidden className="absolute left-[74%] top-[38%] flex size-6 items-center justify-center rounded-full bg-info text-info-foreground shadow-md [&_svg]:size-3.5">
                        <Truck />
                      </span>
                    </div>
                    <p className="text-[14px] font-semibold">3 stops away · about 15 min</p>
                    <p className="text-[12px] text-muted-foreground">Fieldnote Goods · 1 parcel · Driver Luis</p>
                  </div>
                )}
              </div>
            ) : null}

            <NotificationBannerStack
              contained
              banners={stack.banners}
              onDismiss={(id, reason) => {
                stack.dismiss(id)
                if (reason === "swipe" || reason === "escape") say("Dismissed a banner")
              }}
              onOpen={open}
              haptics={haptics}
              className="top-[5.5%] z-40"
            />
          </div>
        </DeviceFrame>
      </div>

      <aside aria-label="Send a notification" className="flex w-full max-w-[300px] flex-col gap-4 @3xl:w-64">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Send to the phone</span>
          <Button size="sm" variant="outline" className="justify-start" onPress={pushMessage}>
            <MessageCircle /> Message from Maya
          </Button>
          <Button size="sm" variant="outline" className="justify-start" onPress={pushReminder}>
            <AlarmClock /> Rent reminder
          </Button>
          <Button size="sm" variant="outline" className="justify-start" onPress={pushDelivery}>
            <Truck /> Delivery update
          </Button>
        </div>
        <Switch size="sm" isSelected={haptics} onChange={setHaptics} description="A short buzz on arrival where the browser supports it">
          Haptics
        </Switch>
        <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
          <li><span className="font-medium text-foreground">Swipe up</span> or <Kbd size="sm">Esc</Kbd> to dismiss; tap or <Kbd size="sm">Enter</Kbd> to open.</li>
          <li><span className="font-medium text-foreground">Pull down</span>, the chevron or <Kbd size="sm">↓</Kbd> for Reply and quick actions.</li>
          <li>Hover or focus pauses the timer line.</li>
        </ul>
        {log.length ? (
          <ol aria-label="What happened" aria-live="polite" className="flex flex-col gap-1 border-l-2 pl-3 text-[12px] text-muted-foreground">
            {log.map((l, i) => (
              <li key={\`\${l}-\${i}\`} className={cn("truncate", i === 0 && "font-medium text-foreground")}>{l}</li>
            ))}
          </ol>
        ) : null}
      </aside>
    </div>
  )
}
`;export{e as default};