var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { UNSAFE_PortalProvider, mergeProps, useLongPress, usePress } from "react-aria"
import { Button as AriaButton, Dialog, Heading, Modal, ModalOverlay, RadioButton, RadioField, RadioGroup } from "react-aria-components"
import {
  AtSign, Bell, BellOff, ChevronLeft, ChevronRight, Copy, Hash, LogOut, MessageCircle, Mic, MicOff, Moon, Phone, PhoneIncoming,
  PhoneMissed, PhoneOutgoing, Pin, Plus, Reply, Send, Settings, SmilePlus, SquarePen, Trash2, User, Users, Video, VideoOff, Volume2, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { BottomNav } from "@/components/ui/bottom-nav"
import { DeviceFrame } from "@/components/ui/device-frame"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SheetKeyframes } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Toaster, toast } from "@/components/ui/toast"
import { cn, scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mobile app: team chat",
  description: "A native-feeling work messaging app for Orbit: a chat list with unread badges and search, conversations with bubbles, day separators, reactions (long-press or the react button), reply-to and a composer that gets an answer a moment later, a channel info sheet, call history with a live call screen (timer, mute, speaker, end), an activity feed of mentions and settings toggles. Tab bar, pushed screens, sheets, large titles and 44px tap targets. Shown in a device frame beside a short explanation, and full-bleed on a real phone.",
  category: "Mobile apps",
  tags: ["mobile app", "ios", "chat", "messaging", "team chat", "channels", "reactions", "reply", "calls", "mentions", "settings", "tab bar", "device frame"],
  agent: "Use as the start of a work chat or community app. Replace PEOPLE, CONVERSATIONS (messages with day, time, reactions and replyTo), CALLS and the canned REPLIES. Messages, unread counts, calls and settings live in useChatApp so they survive tab switches and the frame/full-screen modes. Wire send() to your realtime API in place of the fake reply, and the call screen to your voice SDK. Below 640px the device frame is dropped and the app fills the screen.",
  height: 900,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const ME = { id: "me", name: "Jordan Lee", title: "Product designer" }

type Person = { id: string; name: string; title: string; status: "online" | "away" | "offline" }
const PEOPLE: Person[] = [
  { id: "priya", name: "Priya Shah", title: "Design lead", status: "online" },
  { id: "marcus", name: "Marcus Chen", title: "iOS engineer", status: "online" },
  { id: "elena", name: "Elena Rossi", title: "Product manager", status: "away" },
  { id: "sam", name: "Sam Patel", title: "Account executive", status: "offline" },
  { id: "ava", name: "Ava Kim", title: "Support lead", status: "online" },
]
const personOf = (id: string) => (id === "me" ? { ...ME, status: "online" as const } : PEOPLE.find((p) => p.id === id)!)

type Message = { id: string; from: string; text: string; day: "Yesterday" | "Today"; at: string; reactions: Record<string, string[]>; replyTo?: string }
type Conversation = { id: string; kind: "channel" | "dm"; name: string; topic: string; members: string[]; unread: number; mention: boolean; muted: boolean; pinned?: string; messages: Message[] }

const m = (id: string, from: string, text: string, day: Message["day"], at: string, reactions: Record<string, string[]> = {}, replyTo?: string): Message => ({ id, from, text, day, at, reactions, replyTo })

const CONVERSATIONS: Conversation[] = [
  {
    id: "design", kind: "channel", name: "design-review", topic: "Crits every Tuesday and Thursday at 2", members: ["me", "priya", "marcus", "elena", "ava"], unread: 3, mention: true, muted: false,
    pinned: "Onboarding v3 Figma: page 4 is the source of truth",
    messages: [
      m("d1", "elena", "Thanks all for the crit today. Notes are in the doc.", "Yesterday", "4:12 PM", { "🙏": ["priya", "marcus"] }),
      m("d2", "me", "I'll fold the empty-state feedback in tomorrow morning.", "Yesterday", "4:20 PM", { "👍": ["elena"] }),
      m("d3", "priya", "Morning! New onboarding screens are up, page 4.", "Today", "9:02 AM", { "🎉": ["marcus", "ava"] }),
      m("d4", "marcus", "The progress dots feel tight on the SE. Can we try 8px gaps?", "Today", "9:15 AM"),
      m("d5", "priya", "@Jordan can you take a look at the skip button copy before standup?", "Today", "9:24 AM", {}, "d4"),
    ],
  },
  {
    id: "priya", kind: "dm", name: "Priya Shah", topic: "Design lead", members: ["me", "priya"], unread: 1, mention: false, muted: false,
    messages: [
      m("p1", "priya", "Did you get a chance to look at the icon set?", "Yesterday", "6:40 PM"),
      m("p2", "me", "Yes! The duotone ones are lovely. Two small notes, will send tomorrow.", "Yesterday", "6:52 PM", { "❤️": ["priya"] }),
      m("p3", "priya", "Lunch at 12:30? The new ramen place opened.", "Today", "9:31 AM"),
    ],
  },
  {
    id: "launch", kind: "channel", name: "launch-q1", topic: "Everything for the January launch", members: ["me", "priya", "marcus", "elena", "sam", "ava"], unread: 12, mention: false, muted: false,
    messages: [
      m("l1", "sam", "Two enterprise pilots asked about SSO for launch day.", "Yesterday", "3:05 PM"),
      m("l2", "elena", "It's on the board for week 2. I'll reply to both.", "Yesterday", "3:11 PM", { "👀": ["sam"] }),
      m("l3", "marcus", "TestFlight build 214 is out. Crash on login is fixed.", "Today", "8:47 AM", { "🎉": ["elena", "sam", "ava"] }),
    ],
  },
  {
    id: "marcus", kind: "dm", name: "Marcus Chen", topic: "iOS engineer", members: ["me", "marcus"], unread: 0, mention: false, muted: false,
    messages: [
      m("mc1", "marcus", "Pushed the haptics branch if you want to feel it.", "Yesterday", "5:30 PM"),
      m("mc2", "me", "Feels great. The success tap is just right.", "Yesterday", "5:48 PM", { "🙌": ["marcus"] }),
    ],
  },
  {
    id: "general", kind: "channel", name: "general", topic: "Company-wide news", members: ["me", "priya", "marcus", "elena", "sam", "ava"], unread: 0, mention: false, muted: true,
    messages: [m("g1", "ava", "Reminder: the office is closed Friday for the holiday. 🎄", "Yesterday", "11:00 AM", { "🎉": ["sam", "priya", "me"] })],
  },
]

const QUICK_REACTIONS = ["👍", "❤️", "😂", "🎉", "👀", "🙏"]
const REPLIES: { match: RegExp; text: string }[] = [
  { match: /lunch|ramen|12:30/i, text: "Perfect, see you downstairs at 12:25 🍜" },
  { match: /skip|copy|button/i, text: "Love it. \\"Not now\\" reads much friendlier than \\"Skip\\"." },
  { match: /8px|gap|dots|spacing/i, text: "Tried it on the SE, 8px works. Updating the component now." },
  { match: /thanks|thank you|ty/i, text: "Any time!" },
  { match: /\\?$/, text: "Good question, let me check and get back to you in a bit." },
]

type CallKind = "voice" | "video"
type Call = { id: string; person: string; kind: CallKind; dir: "in" | "out" | "missed"; when: string; seconds: number }
const CALLS: Call[] = [
  { id: "c1", person: "priya", kind: "video", dir: "out", when: "Today, 8:30 AM", seconds: 914 },
  { id: "c2", person: "sam", kind: "voice", dir: "missed", when: "Yesterday, 5:12 PM", seconds: 0 },
  { id: "c3", person: "marcus", kind: "voice", dir: "in", when: "Yesterday, 2:40 PM", seconds: 326 },
  { id: "c4", person: "elena", kind: "video", dir: "in", when: "Mon, 10:00 AM", seconds: 1802 },
  { id: "c5", person: "ava", kind: "voice", dir: "missed", when: "Mon, 9:14 AM", seconds: 0 },
]

type ActivityItem = { id: string; kind: "mention" | "reply" | "reaction"; from: string; conv: string; text: string; when: string; read: boolean }
const ACTIVITY: ActivityItem[] = [
  { id: "a1", kind: "mention", from: "priya", conv: "design", text: "@Jordan can you take a look at the skip button copy before standup?", when: "9:24 AM", read: false },
  { id: "a2", kind: "reaction", from: "elena", conv: "design", text: "reacted 👍 to \\"I'll fold the empty-state feedback in…\\"", when: "Yesterday", read: false },
  { id: "a3", kind: "reply", from: "marcus", conv: "marcus", text: "Feels great. The success tap is just right.", when: "Yesterday", read: true },
  { id: "a4", kind: "mention", from: "sam", conv: "launch", text: "@Jordan the pilot deck needs the new screenshots by Thursday 🙏", when: "Mon", read: true },
]

/* ---------------------------------------------------------------- helpers */

const clock = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, "0")}\`
const first = (name: string) => name.split(" ")[0]!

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

type TabId = "chats" | "calls" | "activity" | "settings"
type ScreenRef = { id: "root" } | { id: "chat"; conv: string } | { id: "call" }
const ROOT: ScreenRef = { id: "root" }
type LiveCall = { person: string; kind: CallKind; startedAt: number; connectedAt: number | null; muted: boolean; speaker: boolean; video: boolean }

function useChatApp() {
  const [tab, setTab] = React.useState<TabId>("chats")
  const [stacks, setStacks] = React.useState<Record<TabId, ScreenRef[]>>({ chats: [ROOT], calls: [ROOT], activity: [ROOT], settings: [ROOT] })
  const [dir, setDir] = React.useState<"push" | "pop" | "none">("none")
  const [convs, setConvs] = React.useState(CONVERSATIONS)
  const [typing, setTyping] = React.useState<{ conv: string; who: string } | null>(null)
  const [calls, setCalls] = React.useState(CALLS)
  const [live, setLive] = React.useState<LiveCall | null>(null)
  const [now, setNow] = React.useState(0)
  const [activity, setActivity] = React.useState(ACTIVITY)
  const [status, setStatus] = React.useState<"active" | "away" | "dnd">("active")
  const [prefs, setPrefs] = React.useState({ push: true, mentionsOnly: false, previews: true, receipts: true, sounds: true, compact: false })
  const [drafts, setDrafts] = React.useState<Record<string, string>>({})
  const seq = React.useRef(100)

  React.useEffect(() => {
    if (!live) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 500)
    const connect = window.setTimeout(() => setLive((c) => (c && !c.connectedAt ? { ...c, connectedAt: Date.now() } : c)), 1800)
    return () => { window.clearInterval(id); window.clearTimeout(connect) }
  }, [live?.startedAt])

  const stack = stacks[tab]
  const screen = stack[stack.length - 1]!
  const push = (s: ScreenRef) => { setDir("push"); setStacks((all) => ({ ...all, [tab]: [...all[tab], s] })) }
  const pop = () => { setDir("pop"); setStacks((all) => ({ ...all, [tab]: all[tab].length > 1 ? all[tab].slice(0, -1) : all[tab] })) }
  const goto = (t: TabId, path: ScreenRef[]) => { setDir("push"); setStacks((all) => ({ ...all, [t]: [ROOT, ...path] })); setTab(t) }
  const selectTab = (t: TabId) => { setDir("none"); if (t === tab) setStacks((all) => ({ ...all, [t]: [ROOT] })); else setTab(t) }

  const patchConv = (id: string, fn: (c: Conversation) => Conversation) => setConvs((list) => list.map((c) => (c.id === id ? fn(c) : c)))
  const openConv = (id: string) => patchConv(id, (c) => ({ ...c, unread: 0, mention: false }))
  const markUnread = (id: string) => patchConv(id, (c) => ({ ...c, unread: Math.max(1, c.unread) }))

  const send = (convId: string, text: string, replyTo?: string) => {
    const at = \`9:\${String(32 + (seq.current % 20)).padStart(2, "0")} AM\`
    patchConv(convId, (c) => ({ ...c, messages: [...c.messages, m(\`m\${seq.current++}\`, "me", text, "Today", at, {}, replyTo)] }))
    const conv = convs.find((c) => c.id === convId)!
    const others = conv.members.filter((x) => x !== "me")
    const replyMsg = replyTo ? conv.messages.find((x) => x.id === replyTo) : null
    const who = replyMsg && replyMsg.from !== "me" ? replyMsg.from : others.find((x) => personOf(x).status === "online") ?? others[0]!
    const answer = REPLIES.find((r) => r.match.test(text))?.text ?? (conv.kind === "dm" ? "Sounds good 👍" : "Thanks Jordan, that helps.")
    window.setTimeout(() => setTyping({ conv: convId, who }), 700)
    window.setTimeout(() => {
      setTyping((t) => (t?.conv === convId ? null : t))
      patchConv(convId, (c) => ({ ...c, messages: [...c.messages, m(\`m\${seq.current++}\`, who, answer, "Today", at)] }))
    }, 2400)
  }
  const react = (convId: string, msgId: string, emoji: string) =>
    patchConv(convId, (c) => ({
      ...c,
      messages: c.messages.map((x) => {
        if (x.id !== msgId) return x
        const who = x.reactions[emoji] ?? []
        const next = who.includes("me") ? who.filter((p) => p !== "me") : [...who, "me"]
        const reactions = { ...x.reactions }
        if (next.length) reactions[emoji] = next
        else delete reactions[emoji]
        return { ...x, reactions }
      }),
    }))
  const remove = (convId: string, msgId: string) => {
    const before = convs
    patchConv(convId, (c) => ({ ...c, messages: c.messages.filter((x) => x.id !== msgId) }))
    toast("Message deleted", { action: { label: "Undo", onAction: () => setConvs(before) } })
  }

  const startCall = (person: string, kind: CallKind) => {
    setLive({ person, kind, startedAt: Date.now(), connectedAt: null, muted: false, speaker: false, video: kind === "video" })
    goto("calls", [{ id: "call" }])
  }
  const endCall = () => {
    if (!live) return
    const seconds = live.connectedAt ? Math.round((Date.now() - live.connectedAt) / 1000) : 0
    setCalls((list) => [{ id: \`c\${seq.current++}\`, person: live.person, kind: live.kind, dir: "out", when: "Today, now", seconds }, ...list])
    setLive(null)
    setDir("pop")
    setStacks((all) => ({ ...all, calls: [ROOT] }))
    toast(\`Call with \${first(personOf(live.person).name)} ended\`, { description: seconds ? \`Lasted \${clock(seconds)}\` : "Not connected" })
  }

  const unread = convs.reduce((n, c) => n + (c.muted ? 0 : c.unread), 0)
  const unseen = activity.filter((a) => !a.read).length
  return {
    tab, selectTab, screen, stack, dir, push, pop, goto,
    convs, setConvs, patchConv, openConv, markUnread, send, react, remove, typing, drafts, setDrafts,
    calls, live, setLive, now, startCall, endCall,
    activity, setActivity, status, setStatus, prefs, setPrefs, unread, unseen,
  }
}
type ChatApp = ReturnType<typeof useChatApp>

/* ---------------------------------------------------------------- block */

export default function AppTeamChat() {
  const app = useChatApp()
  const phone = useIsPhone()
  return (
    <div data-theme="violet" className="relative bg-background text-foreground">
      {phone ? (
        <div className="h-svh">
          <PhoneApp app={app} />
        </div>
      ) : (
        <div className="flex min-h-svh items-center justify-center gap-16 bg-muted/40 px-6 py-10">
          <section aria-label="About the app" className="hidden max-w-[380px] lg:block">
            <p className="text-[13px] font-medium text-primary">Orbit · iOS and Android</p>
            <h1 className="mt-2 text-[40px] font-semibold leading-[1.06] tracking-tight">Your team, in your pocket, without the noise.</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/70">
              Channels and DMs in one list, mentions that find you, and calls that start from any conversation. Built to be answered with one thumb.
            </p>
            <ul className="mt-6 space-y-3 text-[14px]">
              <li className="flex gap-3"><SmilePlus className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">React and reply.</b> <span className="text-foreground/70">Long-press a message, or use its react button with a keyboard.</span></span></li>
              <li className="flex gap-3"><AtSign className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Mentions first.</b> <span className="text-foreground/70">Activity collects every @ and reply in one place.</span></span></li>
              <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Calls built in.</b> <span className="text-foreground/70">Tap the phone in any chat; the call keeps running while you browse.</span></span></li>
            </ul>
            <p className="mt-8 text-xs text-muted-foreground">Try it: open design-review and reply to Priya. Esc goes back.</p>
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

function PhoneApp({ app }: { app: ChatApp }) {
  const portal = React.useRef<HTMLDivElement>(null)
  const s = app.screen
  const hideTabs = s.id === "chat" || s.id === "call"
  const anim = app.dir === "push" ? "animate-slide-in-right" : app.dir === "pop" ? "animate-fade-in" : undefined
  const key = \`\${app.tab}-\${app.stack.length}-\${s.id}-\${s.id === "chat" ? s.conv : ""}\`
  const onCall = app.live && s.id !== "call"
  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div className={cn("relative flex size-full flex-col overflow-hidden bg-muted/40 text-foreground transition-colors", s.id === "call" && "bg-gradient-to-b from-brand-from to-brand-to text-white")}>
        <StatusBar />
        {onCall ? (
          <AriaButton onPress={() => app.goto("calls", [{ id: "call" }])} className={cn("flex h-9 shrink-0 items-center justify-center gap-2 bg-success text-[13px] font-medium text-success-foreground", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
            <Phone className="size-3.5" /> On a call with {first(personOf(app.live!.person).name)} · {app.live!.connectedAt ? clock((app.now - app.live!.connectedAt) / 1000) : "Calling…"} · Tap to return
          </AriaButton>
        ) : null}
        <div className="relative min-h-0 flex-1">
          {app.tab === "chats" ? <ChatsTab key={key} app={app} anim={anim} />
            : app.tab === "calls" ? <CallsTab key={key} app={app} anim={anim} />
            : app.tab === "activity" ? <ActivityTab key={key} app={app} anim={anim} />
            : <SettingsTab key={key} app={app} anim={anim} />}
        </div>
        <div className={cn("shrink-0 bg-background/90 backdrop-blur-lg", !hideTabs && "border-t", s.id === "call" && "bg-transparent backdrop-blur-none [&_span]:bg-white/85")}>
          {hideTabs ? null : (
            <BottomNav
              position="static"
              className="border-t-0 bg-transparent backdrop-blur-none"
              value={app.tab}
              onChange={(id) => app.selectTab(id as TabId)}
              items={[
                { id: "chats", label: "Chats", icon: <MessageCircle />, badge: app.unread || undefined },
                { id: "calls", label: "Calls", icon: <Phone />, badge: app.calls.some((c) => c.dir === "missed" && c.when.startsWith("Today")) ? true : undefined },
                { id: "activity", label: "Activity", icon: <AtSign />, badge: app.unseen || undefined },
                { id: "settings", label: "Settings", icon: <Settings /> },
              ]}
            />
          )}
          {s.id === "chat" ? null : <HomeIndicator />}
        </div>
        <div ref={portal} />
      </div>
    </UNSAFE_PortalProvider>
  )
}

function ConvAvatar({ c, size = "lg" }: { c: Conversation; size?: "md" | "lg" }) {
  if (c.kind === "channel") {
    return <span className={cn("grid shrink-0 place-items-center rounded-2xl bg-primary/12 text-primary", size === "lg" ? "size-12" : "size-10")}><Hash className={size === "lg" ? "size-6" : "size-5"} /></span>
  }
  const p = personOf(c.members.find((x) => x !== "me")!)
  return <Avatar name={p.name} size={size} status={p.status === "online" ? "online" : p.status === "away" ? "away" : undefined} />
}

/* ---------------------------------------------------------------- chats */

function ChatsTab({ app, anim }: { app: ChatApp; anim?: string }) {
  const s = app.screen
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<"all" | "unread" | "channels" | "dms">("all")
  const [compose, setCompose] = React.useState(false)
  if (s.id === "chat") return <ConversationScreen app={app} anim={anim} id={s.conv} />
  const q = query.trim().toLowerCase()
  const list = app.convs
    .filter((c) => filter === "all" || (filter === "unread" ? c.unread > 0 : filter === "channels" ? c.kind === "channel" : c.kind === "dm"))
    .filter((c) => !q || c.name.toLowerCase().includes(q) || c.messages.some((x) => x.text.toLowerCase().includes(q)))
  const open = (id: string) => { app.openConv(id); app.push({ id: "chat", conv: id }) }
  const openDm = (person: string) => {
    let c = app.convs.find((x) => x.kind === "dm" && x.members.includes(person))
    if (!c) {
      const p = personOf(person)
      c = { id: person, kind: "dm", name: p.name, topic: p.title, members: ["me", person], unread: 0, mention: false, muted: false, messages: [] }
      const fresh = c
      app.setConvs((list) => [fresh, ...list])
    }
    open(c.id)
  }
  return (
    <Screen title="Chats" large anim={anim} actions={
      <AriaButton aria-label="New message" onPress={() => setCompose(true)} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><SquarePen className="size-[22px]" /></AriaButton>
    }>
      <div className="space-y-3 px-4 pb-3">
        <SearchField aria-label="Search chats" placeholder="Search messages and people" value={query} onChange={setQuery} className="[&_input]:h-10 [&_input]:rounded-xl [&_input]:border-transparent [&_input]:bg-muted" />
        <div role="group" aria-label="Filter" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {([["all", "All"], ["unread", "Unread"], ["channels", "Channels"], ["dms", "Direct"]] as const).map(([k, label]) => (
            <AriaButton key={k} aria-pressed={filter === k} onPress={() => { if (filter === k) toast(\`Showing \${label === "All" ? "all chats" : label.toLowerCase()}\`, { description: "Already filtered; pick another to switch." }); setFilter(k) }}
              className={cn("h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium", pressable, filter === k ? "bg-foreground text-background" : "border bg-card text-foreground/80")}>
              {label}{k === "unread" && app.unread ? <span className="ml-1 tabular-nums opacity-70">{app.convs.filter((c) => c.unread).length}</span> : null}
            </AriaButton>
          ))}
        </div>
      </div>
      {list.length ? (
        <ul className="mx-4 mb-8 divide-y overflow-hidden rounded-2xl border bg-card">
          {list.map((c) => {
            const last = c.messages[c.messages.length - 1]
            const who = last ? (last.from === "me" ? "You" : first(personOf(last.from).name)) : ""
            return (
              <li key={c.id}>
                <AriaButton onPress={() => open(c.id)} aria-label={\`\${c.kind === "channel" ? "Channel " : ""}\${c.name}\${c.unread ? \`, \${c.unread} unread\` : ""}\${c.mention ? ", mentions you" : ""}\`}
                  className={cn("flex min-h-[72px] w-full items-center gap-3 px-3.5 py-2.5 text-left data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
                  <ConvAvatar c={c} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className={cn("flex min-w-0 flex-1 items-center gap-1 truncate text-[15.5px]", c.unread ? "font-semibold" : "font-medium")}>
                        <span className="truncate">{c.kind === "channel" ? c.name : c.name}</span>
                        {c.muted ? <BellOff className="size-3.5 shrink-0 text-muted-foreground" aria-label="Muted" /> : null}
                      </span>
                      <span className={cn("shrink-0 text-[12px]", c.unread && !c.muted ? "font-medium text-primary" : "text-muted-foreground")}>{last ? (last.day === "Today" ? last.at : last.day) : ""}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className={cn("line-clamp-2 min-w-0 flex-1 text-[13.5px] leading-snug", c.unread ? "text-foreground/85" : "text-muted-foreground")}>
                        {last ? (app.prefs.previews ? <>{c.kind === "channel" || last.from === "me" ? \`\${who}: \` : ""}{last.text}</> : "New message") : "Say hello 👋"}
                      </span>
                      {c.mention ? <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><AtSign className="size-3" /></span> : null}
                      {c.unread ? <span className={cn("grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums", c.muted ? "bg-muted-foreground/25 text-foreground/70" : "bg-primary text-primary-foreground")}>{c.unread}</span> : null}
                    </span>
                  </span>
                </AriaButton>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="px-8 py-12 text-center">
          <p className="text-[15px] font-semibold">No chats match "{query || filter}"</p>
          <Button variant="ghost" className={cn("mt-2 h-11 text-primary", pressable)} onPress={() => { setQuery(""); setFilter("all") }}>Clear search</Button>
        </div>
      )}

      <AppSheet isOpen={compose} onOpenChange={setCompose} title="New message">
        {(close) => (
          <div className="-mx-4">
            <p className="px-4 pb-2 text-[13px] text-muted-foreground">Start a conversation with someone on your team.</p>
            <ul className="divide-y border-y">
              {PEOPLE.map((p) => (
                <li key={p.id}>
                  <AriaButton onPress={() => { close(); openDm(p.id) }} className={cn("flex min-h-[60px] w-full items-center gap-3 px-4 text-left data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
                    <Avatar name={p.name} status={p.status === "online" ? "online" : p.status === "away" ? "away" : undefined} />
                    <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{p.name}</span><span className="block text-[12.5px] text-muted-foreground">{p.title}</span></span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </AriaButton>
                </li>
              ))}
            </ul>
          </div>
        )}
      </AppSheet>
    </Screen>
  )
}

function Bubble({ msg, mine, group, showName, compact, reply, onActions, onReact }: {
  msg: Message; mine: boolean; group: boolean; showName: boolean; compact: boolean; reply?: Message; onActions: () => void; onReact: (emoji: string) => void
}) {
  const [picked, setPicked] = React.useState(false)
  const { longPressProps } = useLongPress({ accessibilityDescription: "Long press for reactions and reply", onLongPress: onActions })
  // A tap shows the time and keeps the react button visible; Enter (or a long press) opens the actions.
  const { pressProps } = usePress({ onPress: (e) => (e.pointerType === "keyboard" ? onActions() : setPicked((v) => !v)) })
  const author = personOf(msg.from)
  const reactions = Object.entries(msg.reactions)
  return (
    <div className={cn("group/msg flex items-end gap-2", mine ? "flex-row-reverse" : "flex-row", compact ? "pt-0.5" : "pt-1")}>
      {!mine && group ? (showName ? <Avatar name={author.name} size="sm" className="mb-0.5" /> : <span className="w-8 shrink-0" />) : null}
      <div className={cn("flex min-w-0 max-w-[76%] flex-col", mine ? "items-end" : "items-start")}>
        {showName && !mine && group ? <span className="px-3 pb-0.5 text-[12px] font-medium text-muted-foreground">{author.name}</span> : null}
        <div
          {...mergeProps(pressProps, longPressProps)}
          tabIndex={0}
          role="button"
          aria-label={\`\${mine ? "You" : author.name}: \${msg.text}. \${msg.at}\`}
          onContextMenu={(e) => { e.preventDefault(); onActions() }}
          className={cn(
            "select-none rounded-[20px] text-[15px] leading-snug outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-[3px] focus-visible:ring-ring [-webkit-touch-callout:none]",
            compact ? "px-3 py-1.5" : "px-3.5 py-2",
            mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border bg-card",
          )}
        >
          {reply ? (
            <span className={cn("mb-1.5 block border-l-2 pl-2 text-[12.5px] leading-snug", mine ? "border-primary-foreground/60 text-primary-foreground/80" : "border-primary text-muted-foreground")}>
              <span className="block font-semibold">{reply.from === "me" ? "You" : personOf(reply.from).name}</span>
              <span className="line-clamp-1">{reply.text}</span>
            </span>
          ) : null}
          {msg.text.split(/(@Jordan)/).map((part, i) => (part === "@Jordan" ? <span key={i} className={cn("rounded px-0.5 font-semibold", mine ? "bg-primary-foreground/20" : "bg-primary/12 text-primary")}>{part}</span> : <React.Fragment key={i}>{part}</React.Fragment>))}
        </div>
        {reactions.length ? (
          <div className={cn("-mt-1 flex flex-wrap gap-1 px-1.5", mine && "justify-end")}>
            {reactions.map(([emoji, who]) => (
              <AriaButton key={emoji} aria-pressed={who.includes("me")} aria-label={\`\${emoji} \${who.length}, \${who.includes("me") ? "remove your reaction" : "add yours"}\`} onPress={() => onReact(emoji)}
                className={cn("flex h-7 min-w-11 items-center justify-center gap-1 rounded-full border px-2 text-[13px] shadow-xs", pressable, "data-[pressed]:scale-90", who.includes("me") ? "border-primary/40 bg-primary/12" : "bg-card")}>
                <span>{emoji}</span><span className="text-[12px] font-medium tabular-nums text-foreground/75">{who.length}</span>
              </AriaButton>
            ))}
          </div>
        ) : null}
        {picked ? <span className="px-2 pt-0.5 text-[11px] text-muted-foreground animate-fade-in">{msg.day} at {msg.at}</span> : null}
      </div>
      <AriaButton aria-label="React or reply" onPress={onActions} className={cn("mb-1 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground opacity-0 transition-opacity group-hover/msg:opacity-100 data-[focus-visible]:opacity-100", picked && "opacity-100", pressable)}>
        <SmilePlus className="size-[18px]" />
      </AriaButton>
    </div>
  )
}

function ConversationScreen({ app, anim, id }: { app: ChatApp; anim?: string; id: string }) {
  const c = app.convs.find((x) => x.id === id)
  const [actionsFor, setActionsFor] = React.useState<string | null>(null)
  const [replyTo, setReplyTo] = React.useState<string | null>(null)
  const [info, setInfo] = React.useState(false)
  const [leave, setLeave] = React.useState(false)
  const input = React.useRef<HTMLTextAreaElement>(null)
  const end = React.useRef<HTMLDivElement>(null)
  const typing = app.typing?.conv === id ? app.typing.who : null
  React.useEffect(() => { if (end.current) scrollWithin(end.current, "end") }, [c?.messages.length, typing])
  if (!c) return null
  const text = app.drafts[id] ?? ""
  const setText = (v: string) => app.setDrafts((d) => ({ ...d, [id]: v }))
  const group = c.kind === "channel"
  const target = c.messages.find((x) => x.id === actionsFor)
  const replying = c.messages.find((x) => x.id === replyTo)
  const other = c.kind === "dm" ? personOf(c.members.find((x) => x !== "me")!) : null
  const send = () => { const v = text.trim(); if (!v) return; app.send(id, v, replyTo ?? undefined); setText(""); setReplyTo(null) }
  const lastMine = [...c.messages].reverse().find((x) => x.from === "me")

  return (
    <Screen
      title={group ? \`#\${c.name}\` : c.name}
      anim={anim}
      back={{ label: "Chats", onPress: app.pop }}
      titleNode={
        <AriaButton onPress={() => setInfo(true)} aria-label={\`\${group ? "Channel" : "Contact"} info for \${c.name}\`} className={cn("flex h-11 min-w-0 max-w-[170px] flex-col items-center justify-center rounded-lg px-1", pressable)}>
          <span className="flex max-w-full items-center gap-1 truncate text-[15.5px] font-semibold leading-tight">{group ? <Hash className="size-3.5 shrink-0" /> : null}<span className="truncate">{c.name}</span></span>
          <span className="max-w-full truncate text-[11.5px] leading-tight text-muted-foreground">{typing ? \`\${first(personOf(typing).name)} is typing…\` : group ? \`\${c.members.length} members\` : other?.status === "online" ? "Active now" : other?.status === "away" ? "Away" : "Offline"}</span>
        </AriaButton>
      }
      actions={
        <>
          <AriaButton aria-label={\`Call \${c.name}\`} onPress={() => app.startCall(other?.id ?? c.members.find((x) => x !== "me")!, "voice")} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Phone className="size-5" /></AriaButton>
        </>
      }
      footer={
        <div className="-mb-1">
          {replying ? (
            <div className="mb-2 flex items-center gap-2 rounded-xl bg-muted px-3 py-2 animate-slide-in-bottom">
              <Reply className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 text-[12.5px] leading-snug">
                <span className="block font-semibold">Replying to {replying.from === "me" ? "yourself" : personOf(replying.from).name}</span>
                <span className="line-clamp-1 text-muted-foreground">{replying.text}</span>
              </span>
              <AriaButton aria-label="Cancel reply" onPress={() => setReplyTo(null)} className={cn("grid size-9 place-items-center rounded-full text-muted-foreground", pressable)}><X className="size-4" /></AriaButton>
            </div>
          ) : null}
          <form className="flex items-end gap-1.5" onSubmit={(e) => { e.preventDefault(); send() }}>
            <AriaButton aria-label="Attach a file" onPress={() => toast("Attach", { description: "Opens photos and files on a phone." })} className={cn("grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground", pressable)}><Plus className="size-6" /></AriaButton>
            <label className="sr-only" htmlFor={\`composer-\${id}\`}>Message {group ? \`#\${c.name}\` : c.name}</label>
            <textarea
              id={\`composer-\${id}\`}
              ref={input}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={\`Message \${group ? \`#\${c.name}\` : first(c.name)}\`}
              className="max-h-28 min-h-11 flex-1 resize-none rounded-[22px] border bg-card px-4 py-[11px] text-[15px] leading-snug outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/30 [field-sizing:content]"
            />
            <AriaButton type="submit" aria-label="Send" isDisabled={!text.trim()} className={cn("grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground data-[disabled]:opacity-40", pressable, "data-[pressed]:scale-90")}><Send className="size-[18px]" /></AriaButton>
          </form>
          <HomeIndicator />
        </div>
      }
    >
      {c.pinned ? (
        <AriaButton onPress={() => setInfo(true)} className={cn("mx-3 mb-1 flex w-[calc(100%-1.5rem)] items-center gap-2 rounded-xl border bg-card px-3 py-2 text-left", pressable)}>
          <Pin className="size-4 shrink-0 text-primary" /><span className="min-w-0 flex-1 truncate text-[13px]">{c.pinned}</span>
        </AriaButton>
      ) : null}
      <div role="log" aria-label={\`Messages in \${c.name}\`} className="px-2.5 pb-3">
        {c.messages.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <ConvAvatar c={c} />
            <p className="mt-3 text-[15px] font-semibold">This is the start of your conversation with {c.name}</p>
          </div>
        ) : null}
        {c.messages.map((msg, i) => {
          const prev = c.messages[i - 1]
          const newDay = !prev || prev.day !== msg.day
          const showName = newDay || prev!.from !== msg.from
          return (
            <React.Fragment key={msg.id}>
              {newDay ? (
                <div className="flex items-center gap-3 px-2 py-3" role="separator" aria-label={msg.day}>
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-[11.5px] font-medium text-muted-foreground">{msg.day} · {msg.at}</span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              ) : null}
              <div className={cn(showName && !newDay && "pt-2")}>
                <Bubble msg={msg} mine={msg.from === "me"} group={group} showName={showName} compact={app.prefs.compact}
                  reply={msg.replyTo ? c.messages.find((x) => x.id === msg.replyTo) : undefined}
                  onActions={() => setActionsFor(msg.id)} onReact={(emoji) => app.react(id, msg.id, emoji)} />
              </div>
              {msg.id === lastMine?.id && i === c.messages.length - 1 && app.prefs.receipts ? <p className="px-3 pt-0.5 text-right text-[11px] text-muted-foreground">{typing ? "Seen" : "Delivered"}</p> : null}
            </React.Fragment>
          )
        })}
        {typing ? (
          <div className="flex items-end gap-2 pt-2" aria-live="polite" aria-label={\`\${first(personOf(typing).name)} is typing\`}>
            {group ? <Avatar name={personOf(typing).name} size="sm" /> : null}
            <span className="flex gap-1 rounded-[20px] rounded-bl-md border bg-card px-3.5 py-3">
              {[0, 150, 300].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: \`\${d}ms\` }} />)}
            </span>
          </div>
        ) : null}
        <div ref={end} />
      </div>

      <AppSheet isOpen={!!target} onOpenChange={(o) => { if (!o) setActionsFor(null) }} title="Message">
        {(close) => target ? (
          <div>
            <p className="line-clamp-2 rounded-xl bg-muted px-3 py-2 text-[13.5px] text-muted-foreground">{target.from === "me" ? "You" : personOf(target.from).name}: {target.text}</p>
            <div role="group" aria-label="React" className="mt-3 flex justify-between">
              {QUICK_REACTIONS.map((e) => (
                <AriaButton key={e} aria-label={\`React \${e}\`} aria-pressed={(target.reactions[e] ?? []).includes("me")} onPress={() => { app.react(id, target.id, e); close() }}
                  className={cn("grid size-12 place-items-center rounded-full text-[24px]", pressable, "data-[pressed]:scale-90", (target.reactions[e] ?? []).includes("me") ? "bg-primary/15" : "bg-muted")}>{e}</AriaButton>
              ))}
            </div>
            <div className="mt-4 divide-y overflow-hidden rounded-2xl border">
              <SheetRow icon={<Reply />} label="Reply" onPress={() => { setReplyTo(target.id); close(); window.setTimeout(() => input.current?.focus(), 350) }} />
              <SheetRow icon={<Copy />} label="Copy text" onPress={() => { navigator.clipboard?.writeText(target.text).catch(() => {}); close(); toast.success("Copied") }} />
              {target.from === "me" ? <SheetRow icon={<Trash2 />} label="Delete message" destructive onPress={() => { close(); app.remove(id, target.id) }} /> : null}
            </div>
          </div>
        ) : null}
      </AppSheet>

      <AppSheet isOpen={info} onOpenChange={setInfo} title={group ? \`#\${c.name}\` : c.name}>
        {(close) => (
          <div>
            <div className="flex flex-col items-center pb-4 text-center">
              <ConvAvatar c={c} />
              <p className="mt-2 text-[14px] text-muted-foreground">{c.topic}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: <Phone />, label: "Call", onPress: () => { close(); app.startCall(other?.id ?? c.members.find((x) => x !== "me")!, "voice") } },
                { icon: <Video />, label: "Video", onPress: () => { close(); app.startCall(other?.id ?? c.members.find((x) => x !== "me")!, "video") } },
                { icon: c.muted ? <Bell /> : <BellOff />, label: c.muted ? "Unmute" : "Mute", onPress: () => { app.patchConv(id, (x) => ({ ...x, muted: !x.muted })); toast(c.muted ? "Notifications on" : "Muted", { description: c.muted ? \`You'll hear about new messages in \${c.name}.\` : "You'll still see @mentions." }) } },
              ].map((b) => (
                <AriaButton key={b.label} onPress={b.onPress} className={cn("flex h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-muted text-[12.5px] font-medium text-primary [&_svg]:size-5", pressable)}>{b.icon}{b.label}</AriaButton>
              ))}
            </div>
            {c.pinned ? (
              <div className="mt-4 rounded-2xl border p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-wide text-muted-foreground"><Pin className="size-3.5" /> Pinned</p>
                <p className="mt-1 text-[14px]">{c.pinned}</p>
              </div>
            ) : null}
            <p className="px-1 pb-1.5 pt-4 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">{c.members.length} members</p>
            <ul className="divide-y overflow-hidden rounded-2xl border">
              {c.members.map((mId) => {
                const p = personOf(mId)
                return (
                  <li key={mId} className="flex min-h-[52px] items-center gap-3 px-3">
                    <Avatar name={p.name} size="sm" status={p.status === "online" ? "online" : p.status === "away" ? "away" : undefined} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] font-medium">{p.name}{mId === "me" ? " (you)" : ""}</span><span className="block truncate text-[12px] text-muted-foreground">{p.title}</span></span>
                    {mId !== "me" ? <AriaButton aria-label={\`Message \${p.name}\`} onPress={() => { close(); const dm = app.convs.find((x) => x.kind === "dm" && x.members.includes(mId)); if (dm && dm.id !== id) { app.openConv(dm.id); app.goto("chats", [{ id: "chat", conv: dm.id }]) } else toast(\`You're already chatting with \${first(p.name)}\`) }} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><MessageCircle className="size-[18px]" /></AriaButton> : null}
                  </li>
                )
              })}
            </ul>
            <div className="mt-4 divide-y overflow-hidden rounded-2xl border">
              <SheetRow icon={<Bell />} label="Mark as unread" onPress={() => { app.markUnread(id); close(); app.pop() }} />
              {group ? <SheetRow icon={<LogOut />} label={leave ? "Tap again to leave" : "Leave channel"} destructive onPress={() => {
                if (!leave) { setLeave(true); return }
                const before = app.convs
                close(); app.pop()
                app.setConvs((list) => list.filter((x) => x.id !== id))
                toast(\`Left #\${c.name}\`, { description: "It's gone from your chat list.", action: { label: "Undo", onAction: () => app.setConvs(before) } })
              }} /> : null}
            </div>
          </div>
        )}
      </AppSheet>
    </Screen>
  )
}

function SheetRow({ icon, label, onPress, destructive }: { icon: React.ReactNode; label: string; onPress: () => void; destructive?: boolean }) {
  return (
    <AriaButton onPress={onPress} className={cn("flex min-h-[52px] w-full items-center gap-3 px-3.5 text-left text-[15px] data-[pressed]:bg-muted [&_svg]:size-[18px]", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset", destructive ? "text-destructive" : "")}>
      <span className={destructive ? "" : "text-primary"}>{icon}</span>{label}
    </AriaButton>
  )
}

/* ---------------------------------------------------------------- calls */

function CallsTab({ app, anim }: { app: ChatApp; anim?: string }) {
  const s = app.screen
  const [filter, setFilter] = React.useState<"all" | "missed">("all")
  const [picker, setPicker] = React.useState(false)
  if (s.id === "call") return <CallScreen app={app} anim={anim} />
  const list = app.calls.filter((c) => filter === "all" || c.dir === "missed")
  return (
    <Screen title="Calls" large anim={anim} actions={
      <AriaButton aria-label="New call" onPress={() => setPicker(true)} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Plus className="size-6" /></AriaButton>
    }>
      <div className="px-4 pb-3">
        <SegmentedControl aria-label="Call filter" fullWidth value={filter} onChange={(v) => setFilter(v as "all" | "missed")}>
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          <SegmentedControlItem value="missed">Missed</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <ul className="mx-4 mb-8 divide-y overflow-hidden rounded-2xl border bg-card">
        {list.map((c) => {
          const p = personOf(c.person)
          const DirIcon = c.dir === "missed" ? PhoneMissed : c.dir === "in" ? PhoneIncoming : PhoneOutgoing
          return (
            <li key={c.id} className="flex min-h-[64px] items-center">
              <AriaButton onPress={() => app.startCall(c.person, c.kind)} aria-label={\`Call \${p.name} back, \${c.kind}\`} className={cn("flex min-h-[64px] min-w-0 flex-1 items-center gap-3 py-2 pl-3.5 text-left data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
                <Avatar name={p.name} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-[15.5px] font-medium", c.dir === "missed" && "text-destructive")}>{p.name}</span>
                  <span className="flex items-center gap-1 text-[12.5px] text-muted-foreground"><DirIcon className="size-3.5" />{c.kind === "video" ? "Video" : "Voice"} · {c.dir === "missed" ? "Missed" : clock(c.seconds)}</span>
                </span>
                <span className="text-[12px] text-muted-foreground">{c.when.replace(/, .*/, "")}</span>
              </AriaButton>
              <AriaButton aria-label={\`Message \${p.name}\`} onPress={() => { const dm = app.convs.find((x) => x.kind === "dm" && x.members.includes(c.person)); if (dm) { app.openConv(dm.id); app.goto("chats", [{ id: "chat", conv: dm.id }]) } else toast(\`No chat with \${first(p.name)} yet\`, { description: "Start one from Chats › New message." }) }}
                className={cn("mr-1.5 grid size-11 shrink-0 place-items-center rounded-full text-primary", pressable)}><MessageCircle className="size-5" /></AriaButton>
            </li>
          )
        })}
        {list.length === 0 ? <li className="px-4 py-8 text-center text-[14px] text-muted-foreground">No missed calls</li> : null}
      </ul>

      <AppSheet isOpen={picker} onOpenChange={setPicker} title="New call">
        {(close) => (
          <ul className="-mx-4 divide-y border-y">
            {PEOPLE.map((p) => (
              <li key={p.id} className="flex min-h-[60px] items-center gap-3 px-4">
                <Avatar name={p.name} status={p.status === "online" ? "online" : p.status === "away" ? "away" : undefined} />
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{p.name}</span><span className="block text-[12.5px] text-muted-foreground">{p.title}</span></span>
                <AriaButton aria-label={\`Voice call \${p.name}\`} onPress={() => { close(); app.startCall(p.id, "voice") }} className={cn("grid size-11 place-items-center rounded-full bg-primary/10 text-primary", pressable)}><Phone className="size-[18px]" /></AriaButton>
                <AriaButton aria-label={\`Video call \${p.name}\`} onPress={() => { close(); app.startCall(p.id, "video") }} className={cn("grid size-11 place-items-center rounded-full bg-primary/10 text-primary", pressable)}><Video className="size-[18px]" /></AriaButton>
              </li>
            ))}
          </ul>
        )}
      </AppSheet>
    </Screen>
  )
}

function CallScreen({ app, anim }: { app: ChatApp; anim?: string }) {
  const c = app.live
  if (!c) {
    return (
      <Screen title="Call" anim={anim} back={{ label: "Calls", onPress: app.pop }}>
        <p className="px-6 py-12 text-center text-muted-foreground">The call has ended.</p>
      </Screen>
    )
  }
  const p = personOf(c.person)
  const toggle = (k: "muted" | "speaker" | "video") => app.setLive((x) => (x ? { ...x, [k]: !x[k] } : x))
  const controls = [
    { k: "muted" as const, on: c.muted, label: c.muted ? "Unmute" : "Mute", icon: c.muted ? <MicOff /> : <Mic /> },
    { k: "speaker" as const, on: c.speaker, label: "Speaker", icon: <Volume2 /> },
    { k: "video" as const, on: c.video, label: c.video ? "Camera on" : "Camera", icon: c.video ? <Video /> : <VideoOff /> },
  ]
  return (
    <div className={cn("absolute inset-0 flex flex-col items-center px-6 pb-8 pt-4 text-white", anim)}
      onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); app.pop() } }}>
      <div className="flex w-full justify-start">
        <AriaButton autoFocus aria-label="Minimise call" onPress={app.pop} className={cn("grid size-11 place-items-center rounded-full bg-white/15", pressable)}><ChevronLeft className="size-6" /></AriaButton>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <span className="relative grid place-items-center">
          {!c.connectedAt ? <span className="absolute inset-0 animate-ping rounded-full bg-white/25" /> : null}
          <Avatar name={p.name} size="xl" className="rounded-full ring-4 ring-white/25 [&>span:first-child]:size-28 [&>span:first-child]:text-3xl" />
        </span>
        <h1 className="mt-5 text-[28px] font-semibold tracking-tight">{p.name}</h1>
        <p role="timer" aria-live="off" className="mt-1 text-[17px] tabular-nums opacity-85">{c.connectedAt ? clock((app.now - c.connectedAt) / 1000) : \`\${c.kind === "video" ? "Video" : "Voice"} calling…\`}</p>
        {c.muted ? <Badge className="mt-3 border-transparent bg-white/20 text-white"><MicOff /> You're muted</Badge> : null}
      </div>
      <div className="grid w-full grid-cols-3 gap-4">
        {controls.map((b) => (
          <div key={b.k} className="flex flex-col items-center gap-1.5">
            <AriaButton aria-label={b.label} aria-pressed={b.on} onPress={() => toggle(b.k)}
              className={cn("grid size-16 place-items-center rounded-full [&_svg]:size-7", pressable, "data-[pressed]:scale-90", b.on ? "bg-white text-primary" : "bg-white/18")}>{b.icon}</AriaButton>
            <span className="text-[12.5px] opacity-90">{b.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-col items-center gap-1.5">
        <AriaButton aria-label="End call" onPress={app.endCall} className={cn("grid size-[72px] place-items-center rounded-full bg-destructive text-destructive-foreground shadow-lg", pressable, "data-[pressed]:scale-90")}><Phone className="size-8 rotate-[135deg]" /></AriaButton>
        <span className="text-[12.5px] opacity-90">End</span>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- activity */

function ActivityTab({ app, anim }: { app: ChatApp; anim?: string }) {
  const [filter, setFilter] = React.useState<"all" | "mention">("all")
  const list = app.activity.filter((a) => filter === "all" || a.kind === "mention")
  const open = (a: ActivityItem) => {
    app.setActivity((l) => l.map((x) => (x.id === a.id ? { ...x, read: true } : x)))
    app.openConv(a.conv)
    app.goto("chats", [{ id: "chat", conv: a.conv }])
  }
  return (
    <Screen title="Activity" large anim={anim} actions={
      <AriaButton isDisabled={!app.unseen} onPress={() => { app.setActivity((l) => l.map((x) => ({ ...x, read: true }))); toast("All caught up") }} className={cn("h-11 rounded-lg px-2 text-[15px] font-medium text-primary data-[disabled]:opacity-40", pressable)}>Mark all read</AriaButton>
    }>
      <div className="px-4 pb-3">
        <SegmentedControl aria-label="Activity filter" fullWidth value={filter} onChange={(v) => setFilter(v as "all" | "mention")}>
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          <SegmentedControlItem value="mention">Mentions</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <ul className="mx-4 mb-8 divide-y overflow-hidden rounded-2xl border bg-card">
        {list.map((a) => {
          const p = personOf(a.from)
          const conv = app.convs.find((c) => c.id === a.conv)
          return (
            <li key={a.id}>
              <AriaButton onPress={() => open(a)} className={cn("flex w-full items-start gap-3 px-3.5 py-3 text-left data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset", !a.read && "bg-primary/[0.04]")}>
                <span className="relative">
                  <Avatar name={p.name} />
                  <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-card [&_svg]:size-3">{a.kind === "mention" ? <AtSign /> : a.kind === "reply" ? <Reply /> : <SmilePlus />}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 truncate text-[14px]"><b className="font-semibold">{p.name}</b> <span className="text-muted-foreground">{a.kind === "mention" ? "mentioned you" : a.kind === "reply" ? "replied" : ""} in {conv?.kind === "channel" ? \`#\${conv.name}\` : "a DM"}</span></span>
                    <span className="shrink-0 text-[12px] text-muted-foreground">{a.when}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-foreground/85">{a.text}</span>
                </span>
                {!a.read ? <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
              </AriaButton>
            </li>
          )
        })}
      </ul>
    </Screen>
  )
}

/* ---------------------------------------------------------------- settings */

function SettingsTab({ app, anim }: { app: ChatApp; anim?: string }) {
  const [signOut, setSignOut] = React.useState(false)
  const statusLabel = { active: "Active", away: "Away", dnd: "Do not disturb" }[app.status]
  return (
    <Screen title="Settings" large anim={anim}>
      <div className="mx-4 rounded-2xl border bg-card p-3.5">
        <div className="flex items-center gap-3.5">
          <Avatar name={ME.name} size="xl" status={app.status === "active" ? "online" : app.status === "away" ? "away" : "busy"} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[18px] font-semibold tracking-tight">{ME.name}</p>
            <p className="text-[13px] text-muted-foreground">{ME.title} · {statusLabel}</p>
          </div>
        </div>
        <StatusPicker value={app.status} onChange={(v) => { app.setStatus(v); toast(\`Status: \${{ active: "Active", away: "Away", dnd: "Do not disturb" }[v]}\`, { description: v === "dnd" ? "Notifications are paused until you change it." : undefined }) }} />
      </div>

      <h2 className="px-5 pb-1.5 pt-6 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">Notifications</h2>
      <div className="mx-4 divide-y overflow-hidden rounded-2xl border bg-card">
        <ToggleRow label="Push notifications" detail={app.status === "dnd" ? "Paused by Do not disturb" : "New messages and calls"} value={app.prefs.push} onChange={(v) => app.setPrefs((p) => ({ ...p, push: v }))} />
        <ToggleRow label="Mentions and DMs only" detail="Skip channel chatter" value={app.prefs.mentionsOnly} isDisabled={!app.prefs.push} onChange={(v) => app.setPrefs((p) => ({ ...p, mentionsOnly: v }))} />
        <ToggleRow label="Message previews" detail="Show text in the chat list" value={app.prefs.previews} onChange={(v) => app.setPrefs((p) => ({ ...p, previews: v }))} />
        <ToggleRow label="Sounds" detail="Play a sound for new messages" value={app.prefs.sounds} onChange={(v) => app.setPrefs((p) => ({ ...p, sounds: v }))} />
      </div>

      <h2 className="px-5 pb-1.5 pt-6 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">Chats</h2>
      <div className="mx-4 divide-y overflow-hidden rounded-2xl border bg-card">
        <ToggleRow label="Read receipts" detail="Let people see when you've read" value={app.prefs.receipts} onChange={(v) => app.setPrefs((p) => ({ ...p, receipts: v }))} />
        <ToggleRow label="Compact messages" detail="Tighter bubbles, more on screen" value={app.prefs.compact} onChange={(v) => app.setPrefs((p) => ({ ...p, compact: v }))} />
      </div>

      <div className="mx-4 mt-5 divide-y overflow-hidden rounded-2xl border bg-card">
        <Row icon={<Moon />} label="Quiet hours" detail="Weeknights 7 PM to 8 AM" onPress={() => toast("Quiet hours", { description: "Weeknights 7 PM to 8 AM, and all weekend." })} />
        <Row icon={<Users />} label="Workspace" detail="Orbit · 48 members" onPress={() => toast("Orbit workspace", { description: "48 members, 23 channels." })} />
        <Row icon={<User />} label="Account" detail="jordan.lee@example.com" onPress={() => toast("Account", { description: "Manage your sign-in on the web." })} />
      </div>
      <div className="mx-4 mb-8 mt-5 divide-y overflow-hidden rounded-2xl border bg-card">
        <Row icon={<LogOut />} tone="bg-destructive/10 text-destructive" label="Sign out" destructive chevron={false} onPress={() => setSignOut(true)} />
      </div>

      <AppSheet isOpen={signOut} onOpenChange={setSignOut} title="Sign out of Orbit?">
        {(close) => (
          <div>
            <p className="text-[14px] leading-relaxed text-muted-foreground">You'll stop getting notifications on this phone until you sign back in.</p>
            <Button variant="destructive" className={cn("mt-5 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => { close(); toast("Signed out", { description: "This is a demo, so you're still here." }) }}>Sign out</Button>
            <Button variant="ghost" className={cn("mt-2 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={close}>Cancel</Button>
          </div>
        )}
      </AppSheet>
    </Screen>
  )
}

function StatusPicker({ value, onChange }: { value: "active" | "away" | "dnd"; onChange: (v: "active" | "away" | "dnd") => void }) {
  return (
    <RadioGroup aria-label="Status" orientation="horizontal" value={value} onChange={(v) => onChange(v as typeof value)} className="mt-3 grid grid-cols-3 gap-2">
      {([["active", "Active", "bg-success"], ["away", "Away", "bg-warning"], ["dnd", "Busy", "bg-destructive"]] as const).map(([k, label, dot]) => (
        <Choice key={k} value={k} className={cn("flex h-11 items-center justify-center gap-1.5 rounded-xl border text-[14px] font-medium", value === k ? "border-primary bg-primary/10 text-primary" : "bg-background")}>
          <span className={cn("size-2 rounded-full", dot)} />{label}
        </Choice>
      ))}
    </RadioGroup>
  )
}

function ToggleRow({ label, detail, value, onChange, isDisabled }: { label: string; detail: string; value: boolean; onChange: (v: boolean) => void; isDisabled?: boolean }) {
  return (
    <div className="flex min-h-[56px] items-center px-3.5 py-2">
      <Switch size="lg" labelPosition="start" isSelected={value} isDisabled={isDisabled} onChange={onChange} description={detail}>
        <span className="text-[15px] font-normal">{label}</span>
      </Switch>
    </div>
  )
}
`;export{e as default};