var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { UNSAFE_PortalProvider } from "react-aria"
import { Button as AriaButton, CheckboxButton, CheckboxField, Dialog, Heading, Modal, ModalOverlay, RadioButton, RadioField, RadioGroup } from "react-aria-components"
import {
  Bell, Calendar, CalendarCheck, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, CreditCard, Fridge, Gift, Home, LifeBuoy, LogOut,
  MapPin, MessageCircle, Minus, Oven, Package, PawPrint, Phone, Plus, Repeat, Send, ShieldCheck, SparkleClean, SprayBottle, Star, Trash2,
  User, Van, WashingMachine, WindowClean, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { BottomNav } from "@/components/ui/bottom-nav"
import { CheckboxIndicator } from "@/components/ui/checkbox"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Progress } from "@/components/ui/progress"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SheetKeyframes } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tab, TabList, Tabs } from "@/components/ui/tabs"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import { cn, formatCurrency, scrollWithin } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mobile app: home cleaning bookings",
  description: "A native-feeling phone app for booking a home clean with Northwind Home: a step-by-step booking flow (service, rooms with steppers, add-ons, date and time, review with the price), upcoming and past bookings with a live \\"on the way\\" tracker, a reschedule sheet, a chat with the cleaner and an account with payment methods. Tab bar, pushed screens with a back button, bottom sheets, large titles and 44px tap targets. Shown in a device frame beside a short explanation, and full-bleed on a real phone.",
  category: "Mobile apps",
  tags: ["mobile app", "ios", "booking", "home services", "cleaning", "on-demand", "tab bar", "bottom sheet", "stepper", "chat", "tracking", "device frame"],
  agent: "Use as the start of a consumer booking app (cleaning, lawn care, handyman). Replace SERVICES (base price, per-room prices, hours), ADDONS, SLOTS, CLEANERS, the starting BOOKINGS and USER. Price is derived in priceOf(). Navigation is a per-tab stack in useHomeApp (push, pop, goto) so state survives switching tabs and the frame/full-screen modes. Wire Book, Reschedule, Cancel, the chat composer and Save card to your API. Below 640px the device frame is dropped and the app fills the screen.",
  height: 900,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const USER = { name: "Sam Carter", email: "sam.carter@example.com", phone: "(512) 555-0147", address: "1420 Oak Ridge Dr, Apt 3B", city: "Austin, TX 78704", since: "2024" }

type ServiceId = "standard" | "deep" | "move"
type Service = { id: ServiceId; name: string; blurb: string; base: number; perBed: number; perBath: number; hours: number; icon: React.ComponentType<{ className?: string }> }
const SERVICES: Service[] = [
  { id: "standard", name: "Standard clean", blurb: "Dusting, floors, kitchen surfaces and bathrooms.", base: 89, perBed: 18, perBath: 22, hours: 2.5, icon: SprayBottle },
  { id: "deep", name: "Deep clean", blurb: "Standard plus baseboards, grout, inside cabinets and behind appliances.", base: 149, perBed: 28, perBath: 32, hours: 4, icon: SparkleClean },
  { id: "move", name: "Move-out clean", blurb: "An empty home, top to bottom, inside every cupboard and closet.", base: 199, perBed: 35, perBath: 35, hours: 5, icon: Package },
]

type Addon = { id: string; name: string; price: number; icon: React.ComponentType<{ className?: string }> }
const ADDONS: Addon[] = [
  { id: "fridge", name: "Inside the fridge", price: 25, icon: Fridge },
  { id: "oven", name: "Inside the oven", price: 25, icon: Oven },
  { id: "windows", name: "Interior windows", price: 40, icon: WindowClean },
  { id: "laundry", name: "Wash and fold a load", price: 20, icon: WashingMachine },
  { id: "pets", name: "Pet hair treatment", price: 15, icon: PawPrint },
]

type Frequency = "once" | "biweekly" | "monthly"
const FREQUENCIES: { id: Frequency; label: string; off: number }[] = [
  { id: "once", label: "Once", off: 0 },
  { id: "biweekly", label: "Every 2 wks", off: 0.15 },
  { id: "monthly", label: "Monthly", off: 0.1 },
]
const FEE = 4

/** Days are December 2026; today is Tuesday Dec 1. */
const TODAY = 1
const DAYS = Array.from({ length: 10 }, (_, i) => TODAY + 1 + i)
const SLOTS = ["8:00 AM", "10:30 AM", "1:00 PM", "3:30 PM"]
const isFull = (day: number, slot: string) => (day * 7 + SLOTS.indexOf(slot) * 3) % 5 === 0

type Cleaner = { id: string; name: string; rating: number; jobs: number; note: string }
const CLEANERS: Cleaner[] = [
  { id: "ana", name: "Ana Ruiz", rating: 4.9, jobs: 412, note: "Your usual cleaner · 6 visits together" },
  { id: "marcus", name: "Marcus Lee", rating: 4.8, jobs: 238, note: "Deep clean specialist" },
  { id: "priya", name: "Priya Nair", rating: 5.0, jobs: 167, note: "Move-out and deep cleans" },
]

type Status = "today" | "upcoming" | "past" | "cancelled"
type Booking = {
  id: string; service: ServiceId; beds: number; baths: number; addons: string[]; frequency: Frequency
  day: number; month: "Oct" | "Nov" | "Dec"; slot: string; cleaner: string; status: Status; rating?: number; card: string
}
const BOOKINGS: Booking[] = [
  { id: "NW-2291", service: "standard", beds: 2, baths: 1, addons: ["fridge"], frequency: "biweekly", day: 1, month: "Dec", slot: "10:30 AM", cleaner: "ana", status: "today", card: "visa" },
  { id: "NW-2340", service: "deep", beds: 2, baths: 2, addons: ["oven", "windows"], frequency: "once", day: 15, month: "Dec", slot: "1:00 PM", cleaner: "marcus", status: "upcoming", card: "visa" },
  { id: "NW-2188", service: "standard", beds: 2, baths: 1, addons: [], frequency: "biweekly", day: 17, month: "Nov", slot: "10:30 AM", cleaner: "ana", status: "past", rating: 5, card: "visa" },
  { id: "NW-2104", service: "standard", beds: 2, baths: 1, addons: ["pets"], frequency: "biweekly", day: 3, month: "Nov", slot: "10:30 AM", cleaner: "ana", status: "past", card: "visa" },
  { id: "NW-1987", service: "move", beds: 1, baths: 1, addons: ["fridge", "oven"], frequency: "once", day: 20, month: "Oct", slot: "8:00 AM", cleaner: "priya", status: "past", rating: 5, card: "mc" },
]

type Card = { id: string; brand: "Visa" | "Mastercard" | "Amex"; last4: string; exp: string }
const CARDS: Card[] = [
  { id: "visa", brand: "Visa", last4: "4242", exp: "08/28" },
  { id: "mc", brand: "Mastercard", last4: "8817", exp: "02/27" },
]

type Msg = { id: string; from: "me" | "them"; text: string; at: string }
type Thread = { id: string; name: string; role: string; messages: Msg[]; unread: number }
const THREADS: Thread[] = [
  {
    id: "ana", name: "Ana Ruiz", role: "Your cleaner today", unread: 2, messages: [
      { id: "a1", from: "them", text: "Hi Sam! Thanks for booking again 😊", at: "Yesterday" },
      { id: "a2", from: "me", text: "Of course! Same as last time, and the fridge please.", at: "Yesterday" },
      { id: "a3", from: "them", text: "I'm on my way, should be there around 10:40.", at: "10:21 AM" },
      { id: "a4", from: "them", text: "Is the side gate open, or should I use the front door?", at: "10:22 AM" },
    ],
  },
  {
    id: "support", name: "Northwind support", role: "Usually replies in 5 min", unread: 0, messages: [
      { id: "s1", from: "them", text: "Your $20 referral credit from Jordan has been added. It applies to your next booking automatically.", at: "Nov 18" },
    ],
  },
]
const QUICK_REPLIES = ["Front door is open", "Key's under the mat", "Running late is fine"]

/* ---------------------------------------------------------------- helpers */

const serviceOf = (id: ServiceId) => SERVICES.find((s) => s.id === id)!
const cleanerOf = (id: string) => CLEANERS.find((c) => c.id === id)!
const money = (n: number) => formatCurrency(n, "USD").replace(/\\.00$/, "")
const weekday = (month: string, day: number) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, ["Oct", "Nov", "Dec"].indexOf(month) + 9, day)))
const dateLabel = (b: { month: string; day: number }) => (b.month === "Dec" && b.day === TODAY ? "Today" : \`\${weekday(b.month, b.day)}, \${b.month} \${b.day}\`)

type Draft = { service: ServiceId; beds: number; baths: number; addons: string[]; frequency: Frequency; day: number | null; slot: string | null; card: string }
const NEW_DRAFT: Draft = { service: "standard", beds: 2, baths: 1, addons: [], frequency: "once", day: null, slot: null, card: "visa" }

function priceOf(d: Pick<Draft, "service" | "beds" | "baths" | "addons" | "frequency">) {
  const s = serviceOf(d.service)
  const rooms = s.base + s.perBed * Math.max(0, d.beds - 1) + s.perBath * Math.max(0, d.baths - 1)
  const extras = d.addons.reduce((sum, id) => sum + (ADDONS.find((a) => a.id === id)?.price ?? 0), 0)
  const off = Math.round((rooms + extras) * (FREQUENCIES.find((f) => f.id === d.frequency)?.off ?? 0))
  return { rooms, extras, off, fee: FEE, total: rooms + extras - off + FEE }
}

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

type TabId = "home" | "bookings" | "messages" | "account"
type ScreenRef =
  | { id: "root" }
  | { id: "book-service" } | { id: "book-home" } | { id: "book-time" } | { id: "book-review" } | { id: "book-done"; booking: string }
  | { id: "booking"; booking: string }
  | { id: "chat"; thread: string }
  | { id: "profile" } | { id: "payments" }
const ROOT: ScreenRef = { id: "root" }

function useHomeApp() {
  const [tab, setTab] = React.useState<TabId>("home")
  const [stacks, setStacks] = React.useState<Record<TabId, ScreenRef[]>>({ home: [ROOT], bookings: [ROOT], messages: [ROOT], account: [ROOT] })
  const [dir, setDir] = React.useState<"push" | "pop" | "none">("none")
  const [bookings, setBookings] = React.useState(BOOKINGS)
  const [draft, setDraft] = React.useState<Draft>(NEW_DRAFT)
  const [threads, setThreads] = React.useState(THREADS)
  const [typing, setTyping] = React.useState<string | null>(null)
  const [cards, setCards] = React.useState(CARDS)
  const [defaultCard, setDefaultCard] = React.useState("visa")
  const [user, setUser] = React.useState(USER)
  const [notify, setNotify] = React.useState({ onTheWay: true, reminders: true, offers: false })
  // Live tracking for today's clean: minutes away, then arrived, then cleaning.
  const [eta, setEta] = React.useState(12)
  const [stage, setStage] = React.useState(1)
  const seq = React.useRef(100)

  React.useEffect(() => {
    if (stage >= 3) return
    const id = window.setInterval(() => {
      setEta((m) => {
        if (m > 1) return m - 1
        setStage((s) => Math.min(3, s + 1))
        return 0
      })
    }, stage === 1 ? 3000 : 6000)
    return () => window.clearInterval(id)
  }, [stage])

  const stack = stacks[tab]
  const screen = stack[stack.length - 1]!
  const push = (s: ScreenRef) => { setDir("push"); setStacks((all) => ({ ...all, [tab]: [...all[tab], s] })) }
  const pop = () => { setDir("pop"); setStacks((all) => ({ ...all, [tab]: all[tab].length > 1 ? all[tab].slice(0, -1) : all[tab] })) }
  const popTo = (id: ScreenRef["id"]) => {
    setDir("pop")
    setStacks((all) => { const i = all[tab].findIndex((s) => s.id === id); return i < 0 ? all : { ...all, [tab]: all[tab].slice(0, i + 1) } })
  }
  /** Jump to a tab with a given stack (deep link). */
  const goto = (t: TabId, path: ScreenRef[]) => { setDir("push"); setStacks((all) => ({ ...all, [t]: [ROOT, ...path] })); setTab(t) }
  const selectTab = (t: TabId) => {
    setDir("none")
    if (t === tab) setStacks((all) => ({ ...all, [t]: [ROOT] }))
    else setTab(t)
  }

  const book = () => {
    if (draft.day == null || !draft.slot) return
    const id = \`NW-\${2400 + seq.current++}\`
    const cleaner = draft.service === "standard" ? "ana" : draft.service === "deep" ? "marcus" : "priya"
    const b: Booking = { id, service: draft.service, beds: draft.beds, baths: draft.baths, addons: draft.addons, frequency: draft.frequency, day: draft.day, month: "Dec", slot: draft.slot, cleaner, status: "upcoming", card: draft.card }
    setBookings((list) => [b, ...list])
    setDir("push")
    setStacks((all) => ({ ...all, home: [ROOT, { id: "book-done", booking: id }] }))
    setDraft({ ...NEW_DRAFT, card: defaultCard })
    toast.success("Clean booked", { description: \`\${serviceOf(b.service).name} · \${dateLabel(b)} at \${b.slot}\` })
  }
  const reschedule = (id: string, day: number, slot: string) => {
    const before = bookings
    setBookings((list) => list.map((b) => (b.id === id ? { ...b, day, month: "Dec", slot, status: day === TODAY ? "today" : "upcoming" } : b)))
    toast.success("Rescheduled", { description: \`Now \${weekday("Dec", day)}, Dec \${day} at \${slot}. \${cleanerOf(before.find((b) => b.id === id)!.cleaner).name.split(" ")[0]} has been told.\`, action: { label: "Undo", onAction: () => setBookings(before) } })
  }
  const cancel = (id: string) => {
    const before = bookings
    setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)))
    pop()
    toast("Booking cancelled", { description: "No charge. Your card hasn't been billed.", action: { label: "Undo", onAction: () => setBookings(before) } })
  }
  const rate = (id: string, rating: number) => {
    setBookings((list) => list.map((b) => (b.id === id ? { ...b, rating } : b)))
    toast.success(\`Thanks for rating \${rating} \${rating === 1 ? "star" : "stars"}\`, { description: rating >= 4 ? "We'll pass your kind words on." : "Support will reach out to make it right." })
  }
  const bookAgain = (b: Booking) => {
    setDraft({ service: b.service, beds: b.beds, baths: b.baths, addons: b.addons, frequency: b.frequency, day: null, slot: null, card: defaultCard })
    goto("home", [{ id: "book-time" }])
  }

  const openThread = (id: string) => setThreads((list) => list.map((t) => (t.id === id ? { ...t, unread: 0 } : t)))
  const send = (threadId: string, text: string) => {
    const at = "10:2" + Math.min(9, 3 + (seq.current % 7))
    setThreads((list) => list.map((t) => (t.id === threadId ? { ...t, messages: [...t.messages, { id: \`m\${seq.current++}\`, from: "me", text, at: at + " AM" }] } : t)))
    const lower = text.toLowerCase()
    const reply = threadId === "support"
      ? "Thanks Sam, a teammate has your message and will reply here shortly."
      : /door|gate|key|mat|code/.test(lower) ? "Perfect, I'll use that. See you in a few minutes!"
      : /late|fine|time/.test(lower) ? "Thank you! Traffic on Lamar is slow but I'm close."
      : /pet|dog|cat/.test(lower) ? "No problem, I love pets. I'll keep the doors closed."
      : "Got it, thanks! See you soon."
    window.setTimeout(() => setTyping(threadId), 500)
    window.setTimeout(() => {
      setTyping(null)
      setThreads((list) => list.map((t) => (t.id === threadId ? { ...t, messages: [...t.messages, { id: \`m\${seq.current++}\`, from: "them", text: reply, at: at + " AM" }] } : t)))
    }, 1900)
  }

  const unread = threads.reduce((n, t) => n + t.unread, 0)
  return {
    tab, selectTab, screen, stack, dir, push, pop, popTo, goto,
    bookings, draft, setDraft, book, reschedule, cancel, rate, bookAgain,
    threads, typing, openThread, send, unread,
    cards, setCards, defaultCard, setDefaultCard, user, setUser, notify, setNotify,
    eta, stage,
  }
}
type HomeApp = ReturnType<typeof useHomeApp>

/* ---------------------------------------------------------------- block */

export default function AppHomeServices() {
  const app = useHomeApp()
  const phone = useIsPhone()
  return (
    <div data-theme="forest" className="relative bg-background text-foreground">
      {phone ? (
        <div className="h-svh">
          <PhoneApp app={app} />
        </div>
      ) : (
        <div className="flex min-h-svh items-center justify-center gap-16 bg-muted/40 px-6 py-10">
          <section aria-label="About the app" className="hidden max-w-[380px] lg:block">
            <p className="text-[13px] font-medium text-primary">Northwind Home · iOS and Android</p>
            <h1 className="mt-2 text-[40px] font-semibold leading-[1.06] tracking-tight">A spotless home, booked in under a minute.</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/70">
              Pick a clean, count the rooms, add the extras and choose a time. The price updates as you go, and on the day you can watch your cleaner arrive.
            </p>
            <ul className="mt-6 space-y-3 text-[14px]">
              <li className="flex gap-3"><Calendar className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Four steps, one price.</b> <span className="text-foreground/70">No quote forms: the total is on every screen.</span></span></li>
              <li className="flex gap-3"><Van className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Live on the day.</b> <span className="text-foreground/70">See Ana on the way, then chat about the gate code.</span></span></li>
              <li className="flex gap-3"><Repeat className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><b className="font-semibold">Plans change.</b> <span className="text-foreground/70">Reschedule from a sheet, or book a past clean again.</span></span></li>
            </ul>
            <p className="mt-8 text-xs text-muted-foreground">Try it: tap Book a clean, or use Tab and Enter. Esc goes back.</p>
          </section>
          {/* A fixed-width box, so the frame's percentage padding resolves against the phone, not the page. */}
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

function PhoneApp({ app }: { app: HomeApp }) {
  const portal = React.useRef<HTMLDivElement>(null)
  const s = app.screen
  const inFlow = app.tab === "home" && s.id.startsWith("book-") && s.id !== "book-done"
  const hideTabs = inFlow || s.id === "chat"
  const anim = app.dir === "push" ? "animate-slide-in-right" : app.dir === "pop" ? "animate-fade-in" : undefined
  const key = \`\${app.tab}-\${app.stack.length}-\${s.id}\`
  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div className="relative flex size-full flex-col overflow-hidden bg-muted/40 text-foreground">
        <StatusBar />
        <div className="relative min-h-0 flex-1">
          {app.tab === "home" ? <HomeTab key={key} app={app} anim={anim} />
            : app.tab === "bookings" ? <BookingsTab key={key} app={app} anim={anim} />
            : app.tab === "messages" ? <MessagesTab key={key} app={app} anim={anim} />
            : <AccountTab key={key} app={app} anim={anim} />}
        </div>
        <div className="shrink-0 border-t bg-background/90 backdrop-blur-lg">
          {hideTabs ? null : (
            <BottomNav
              position="static"
              className="border-t-0 bg-transparent backdrop-blur-none"
              value={app.tab}
              onChange={(id) => app.selectTab(id as TabId)}
              items={[
                { id: "home", label: "Home", icon: <Home /> },
                { id: "bookings", label: "Bookings", icon: <CalendarCheck />, badge: app.bookings.some((b) => b.status === "today") ? true : undefined },
                { id: "messages", label: "Messages", icon: <MessageCircle />, badge: app.unread || undefined },
                { id: "account", label: "Account", icon: <User /> },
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

/* ---------------------------------------------------------------- home + booking flow */

function HomeTab({ app, anim }: { app: HomeApp; anim?: string }) {
  const s = app.screen
  if (s.id === "book-service") return <BookService app={app} anim={anim} />
  if (s.id === "book-home") return <BookHome app={app} anim={anim} />
  if (s.id === "book-time") return <BookTime app={app} anim={anim} />
  if (s.id === "book-review") return <BookReview app={app} anim={anim} />
  if (s.id === "book-done") return <BookDone app={app} anim={anim} id={s.booking} />
  const today = app.bookings.find((b) => b.status === "today")
  const next = app.bookings.find((b) => b.status === "upcoming")
  const first = app.user.name.split(" ")[0]
  return (
    <Screen title="Home" anim={anim} actions={
      <AriaButton aria-label="Notifications" onPress={() => toast("No new notifications", { description: "We'll tell you when your cleaner is on the way." })} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Bell className="size-[22px]" /></AriaButton>
    }>
      <div className="px-5 pb-4">
        <p className="text-[13px] font-medium text-muted-foreground">Tuesday, December 1</p>
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">Hi, {first}</h1>
      </div>

      {today ? (
        <div className="px-4 pb-4">
          <AriaButton onPress={() => app.goto("bookings", [{ id: "booking", booking: today.id }])} className={cn("block w-full rounded-2xl border bg-card p-3.5 text-left shadow-xs", pressable)}>
            <span className="flex items-center gap-3">
              <span className="relative"><Avatar name={cleanerOf(today.cleaner).name} size="lg" /><span className="absolute -bottom-1 -right-1.5 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-card"><Van className="size-3" /></span></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{trackTitle(app, today)}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{serviceOf(today.service).name} · {today.slot}</span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </span>
            <Progress aria-label="Arrival progress" value={trackProgress(app)} size="sm" className="mt-3" />
          </AriaButton>
        </div>
      ) : null}

      <div className="px-4">
        <AriaButton onPress={() => { app.setDraft((d) => ({ ...d, card: app.defaultCard })); app.push({ id: "book-service" }) }}
          className={cn("relative flex w-full items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-from to-brand-to p-5 text-left text-white shadow-lg shadow-primary/20", pressable)}>
          <span aria-hidden className="absolute -right-8 -top-10 size-40 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-14 right-10 size-28 rounded-full bg-white/10" />
          <span className="relative min-w-0 flex-1">
            <span className="block text-[22px] font-bold tracking-tight">Book a clean</span>
            <span className="mt-1 block text-[13.5px] leading-snug opacity-90">Vetted cleaners, all supplies included. From {money(SERVICES[0]!.base + FEE)}.</span>
          </span>
          <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-white text-primary"><Plus className="size-6" /></span>
        </AriaButton>
      </div>

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Services</h2>
      <div className="flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {SERVICES.map((sv) => (
          <AriaButton key={sv.id} onPress={() => { app.setDraft((d) => ({ ...d, service: sv.id, card: app.defaultCard })); app.push({ id: "book-home" }) }}
            className={cn("w-[148px] shrink-0 rounded-2xl border bg-card p-3.5 text-left", pressable)}>
            <span className="grid size-10 place-items-center rounded-xl bg-primary/12 text-primary"><sv.icon className="size-5" /></span>
            <span className="mt-3 block text-[14.5px] font-semibold">{sv.name}</span>
            <span className="block text-[12.5px] text-muted-foreground">From {money(sv.base)} · {sv.hours} hr</span>
          </AriaButton>
        ))}
      </div>

      {next ? (
        <>
          <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Next up</h2>
          <Group>
            <Row icon={<Calendar />} label={\`\${serviceOf(next.service).name} with \${cleanerOf(next.cleaner).name.split(" ")[0]}\`} detail={\`\${dateLabel(next)} · \${next.slot}\`} onPress={() => app.goto("bookings", [{ id: "booking", booking: next.id }])} />
          </Group>
        </>
      ) : null}

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Your home</h2>
      <Group className="pb-6">
        <Row icon={<MapPin />} label={app.user.address} detail={\`\${app.user.city} · 2 bed, 1 bath\`} onPress={() => app.goto("account", [{ id: "profile" }])} />
        <Row icon={<Gift />} tone="bg-warning/15 text-warning-foreground dark:text-warning" label="Give $20, get $20" detail="Invite a friend to Northwind" onPress={() => toast.success("Invite link copied", { description: "northwind.home/r/sam-carter" })} />
      </Group>
    </Screen>
  )
}

function trackTitle(app: HomeApp, b: Booking) {
  const name = cleanerOf(b.cleaner).name.split(" ")[0]
  return app.stage === 1 ? \`\${name} is \${app.eta} min away\` : app.stage === 2 ? \`\${name} has arrived\` : \`\${name} is cleaning\`
}
const trackProgress = (app: HomeApp) => (app.stage === 1 ? ((12 - app.eta) / 12) * 100 : 100)

function FlowSteps({ step }: { step: number }) {
  return (
    <div className="flex gap-1.5 px-5 pb-4" aria-label={\`Step \${step} of 4\`} role="img">
      {[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-primary" : "bg-muted")} />)}
    </div>
  )
}

function FlowFooter({ app, label, onPress, disabled }: { app: HomeApp; label: string; onPress: () => void; disabled?: boolean }) {
  const p = priceOf(app.draft)
  return (
    <div className="flex items-center gap-3">
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] text-muted-foreground">Total</span>
        <span className="block text-[20px] font-bold tabular-nums tracking-tight">{money(p.total)}</span>
      </span>
      <Button isDisabled={disabled} onPress={onPress} className={cn("h-12 rounded-2xl px-7 text-[16px]", pressable)}>{label}</Button>
    </div>
  )
}

function BookService({ app, anim }: { app: HomeApp; anim?: string }) {
  return (
    <Screen title="Book a clean" anim={anim} back={{ label: "Home", onPress: app.pop }} footer={<FlowFooter app={app} label="Continue" onPress={() => app.push({ id: "book-home" })} />}>
      <FlowSteps step={1} />
      <h2 className="px-5 pb-3 text-[22px] font-bold tracking-tight">What kind of clean?</h2>
      <RadioGroup aria-label="Service" value={app.draft.service} onChange={(v) => app.setDraft((d) => ({ ...d, service: v as ServiceId }))} className="space-y-2.5 px-4 pb-6">
        {SERVICES.map((sv) => {
          const on = app.draft.service === sv.id
          return (
            <Choice key={sv.id} value={sv.id}
              className={cn("flex items-start gap-3 rounded-2xl border-2 bg-card p-3.5 text-left", on ? "border-primary" : "border-transparent")}>
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", on ? "bg-primary text-primary-foreground" : "bg-primary/12 text-primary")}><sv.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2"><span className="text-[15.5px] font-semibold">{sv.name}</span><span className="text-[13px] tabular-nums text-muted-foreground">from {money(sv.base)}</span></span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{sv.blurb}</span>
                <span className="mt-1.5 flex items-center gap-1 text-[12px] text-muted-foreground"><Clock className="size-3.5" /> About {sv.hours} hours</span>
              </span>
            </Choice>
          )
        })}
      </RadioGroup>
    </Screen>
  )
}

function Stepper({ label, detail, value, min, max, onChange, unit }: { label: string; detail: string; value: number; min: number; max: number; onChange: (v: number) => void; unit: string }) {
  return (
    <div className="flex min-h-[64px] items-center gap-3 px-3.5" role="group" aria-label={label}>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        <span className="block text-[12.5px] text-muted-foreground">{detail}</span>
      </span>
      <AriaButton aria-label={\`Fewer \${unit}\`} isDisabled={value <= min} onPress={() => onChange(value - 1)} className={cn("grid size-11 place-items-center rounded-full border bg-background text-foreground data-[disabled]:opacity-35", pressable, "data-[pressed]:scale-90")}><Minus className="size-4" /></AriaButton>
      <output aria-live="polite" className="w-6 text-center text-[18px] font-semibold tabular-nums">{value}</output>
      <AriaButton aria-label={\`More \${unit}\`} isDisabled={value >= max} onPress={() => onChange(value + 1)} className={cn("grid size-11 place-items-center rounded-full border bg-background text-foreground data-[disabled]:opacity-35", pressable, "data-[pressed]:scale-90")}><Plus className="size-4" /></AriaButton>
    </div>
  )
}

function BookHome({ app, anim }: { app: HomeApp; anim?: string }) {
  const d = app.draft
  const sv = serviceOf(d.service)
  return (
    <Screen title={sv.name} anim={anim} back={{ label: "Back", onPress: app.pop }} footer={<FlowFooter app={app} label="Continue" onPress={() => app.push({ id: "book-time" })} />}>
      <FlowSteps step={2} />
      <h2 className="px-5 pb-3 text-[22px] font-bold tracking-tight">Tell us about your home</h2>
      <Group>
        <Stepper label="Bedrooms" detail={\`+\${money(sv.perBed)} each after the first\`} unit="bedrooms" value={d.beds} min={1} max={6} onChange={(beds) => app.setDraft((x) => ({ ...x, beds }))} />
        <Stepper label="Bathrooms" detail={\`+\${money(sv.perBath)} each after the first\`} unit="bathrooms" value={d.baths} min={1} max={5} onChange={(baths) => app.setDraft((x) => ({ ...x, baths }))} />
      </Group>

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">How often?</h2>
      <div className="px-4">
        <SegmentedControl aria-label="How often" fullWidth size="lg" value={d.frequency} onChange={(v) => app.setDraft((x) => ({ ...x, frequency: v as Frequency }))}>
          {FREQUENCIES.map((f) => <SegmentedControlItem key={f.id} value={f.id}>{f.label}</SegmentedControlItem>)}
        </SegmentedControl>
        <p className="px-1 pt-2 text-[12.5px] text-muted-foreground">
          {d.frequency === "once" ? "Save up to 15% with a regular clean. Skip or cancel any time." : \`\${Math.round((FREQUENCIES.find((f) => f.id === d.frequency)!.off) * 100)}% off every visit, with the same cleaner each time.\`}
        </p>
      </div>

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Add-ons</h2>
      <Group className="pb-6">
        {ADDONS.map((a) => (
          <CheckboxField key={a.id} isSelected={d.addons.includes(a.id)} onChange={(on) => app.setDraft((x) => ({ ...x, addons: on ? [...x.addons, a.id] : x.addons.filter((id) => id !== a.id) }))} className="flex">
            <CheckboxButton className="group/checkbox flex min-h-[56px] w-full cursor-default items-center gap-3 px-3.5 text-left outline-none data-[pressed]:bg-muted data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-muted text-foreground/75 transition-colors group-data-[selected]/checkbox:bg-primary/12 group-data-[selected]/checkbox:text-primary"><a.icon className="size-[18px]" /></span>
              <span className="min-w-0 flex-1 text-[15px]">{a.name}</span>
              <span className="text-[13px] tabular-nums text-muted-foreground">+{money(a.price)}</span>
              <CheckboxIndicator size="lg" className="size-6 rounded-full transition-transform group-data-[pressed]/checkbox:scale-90 group-data-[selected]/checkbox:border-primary group-data-[selected]/checkbox:bg-primary [&_svg]:size-3.5" />
            </CheckboxButton>
          </CheckboxField>
        ))}
      </Group>
    </Screen>
  )
}

function DayPicker({ day, onChange }: { day: number | null; onChange: (d: number) => void }) {
  return (
    <RadioGroup aria-label="Day" orientation="horizontal" value={day == null ? null : String(day)} onChange={(v) => onChange(Number(v))} className="flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
      {DAYS.map((d) => {
        const on = day === d
        return (
          <Choice key={d} value={String(d)} aria-label={\`\${weekday("Dec", d)}, December \${d}\`}
            className={cn("flex h-[68px] w-[54px] shrink-0 flex-col items-center justify-center rounded-2xl border", on ? "border-primary bg-primary text-primary-foreground" : "bg-card")}>
            <span className={cn("text-[11.5px] font-medium", on ? "opacity-90" : "text-muted-foreground")}>{weekday("Dec", d)}</span>
            <span className="text-[20px] font-semibold tabular-nums leading-tight">{d}</span>
          </Choice>
        )
      })}
    </RadioGroup>
  )
}

function SlotPicker({ day, slot, onChange }: { day: number | null; slot: string | null; onChange: (s: string) => void }) {
  return (
    <RadioGroup aria-label="Arrival time" value={slot} onChange={onChange} isDisabled={day == null} className="grid grid-cols-2 gap-2 px-4">
      {SLOTS.map((s) => {
        const full = day != null && isFull(day, s)
        const on = slot === s && !full
        return (
          <Choice key={s} value={s} isDisabled={day == null || full}
            className={cn("flex h-12 items-center justify-center gap-1.5 rounded-xl border text-[15px] font-medium data-[disabled]:opacity-45", on ? "border-primary bg-primary/10 text-primary" : "bg-card")}>
            {on ? <Check className="size-4" /> : null}{s}{full ? <span className="text-[11px] font-normal text-muted-foreground">· Full</span> : null}
          </Choice>
        )
      })}
    </RadioGroup>
  )
}

function BookTime({ app, anim }: { app: HomeApp; anim?: string }) {
  const d = app.draft
  const back = app.stack.length > 2 ? "Back" : "Home"
  return (
    <Screen title="Date and time" anim={anim} back={{ label: back, onPress: app.pop }}
      footer={<FlowFooter app={app} label="Review" disabled={d.day == null || !d.slot} onPress={() => app.push({ id: "book-review" })} />}>
      <FlowSteps step={3} />
      <h2 className="px-5 pb-3 text-[22px] font-bold tracking-tight">When should we come?</h2>
      <DayPicker day={d.day} onChange={(day) => app.setDraft((x) => ({ ...x, day, slot: x.slot && !isFull(day, x.slot) ? x.slot : null }))} />
      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Arrival time</h2>
      <SlotPicker day={d.day} slot={d.slot} onChange={(slot) => app.setDraft((x) => ({ ...x, slot }))} />
      <p className="px-5 pb-6 pt-3 text-[12.5px] leading-snug text-muted-foreground">
        {d.day == null ? "Pick a day to see open times." : \`Your cleaner arrives within 30 minutes of the time you pick and stays about \${serviceOf(d.service).hours} hours.\`}
      </p>
    </Screen>
  )
}

function BookReview({ app, anim }: { app: HomeApp; anim?: string }) {
  const d = app.draft
  const p = priceOf(d)
  const sv = serviceOf(d.service)
  const [cardSheet, setCardSheet] = React.useState(false)
  const card = app.cards.find((c) => c.id === d.card) ?? app.cards[0]!
  const editTo = (id: ScreenRef["id"]) => (app.stack.some((s) => s.id === id) ? app.popTo(id) : app.push({ id } as ScreenRef))
  return (
    <Screen title="Review" anim={anim} back={{ label: "Back", onPress: app.pop }} footer={<FlowFooter app={app} label="Book" onPress={app.book} />}>
      <FlowSteps step={4} />
      <h2 className="px-5 pb-3 text-[22px] font-bold tracking-tight">Check your booking</h2>
      <Group>
        <Row icon={<sv.icon />} label={sv.name} detail={\`\${d.beds} bed · \${d.baths} bath · \${FREQUENCIES.find((f) => f.id === d.frequency)!.label}\`} onPress={() => editTo("book-home")} trailing={<span className="text-[13px] text-primary">Edit</span>} chevron={false} />
        <Row icon={<Calendar />} label={d.day ? \`\${weekday("Dec", d.day)}, Dec \${d.day}\` : "Pick a day"} detail={\`\${d.slot ?? ""} · about \${sv.hours} hours\`} onPress={() => editTo("book-time")} trailing={<span className="text-[13px] text-primary">Edit</span>} chevron={false} />
        <Row icon={<MapPin />} label={app.user.address} detail={app.user.city} chevron={false} onPress={() => toast("Booking for your saved home", { description: "Change addresses in Account › Profile." })} />
        <Row icon={<CreditCard />} label={\`\${card.brand} •••• \${card.last4}\`} detail="Charged after the clean" onPress={() => setCardSheet(true)} trailing={<span className="text-[13px] text-primary">Change</span>} chevron={false} />
      </Group>

      <h2 className="px-5 pb-2 pt-6 text-[17px] font-semibold tracking-tight">Price</h2>
      <div className="mx-4 rounded-2xl border bg-card p-4 text-[14px]">
        <dl className="space-y-2">
          <div className="flex justify-between"><dt className="text-muted-foreground">{sv.name}, {d.beds} bed, {d.baths} bath</dt><dd className="tabular-nums">{money(p.rooms)}</dd></div>
          {d.addons.map((id) => { const a = ADDONS.find((x) => x.id === id)!; return <div key={id} className="flex justify-between"><dt className="text-muted-foreground">{a.name}</dt><dd className="tabular-nums">{money(a.price)}</dd></div> })}
          {p.off ? <div className="flex justify-between text-primary"><dt>Regular clean discount</dt><dd className="tabular-nums">−{money(p.off)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-muted-foreground">Trust and safety fee</dt><dd className="tabular-nums">{money(p.fee)}</dd></div>
        </dl>
        <div className="mt-3 flex justify-between border-t pt-3 text-[16px] font-semibold"><span>Total</span><span className="tabular-nums">{money(p.total)}</span></div>
      </div>
      <p className="flex items-start gap-2 px-5 pb-6 pt-3 text-[12.5px] leading-snug text-muted-foreground"><ShieldCheck className="mt-px size-4 shrink-0 text-primary" /> Free to reschedule or cancel up to 24 hours before. Every clean is covered by the Northwind happiness guarantee.</p>

      <AppSheet isOpen={cardSheet} onOpenChange={setCardSheet} title="Pay with">
        {(close) => (
          <RadioGroup aria-label="Payment method" value={d.card} onChange={(v) => { app.setDraft((x) => ({ ...x, card: v })); close() }} className="divide-y overflow-hidden rounded-2xl border">
            {app.cards.map((c) => (
              <Choice key={c.id} value={c.id} className="flex min-h-[56px] items-center gap-3 px-3.5 text-left data-[pressed]:scale-100 data-[pressed]:bg-muted data-[focus-visible]:ring-inset">
                <CardChip brand={c.brand} />
                <span className="flex-1 text-[15px]">{c.brand} •••• {c.last4}</span>
                {c.id === d.card ? <Check className="size-5 text-primary" /> : null}
              </Choice>
            ))}
          </RadioGroup>
        )}
      </AppSheet>
    </Screen>
  )
}

function BookDone({ app, anim, id }: { app: HomeApp; anim?: string; id: string }) {
  const b = app.bookings.find((x) => x.id === id)
  if (!b) return null
  return (
    <Screen title="Booked" anim={anim} back={{ label: "Home", onPress: app.pop }}>
      <div className="flex flex-col items-center px-6 pb-8 pt-8 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-primary/12 text-primary animate-zoom-in"><CheckCircle2 className="size-11" /></span>
        <h2 className="mt-5 text-[26px] font-bold tracking-tight">You're booked</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{serviceOf(b.service).name} on {dateLabel(b)} at {b.slot}. {cleanerOf(b.cleaner).name} will text you on the morning of the clean.</p>
        <div className="mt-6 w-full rounded-2xl border bg-card p-3.5 text-left">
          <div className="flex items-center gap-3">
            <Avatar name={cleanerOf(b.cleaner).name} />
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{cleanerOf(b.cleaner).name}</span><span className="flex items-center gap-1 text-[12.5px] text-muted-foreground"><Star className="size-3.5 fill-current text-warning" />{cleanerOf(b.cleaner).rating} · {cleanerOf(b.cleaner).jobs} cleans</span></span>
            <Badge variant="soft">{b.id}</Badge>
          </div>
        </div>
        <Button className={cn("mt-6 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => app.goto("bookings", [{ id: "booking", booking: b.id }])}>View booking</Button>
        <Button variant="ghost" className={cn("mt-2 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={app.pop}>Done</Button>
      </div>
    </Screen>
  )
}

/* ---------------------------------------------------------------- bookings */

function BookingsTab({ app, anim }: { app: HomeApp; anim?: string }) {
  const s = app.screen
  const [segment, setSegment] = React.useState<"upcoming" | "past">("upcoming")
  if (s.id === "booking") return <BookingDetail app={app} anim={anim} id={s.booking} />
  const upcoming = app.bookings.filter((b) => b.status === "today" || b.status === "upcoming").sort((a, b) => (a.month === b.month ? a.day - b.day : 0))
  const past = app.bookings.filter((b) => b.status === "past" || b.status === "cancelled")
  const list = segment === "upcoming" ? upcoming : past
  return (
    <Screen title="Bookings" large anim={anim} actions={
      <AriaButton aria-label="New booking" onPress={() => app.goto("home", [{ id: "book-service" }])} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Plus className="size-6" /></AriaButton>
    }>
      <Tabs variant="segment" selectedKey={segment} onSelectionChange={(k) => setSegment(k as "upcoming" | "past")} className="px-4 pb-4">
        <TabList aria-label="Bookings" className="w-full [&>*]:flex-1">
          <Tab id="upcoming" count={upcoming.length}>Upcoming</Tab>
          <Tab id="past">Past</Tab>
        </TabList>
      </Tabs>
      {list.length ? (
        <ul className="space-y-2.5 px-4 pb-6">
          {list.map((b) => {
            const sv = serviceOf(b.service)
            const c = cleanerOf(b.cleaner)
            return (
              <li key={b.id}>
                <AriaButton onPress={() => app.push({ id: "booking", booking: b.id })} className={cn("flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left", pressable)}>
                  <span className={cn("flex size-[52px] shrink-0 flex-col items-center justify-center rounded-xl", b.status === "today" ? "bg-primary text-primary-foreground" : "bg-muted")}>
                    <span className={cn("text-[10.5px] font-semibold uppercase", b.status !== "today" && "text-muted-foreground")}>{b.month}</span>
                    <span className="text-[19px] font-bold leading-none tabular-nums">{b.day}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[15px] font-semibold", b.status === "cancelled" && "text-muted-foreground line-through")}>{sv.name}</span>
                    <span className="block truncate text-[12.5px] text-muted-foreground">{dateLabel(b)} · {b.slot} · {c.name.split(" ")[0]}</span>
                    {b.status === "today" ? <span className="mt-1 flex items-center gap-1 text-[12px] font-medium text-primary"><span className="size-1.5 animate-pulse rounded-full bg-primary" />{trackTitle(app, b)}</span>
                      : b.status === "cancelled" ? <span className="mt-1 block text-[12px] text-muted-foreground">Cancelled</span>
                      : b.status === "past" ? <span className="mt-1 flex items-center gap-0.5" aria-label={b.rating ? \`Rated \${b.rating} stars\` : "Not rated yet"}>{b.rating ? Array.from({ length: b.rating }, (_, i) => <Star key={i} className="size-3 fill-current text-warning" />) : <span className="text-[12px] text-primary">Rate this clean</span>}</span> : null}
                  </span>
                  <span className="text-[14px] font-medium tabular-nums">{money(priceOf(b).total)}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </AriaButton>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="px-8 py-12 text-center">
          <CalendarCheck className="mx-auto size-10 text-muted-foreground" />
          <p className="mt-3 text-[15px] font-semibold">No upcoming cleans</p>
          <Button className={cn("mt-4 h-11 rounded-xl", pressable)} onPress={() => app.goto("home", [{ id: "book-service" }])}>Book a clean</Button>
        </div>
      )}
    </Screen>
  )
}

const STAGES = ["Confirmed", "On the way", "Arrived", "Cleaning"]
const ROUTE: [number, number][] = [[24, 130], [24, 92], [96, 92], [96, 48], [180, 48], [180, 26], [228, 26]]

function routePoint(t: number): [number, number] {
  const segs = ROUTE.slice(1).map((p, i) => { const a = ROUTE[i]!; return { a, b: p, len: Math.hypot(p[0] - a[0], p[1] - a[1]) } })
  let left = segs.reduce((n, s) => n + s.len, 0) * Math.min(1, Math.max(0, t))
  for (const s of segs) {
    if (left <= s.len) { const k = left / s.len; return [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k] }
    left -= s.len
  }
  return ROUTE[ROUTE.length - 1]!
}

function LiveMap({ t }: { t: number }) {
  const [x, y] = routePoint(t)
  return (
    <svg viewBox="0 0 252 150" className="block h-[150px] w-full text-primary" role="img" aria-label="Map: your cleaner's route to your home">
      <rect width="252" height="150" className="fill-muted" />
      {[30, 70, 110].map((yy) => <rect key={yy} x="0" y={yy} width="252" height="10" className="fill-background" />)}
      {[50, 130, 200].map((xx) => <rect key={xx} x={xx} y="0" width="10" height="150" className="fill-background" />)}
      <rect x="140" y="84" width="46" height="20" rx="4" className="fill-primary/15" />
      <polyline points={ROUTE.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
      <circle cx={228} cy={26} r="9" className="fill-foreground" />
      <path d="M224 27l4-4 4 4v4h-8z" className="fill-background" />
      <circle cx={x} cy={y} r="11" className="fill-primary/25" />
      <circle cx={x} cy={y} r="7" className="fill-primary stroke-background" strokeWidth="2.5" style={{ transition: "cx 1s linear, cy 1s linear" }} />
    </svg>
  )
}

function BookingDetail({ app, anim, id }: { app: HomeApp; anim?: string; id: string }) {
  const b = app.bookings.find((x) => x.id === id)
  const [sheet, setSheet] = React.useState<"reschedule" | "cancel" | null>(null)
  const [newDay, setNewDay] = React.useState<number | null>(null)
  const [newSlot, setNewSlot] = React.useState<string | null>(null)
  if (!b) return null
  const sv = serviceOf(b.service)
  const c = cleanerOf(b.cleaner)
  const p = priceOf(b)
  const live = b.status === "today"
  const future = live || b.status === "upcoming"
  const openReschedule = () => { setNewDay(b.month === "Dec" && b.day > TODAY ? b.day : null); setNewSlot(null); setSheet("reschedule") }
  const backLabel = app.stack.length > 2 ? "Back" : "Bookings"
  return (
    <Screen title={sv.name} anim={anim} back={{ label: backLabel, onPress: app.pop }}>
      {live ? (
        <div className="px-4 pb-4">
          <div className="overflow-hidden rounded-2xl border bg-card">
            <LiveMap t={app.stage === 1 ? (12 - app.eta) / 12 : 1} />
            <div className="p-3.5">
              <p className="text-[17px] font-semibold" aria-live="polite">{trackTitle(app, b)}</p>
              <p className="text-[13px] text-muted-foreground">{app.stage === 1 ? \`Arriving around \${10 + Math.floor((28 + 12 - app.eta + 12) / 60)}:\${String((28 + 12 - app.eta + 12) % 60).padStart(2, "0")} AM\` : app.stage === 2 ? "Ana is at your door" : "About 2½ hours to go"}</p>
              <ol className="mt-3 grid grid-cols-4 gap-1.5" aria-label="Progress">
                {STAGES.map((st, i) => (
                  <li key={st} className="min-w-0">
                    <span className={cn("block h-1.5 rounded-full transition-colors duration-700", i <= app.stage ? "bg-primary" : "bg-muted")} />
                    <span className={cn("mt-1 block truncate text-[10.5px]", i <= app.stage ? "font-medium text-foreground" : "text-muted-foreground")}>{st}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-5 pb-4">
          <Badge variant={b.status === "upcoming" ? "soft" : b.status === "cancelled" ? "destructive" : "secondary"} dot>{b.status === "upcoming" ? "Confirmed" : b.status === "cancelled" ? "Cancelled" : "Completed"}</Badge>
          <p className="mt-2 text-[24px] font-bold tracking-tight">{dateLabel(b)}</p>
          <p className="text-[14px] text-muted-foreground">{b.slot} · about {sv.hours} hours · {b.id}</p>
        </div>
      )}

      <Group title="Your cleaner">
        <div className="flex items-center gap-3 p-3.5">
          <Avatar name={c.name} size="lg" />
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-semibold">{c.name}</span>
            <span className="flex items-center gap-1 text-[12.5px] text-muted-foreground"><Star className="size-3.5 fill-current text-warning" />{c.rating} · {c.jobs} cleans</span>
            <span className="block truncate text-[12.5px] text-muted-foreground">{c.note}</span>
          </span>
        </div>
        <div className="grid grid-cols-2 divide-x">
          <AriaButton onPress={() => { const t = app.threads.find((x) => x.id === c.id) ? c.id : "support"; app.openThread(t); app.goto("messages", [{ id: "chat", thread: t }]) }} className={cn("flex h-12 items-center justify-center gap-2 text-[15px] font-medium text-primary data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100")}><MessageCircle className="size-[18px]" /> Message</AriaButton>
          <AriaButton onPress={() => toast(\`Calling \${c.name.split(" ")[0]}…\`, { description: "Calls go through a private Northwind number." })} className={cn("flex h-12 items-center justify-center gap-2 text-[15px] font-medium text-primary data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100")}><Phone className="size-[18px]" /> Call</AriaButton>
        </div>
      </Group>

      <Group title="Details" className="pt-5">
        <Row icon={<sv.icon />} label={\`\${b.beds} bed, \${b.baths} bath\`} detail={b.addons.length ? b.addons.map((a) => ADDONS.find((x) => x.id === a)!.name).join(", ") : "No add-ons"} chevron={false} onPress={() => toast(sv.name, { description: sv.blurb })} />
        <Row icon={<MapPin />} label={app.user.address} detail={app.user.city} chevron={false} onPress={() => toast("Entry: front door", { description: "Ana has your gate code from your profile." })} />
        <Row icon={<CreditCard />} label={\`\${money(p.total)} · \${app.cards.find((x) => x.id === b.card)?.brand ?? "Card"} •••• \${app.cards.find((x) => x.id === b.card)?.last4 ?? "0000"}\`} detail={b.status === "past" ? "Paid" : b.status === "cancelled" ? "Not charged" : "Charged after the clean"} chevron={false} onPress={() => toast("Receipt sent", { description: \`Emailed to \${app.user.email}\` })} />
      </Group>

      <div className="space-y-2 px-4 pb-8 pt-5">
        {future ? (
          <>
            <Button variant="outline" className={cn("h-12 w-full rounded-2xl bg-card text-[16px]", pressable)} onPress={openReschedule}><Calendar className="size-[18px]" /> Reschedule</Button>
            <Button variant="ghost" className={cn("h-12 w-full rounded-2xl text-[16px] text-destructive", pressable)} onPress={() => setSheet("cancel")}>Cancel booking</Button>
          </>
        ) : (
          <>
            {b.status === "past" ? (
              <div className="rounded-2xl border bg-card p-3.5 text-center">
                <p className="text-[14px] font-medium">{b.rating ? "You rated this clean" : \`How did \${c.name.split(" ")[0]} do?\`}</p>
                <RadioGroup aria-label="Rating" orientation="horizontal" value={b.rating ? String(b.rating) : null} onChange={(v) => app.rate(b.id, Number(v))} className="mt-1 flex justify-center">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Choice key={n} value={String(n)} aria-label={\`\${n} star\${n > 1 ? "s" : ""}\`} className="grid size-11 place-items-center rounded-full data-[pressed]:scale-90">
                      <Star className={cn("size-7 transition-colors", (b.rating ?? 0) >= n ? "fill-current text-warning" : "text-muted-foreground/50")} />
                    </Choice>
                  ))}
                </RadioGroup>
              </div>
            ) : null}
            <Button className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => app.bookAgain(b)}><Repeat className="size-[18px]" /> Book again</Button>
          </>
        )}
      </div>

      <AppSheet isOpen={sheet === "reschedule"} onOpenChange={(o) => setSheet(o ? "reschedule" : null)} title="Reschedule">
        {(close) => (
          <div className="-mx-4">
            <p className="px-4 pb-3 text-[13.5px] text-muted-foreground">Currently {dateLabel(b)} at {b.slot}. Free to change up to 24 hours before.</p>
            <DayPicker day={newDay} onChange={(d) => { setNewDay(d); if (newSlot && isFull(d, newSlot)) setNewSlot(null) }} />
            <p className="px-4 pb-2 pt-4 text-[14px] font-semibold">Arrival time</p>
            <SlotPicker day={newDay} slot={newSlot} onChange={setNewSlot} />
            <div className="px-4 pt-5">
              <Button className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)} isDisabled={newDay == null || !newSlot} onPress={() => { app.reschedule(b.id, newDay!, newSlot!); close() }}>
                {newDay && newSlot ? \`Move to \${weekday("Dec", newDay)} \${newDay}, \${newSlot}\` : "Pick a new time"}
              </Button>
            </div>
          </div>
        )}
      </AppSheet>

      <AppSheet isOpen={sheet === "cancel"} onOpenChange={(o) => setSheet(o ? "cancel" : null)} title="Cancel this clean?">
        {(close) => (
          <div>
            <p className="text-[14px] leading-relaxed text-muted-foreground">{sv.name} on {dateLabel(b)} at {b.slot}. You won't be charged, and {c.name.split(" ")[0]} will be told right away.</p>
            <Button variant="destructive" className={cn("mt-5 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => { close(); app.cancel(b.id) }}><Trash2 className="size-[18px]" /> Cancel booking</Button>
            <Button variant="ghost" className={cn("mt-2 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={close}>Keep it</Button>
          </div>
        )}
      </AppSheet>
    </Screen>
  )
}

/* ---------------------------------------------------------------- messages */

function MessagesTab({ app, anim }: { app: HomeApp; anim?: string }) {
  const s = app.screen
  if (s.id === "chat") return <ChatScreen app={app} anim={anim} id={s.thread} />
  return (
    <Screen title="Messages" large anim={anim}>
      <Group className="pb-6">
        {app.threads.map((t) => {
          const last = t.messages[t.messages.length - 1]!
          return (
            <AriaButton key={t.id} onPress={() => { app.openThread(t.id); app.push({ id: "chat", thread: t.id }) }} className={cn("flex min-h-[72px] w-full items-center gap-3 px-3.5 py-2.5 text-left data-[pressed]:bg-muted", pressable, "data-[pressed]:scale-100 data-[focus-visible]:ring-inset")}>
              {t.id === "support" ? <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/12 text-primary"><LifeBuoy className="size-6" /></span> : <Avatar name={t.name} size="lg" status="online" />}
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2"><span className={cn("min-w-0 flex-1 truncate text-[15.5px]", t.unread ? "font-semibold" : "font-medium")}>{t.name}</span><span className="shrink-0 text-[12px] text-muted-foreground">{last.at}</span></span>
                <span className={cn("line-clamp-2 text-[13.5px] leading-snug", t.unread ? "text-foreground" : "text-muted-foreground")}>{last.from === "me" ? "You: " : ""}{last.text}</span>
              </span>
              {t.unread ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{t.unread}</span> : null}
            </AriaButton>
          )
        })}
      </Group>
    </Screen>
  )
}

function ChatScreen({ app, anim, id }: { app: HomeApp; anim?: string; id: string }) {
  const t = app.threads.find((x) => x.id === id)!
  const [text, setText] = React.useState("")
  const scroller = React.useRef<HTMLDivElement>(null)
  const end = React.useRef<HTMLDivElement>(null)
  const typing = app.typing === id
  React.useEffect(() => { if (end.current) scrollWithin(end.current, "end") }, [t.messages.length, typing])
  const send = (value: string) => { const v = value.trim(); if (!v) return; app.send(id, v); setText("") }
  return (
    <Screen title={t.name} anim={anim} back={{ label: "Messages", onPress: app.pop }} scrollRef={scroller}
      actions={<AriaButton aria-label={\`Call \${t.name}\`} onPress={() => toast(\`Calling \${t.name}…\`, { description: "Calls go through a private Northwind number." })} className={cn("grid size-11 place-items-center rounded-full text-primary", pressable)}><Phone className="size-5" /></AriaButton>}
      footer={
        <div>
          {id === "ana" ? (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none]">
              {QUICK_REPLIES.map((q) => <AriaButton key={q} onPress={() => send(q)} className={cn("h-9 shrink-0 rounded-full border bg-card px-3.5 text-[13.5px]", pressable)}>{q}</AriaButton>)}
            </div>
          ) : null}
          <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(text) }}>
            <TextField aria-label="Message" value={text} onChange={setText} placeholder="Message" className="flex-1 [&_input]:h-11 [&_input]:rounded-full [&_input]:bg-card [&_input]:px-4 [&_input]:text-[15px]" />
            <AriaButton type="submit" aria-label="Send" isDisabled={!text.trim()} className={cn("grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground data-[disabled]:opacity-40", pressable, "data-[pressed]:scale-90")}><Send className="size-[18px]" /></AriaButton>
          </form>
        </div>
      }>
      <div className="flex flex-col items-center pb-3 pt-1 text-center">
        {id === "support" ? <span className="grid size-14 place-items-center rounded-full bg-primary/12 text-primary"><LifeBuoy className="size-7" /></span> : <Avatar name={t.name} size="xl" />}
        <p className="mt-1.5 text-[13px] text-muted-foreground">{t.role}</p>
      </div>
      <div role="log" aria-label={\`Conversation with \${t.name}\`} className="space-y-1.5 px-3 pb-3">
        {t.messages.map((m, i) => {
          const prev = t.messages[i - 1]
          const showTime = !prev || prev.at !== m.at
          return (
            <React.Fragment key={m.id}>
              {showTime ? <p className="pb-1 pt-2 text-center text-[11.5px] text-muted-foreground">{m.at}</p> : null}
              <div className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
                <p className={cn("max-w-[78%] rounded-[20px] px-3.5 py-2 text-[15px] leading-snug animate-zoom-in", m.from === "me" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border bg-card")}>{m.text}</p>
              </div>
            </React.Fragment>
          )
        })}
        {typing ? (
          <div className="flex justify-start" aria-label={\`\${t.name.split(" ")[0]} is typing\`}>
            <span className="flex gap-1 rounded-[20px] rounded-bl-md border bg-card px-3.5 py-3">
              {[0, 150, 300].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: \`\${d}ms\` }} />)}
            </span>
          </div>
        ) : null}
        <div ref={end} />
      </div>
    </Screen>
  )
}

/* ---------------------------------------------------------------- account */

function CardChip({ brand }: { brand: Card["brand"] }) {
  return (
    <span aria-hidden className={cn("grid h-7 w-10 shrink-0 place-items-center rounded-md text-[9px] font-bold tracking-wide",
      brand === "Visa" ? "bg-info/15 text-info" : brand === "Mastercard" ? "bg-warning/20 text-warning-foreground dark:text-warning" : "bg-primary/15 text-primary")}>
      {brand === "Visa" ? "VISA" : brand === "Mastercard" ? "MC" : "AMEX"}
    </span>
  )
}

function AccountTab({ app, anim }: { app: HomeApp; anim?: string }) {
  const s = app.screen
  const [signOut, setSignOut] = React.useState(false)
  if (s.id === "profile") return <ProfileScreen app={app} anim={anim} />
  if (s.id === "payments") return <PaymentsScreen app={app} anim={anim} />
  const card = app.cards.find((c) => c.id === app.defaultCard)
  const done = app.bookings.filter((b) => b.status === "past").length
  return (
    <Screen title="Account" large anim={anim}>
      <div className="px-4 pb-5">
        <AriaButton onPress={() => app.push({ id: "profile" })} className={cn("flex w-full items-center gap-3.5 rounded-2xl border bg-card p-3.5 text-left", pressable)}>
          <Avatar name={app.user.name} size="xl" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[18px] font-semibold tracking-tight">{app.user.name}</span>
            <span className="block truncate text-[13px] text-muted-foreground">{app.user.email}</span>
            <span className="mt-1 flex gap-1.5"><Badge variant="soft" size="sm">{done} cleans</Badge><Badge variant="outline" size="sm">Since {app.user.since}</Badge></span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </AriaButton>
      </div>

      <Group title="Payments">
        <Row icon={<CreditCard />} label="Payment methods" detail={card ? \`\${card.brand} •••• \${card.last4} is your default\` : "Add a card"} onPress={() => app.push({ id: "payments" })} />
        <Row icon={<Gift />} tone="bg-warning/15 text-warning-foreground dark:text-warning" label="Credits" detail="$20 from Jordan's referral" onPress={() => toast("$20 credit", { description: "Applies to your next booking automatically." })} trailing={<span className="text-[14px] font-medium tabular-nums">$20</span>} />
      </Group>

      <Group title="Notifications" className="pt-5">
        {([
          ["onTheWay", "Cleaner on the way", "A push when they set off"],
          ["reminders", "Booking reminders", "The evening before"],
          ["offers", "Offers and news", "About once a month"],
        ] as const).map(([k, label, detail]) => (
          <div key={k} className="flex min-h-[56px] items-center px-3.5 py-2">
            <Switch size="lg" labelPosition="start" isSelected={app.notify[k]} onChange={(v) => app.setNotify((n) => ({ ...n, [k]: v }))} description={detail} className="[&_[data-slot=description]]:text-[12.5px]">
              <span className="text-[15px] font-normal">{label}</span>
            </Switch>
          </div>
        ))}
      </Group>

      <Group title="Support" className="pt-5">
        <Row icon={<LifeBuoy />} label="Help and support" detail="Chat with us, usually in 5 minutes" onPress={() => { app.openThread("support"); app.goto("messages", [{ id: "chat", thread: "support" }]) }} />
        <Row icon={<ShieldCheck />} label="Happiness guarantee" detail="Not right? We'll come back for free" onPress={() => toast("Happiness guarantee", { description: "Tell us within 24 hours and we'll re-clean at no cost." })} />
      </Group>

      <Group className="pb-8 pt-5">
        <Row icon={<LogOut />} tone="bg-destructive/10 text-destructive" label="Sign out" destructive chevron={false} onPress={() => setSignOut(true)} />
      </Group>

      <AppSheet isOpen={signOut} onOpenChange={setSignOut} title="Sign out?">
        {(close) => (
          <div>
            <p className="text-[14px] leading-relaxed text-muted-foreground">Your bookings stay as they are. You'll need your email code to sign back in.</p>
            <Button variant="destructive" className={cn("mt-5 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => { close(); toast("Signed out", { description: "This is a demo, so you're still here." }) }}>Sign out</Button>
            <Button variant="ghost" className={cn("mt-2 h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={close}>Cancel</Button>
          </div>
        )}
      </AppSheet>
    </Screen>
  )
}

function ProfileScreen({ app, anim }: { app: HomeApp; anim?: string }) {
  const [form, setForm] = React.useState(app.user)
  const dirty = JSON.stringify(form) !== JSON.stringify(app.user)
  const save = () => { app.setUser(form); toast.success("Profile saved") }
  return (
    <Screen title="Profile" anim={anim} back={{ label: "Account", onPress: app.pop }}
      actions={<AriaButton isDisabled={!dirty} onPress={save} className={cn("h-11 rounded-lg px-2 text-[16px] font-semibold text-primary data-[disabled]:opacity-40", pressable)}>Save</AriaButton>}>
      <div className="flex flex-col items-center pb-5 pt-2">
        <Avatar name={form.name || "?"} size="xl" className="[&>span:first-child]:size-20 [&>span:first-child]:text-2xl" />
        <AriaButton onPress={() => toast("Choose a photo", { description: "Opens your camera roll on a phone." })} className={cn("mt-1 h-11 rounded-lg px-3 text-[15px] text-primary", pressable)}>Edit photo</AriaButton>
      </div>
      <form className="space-y-3 px-4 pb-8" onSubmit={(e) => { e.preventDefault(); if (dirty) save() }}>
        <div className="space-y-3 rounded-2xl border bg-card p-3.5">
          <TextField label="Name" value={form.name} onChange={(name) => setForm((f) => ({ ...f, name }))} />
          <TextField label="Email" type="email" value={form.email} onChange={(email) => setForm((f) => ({ ...f, email }))} />
          <TextField label="Phone" type="tel" value={form.phone} onChange={(phone) => setForm((f) => ({ ...f, phone }))} />
        </div>
        <div className="space-y-3 rounded-2xl border bg-card p-3.5">
          <TextField label="Home address" value={form.address} onChange={(address) => setForm((f) => ({ ...f, address }))} />
          <TextField label="City" value={form.city} onChange={(city) => setForm((f) => ({ ...f, city }))} />
        </div>
        <Button type="submit" isDisabled={!dirty} className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)}>{dirty ? "Save changes" : "Saved"}</Button>
      </form>
    </Screen>
  )
}

function PaymentsScreen({ app, anim }: { app: HomeApp; anim?: string }) {
  const [adding, setAdding] = React.useState(false)
  const [manage, setManage] = React.useState<string | null>(null)
  const [num, setNum] = React.useState("")
  const [exp, setExp] = React.useState("")
  const [cvc, setCvc] = React.useState("")
  const digits = num.replace(/\\D/g, "")
  const valid = digits.length >= 15 && /^\\d{2}\\/\\d{2}$/.test(exp) && cvc.length >= 3
  const managed = app.cards.find((c) => c.id === manage)
  const save = (close: () => void) => {
    const brand: Card["brand"] = digits.startsWith("4") ? "Visa" : digits.startsWith("3") ? "Amex" : "Mastercard"
    const card = { id: \`c\${Date.now()}\`, brand, last4: digits.slice(-4), exp }
    app.setCards((list) => [...list, card])
    setNum(""); setExp(""); setCvc("")
    close()
    toast.success("Card added", { description: \`\${brand} •••• \${card.last4}\` })
  }
  return (
    <Screen title="Payments" anim={anim} back={{ label: "Account", onPress: app.pop }}>
      <Group title="Cards" className="pt-2">
        {app.cards.map((c) => (
          <Row key={c.id} icon={<CardChip brand={c.brand} />} tone="" label={\`\${c.brand} •••• \${c.last4}\`} detail={\`Expires \${c.exp}\`} onPress={() => setManage(c.id)}
            trailing={c.id === app.defaultCard ? <Badge variant="soft" size="sm">Default</Badge> : null} />
        ))}
        <Row icon={<Plus />} label={<span className="text-primary">Add a card</span>} chevron={false} onPress={() => setAdding(true)} />
      </Group>
      <p className="flex items-start gap-2 px-5 pb-8 pt-3 text-[12.5px] leading-snug text-muted-foreground"><ShieldCheck className="mt-px size-4 shrink-0" /> Cards are stored by our payment processor. Northwind never sees the full number.</p>

      <AppSheet isOpen={adding} onOpenChange={setAdding} title="Add a card">
        {(close) => (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (valid) save(close) }}>
            <TextField autoFocus label="Card number" inputMode="numeric" placeholder="4242 4242 4242 4242" value={num} onChange={(v) => setNum(v.replace(/\\D/g, "").slice(0, 16).replace(/(\\d{4})(?=\\d)/g, "$1 "))} />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Expiry" placeholder="MM/YY" value={exp} onChange={(v) => { const d = v.replace(/\\D/g, "").slice(0, 4); setExp(d.length > 2 ? \`\${d.slice(0, 2)}/\${d.slice(2)}\` : d) }} />
              <TextField label="CVC" inputMode="numeric" placeholder="123" value={cvc} onChange={(v) => setCvc(v.replace(/\\D/g, "").slice(0, 4))} />
            </div>
            <Button type="submit" isDisabled={!valid} className={cn("mt-2 h-12 w-full rounded-2xl text-[16px]", pressable)}>Save card</Button>
          </form>
        )}
      </AppSheet>

      <AppSheet isOpen={!!managed} onOpenChange={(o) => { if (!o) setManage(null) }} title={managed ? \`\${managed.brand} •••• \${managed.last4}\` : "Card"}>
        {(close) => managed ? (
          <div className="space-y-2">
            <Button variant="outline" isDisabled={managed.id === app.defaultCard} className={cn("h-12 w-full rounded-2xl text-[16px]", pressable)} onPress={() => { app.setDefaultCard(managed.id); close(); toast.success("Default card updated", { description: \`\${managed.brand} •••• \${managed.last4} pays for new bookings.\` }) }}>
              {managed.id === app.defaultCard ? "This is your default card" : "Make default"}
            </Button>
            <Button variant="ghost" isDisabled={app.cards.length < 2} className={cn("h-12 w-full rounded-2xl text-[16px] text-destructive", pressable)} onPress={() => {
              const before = app.cards
              const rest = app.cards.filter((c) => c.id !== managed.id)
              app.setCards(rest)
              if (managed.id === app.defaultCard) app.setDefaultCard(rest[0]!.id)
              close()
              toast("Card removed", { description: \`\${managed.brand} •••• \${managed.last4}\`, action: { label: "Undo", onAction: () => app.setCards(before) } })
            }}><Trash2 className="size-[18px]" /> Remove card</Button>
            {app.cards.length < 2 ? <p className="text-center text-[12.5px] text-muted-foreground">Add another card before removing this one.</p> : null}
          </div>
        ) : null}
      </AppSheet>
    </Screen>
  )
}
`;export{e as default};