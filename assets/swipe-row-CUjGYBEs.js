var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components"
import { UNSAFE_PortalProvider } from "react-aria"
import { Archive, Inbox, Mail, MailOpen, Paperclip, Pin, PinOff, Trash2 } from "@/components/ui/icons"
import { AppBar, AppBarAction } from "@/components/ui/app-bar"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { SwipeRow, SwipeRowList, type SwipeAction } from "@/components/ui/swipe-row"
import { Toaster, type ToastContent } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Swipe Row",
  description: "A list row with swipe actions: swipe left for Archive and Delete, right for Pin and Mark read, or swipe all the way to fire the first action with an elastic stretch. Keyboard and screen-reader users get the same actions from a menu (Shift+F10 or the More button).",
  category: "Mobile",
  tags: ["mobile", "swipe", "swipe actions", "list row", "gesture", "inbox", "mail", "archive", "delete", "pin", "undo", "phone", "touch"],
  agent: "Use for phone lists where rows have 1-3 quick actions (mail, tasks, notifications). Wrap rows in SwipeRowList (one open at a time, tap elsewhere closes). Props: \`leadingActions\` / \`trailingActions\` ({ id, label, icon, tone, onAction }; the first is at the outer edge and fires on a full swipe), \`onPress\` for opening the row, \`aria-label\` (a summary of the row), \`fullSwipe\`, \`showMoreButton\`. Pair destructive actions with an Undo toast rather than a confirm. On desktop tables use row menus (DataGrid, Menu) instead.",
} satisfies Meta

type Mail = { id: string; from: string; subject: string; preview: string; time: string; unread: boolean; pinned: boolean; attachment?: boolean }

const MAIL: Mail[] = [
  { id: "m1", from: "Priya Shah", subject: "Renewal terms for 2027", preview: "Thanks for the call yesterday. Attached are the two-year terms we discussed, with the 8% discount on…", time: "9:41", unread: true, pinned: false, attachment: true },
  { id: "m2", from: "Northwind Billing", subject: "Invoice NW-2291 is ready", preview: "Your November invoice for $1,284.00 is ready. It will be charged to the card ending 4821 on Dec 1.", time: "9:02", unread: true, pinned: false },
  { id: "m3", from: "Devon Clarke", subject: "Onboarding fix shipped", preview: "Invite links now last 7 days instead of 1 hour. Support tickets about expired links should drop off…", time: "8:15", unread: false, pinned: false },
  { id: "m4", from: "Lumen Clinics", subject: "Kickoff call Monday 10:00", preview: "Hi! Confirming Monday's kickoff. Amara and two people from IT will join. Agenda below.", time: "Yesterday", unread: true, pinned: false },
  { id: "m5", from: "Mia Chen", subject: "Photos from Saturday", preview: "Finally sorted them. The one of the whole team on the pier is my favourite, see the shared album…", time: "Yesterday", unread: false, pinned: false, attachment: true },
  { id: "m6", from: "Halcyon Bank", subject: "Your statement is available", preview: "Your statement for the period ending November 25 is now available in online banking.", time: "Mon", unread: false, pinned: false },
  { id: "m7", from: "Jordan Patel", subject: "Climbing Thursday?", preview: "The new gym on 3rd opens at 6. I can pick you up at 5:40 if you're in.", time: "Mon", unread: false, pinned: false },
  { id: "m8", from: "Orbit Robotics", subject: "Pilot scope: 2 plants", preview: "Jae-won here. Before we lock the pilot, can we get 30 minutes with your ops lead to walk the line?", time: "Sun", unread: false, pinned: false },
]

function MailRowContent({ m }: { m: Mail }) {
  return (
    <span className="flex min-w-0 flex-1 gap-3 py-3 pl-4">
      <span className="relative mt-0.5">
        <Avatar name={m.from} size="md" />
        {m.unread ? <span aria-hidden className="absolute -left-3 top-3.5 size-2 rounded-full bg-primary" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className={cn("min-w-0 flex-1 truncate text-[15px]", m.unread ? "font-semibold" : "font-medium")}>{m.from}</span>
          {m.pinned ? <Pin aria-hidden className="size-3 shrink-0 text-warning" /> : null}
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{m.time}</span>
        </span>
        <span className={cn("flex items-center gap-1 truncate text-[13px]", m.unread ? "font-medium text-foreground" : "text-foreground/80")}>
          <span className="truncate">{m.subject}</span>
          {m.attachment ? <Paperclip aria-hidden className="size-3 shrink-0 text-muted-foreground" /> : null}
        </span>
        <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{m.preview}</span>
      </span>
    </span>
  )
}

export default function Example() {
  const [mail, setMail] = React.useState(MAIL)
  const [unreadOnly, setUnreadOnly] = React.useState(false)
  const [reading, setReading] = React.useState<string | null>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const portal = React.useRef<HTMLDivElement>(null)
  const queue = React.useMemo(() => new ToastQueue<ToastContent>({ maxVisibleToasts: 3 }), [])

  const notify = (title: string, undo: () => void) => {
    const key: string = queue.add(
      { title, action: { label: "Undo", onAction: () => { undo(); queue.close(key) } } },
      { timeout: 5000 },
    )
  }
  const remove = (m: Mail, verb: "Archived" | "Deleted") => {
    const index = mail.findIndex((x) => x.id === m.id)
    setMail((list) => list.filter((x) => x.id !== m.id))
    if (reading === m.id) setReading(null)
    notify(\`\${verb} 1 email\`, () =>
      setMail((list) => (list.some((x) => x.id === m.id) ? list : [...list.slice(0, index), m, ...list.slice(index)])),
    )
  }
  const patch = (id: string, p: Partial<Mail>) => setMail((list) => list.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const togglePin = (m: Mail) => {
    patch(m.id, { pinned: !m.pinned })
    notify(m.pinned ? "Unpinned" : "Pinned to top", () => patch(m.id, { pinned: m.pinned }))
  }

  const actionsFor = (m: Mail): { leading: SwipeAction[]; trailing: SwipeAction[] } => ({
    leading: [
      { id: "read", label: m.unread ? "Mark read" : "Mark unread", icon: m.unread ? <MailOpen /> : <Mail />, tone: "info", onAction: () => patch(m.id, { unread: !m.unread }) },
      { id: "pin", label: m.pinned ? "Unpin" : "Pin", icon: m.pinned ? <PinOff /> : <Pin />, tone: "warning", onAction: () => togglePin(m) },
    ],
    trailing: [
      { id: "archive", label: "Archive", icon: <Archive />, tone: "success", onAction: () => remove(m, "Archived") },
      { id: "delete", label: "Delete", icon: <Trash2 />, tone: "destructive", onAction: () => remove(m, "Deleted") },
    ],
  })

  const sorted = [...mail.filter((m) => m.pinned), ...mail.filter((m) => !m.pinned)]
  const shown = unreadOnly ? sorted.filter((m) => m.unread) : sorted
  const unread = mail.filter((m) => m.unread).length
  const open = reading ? mail.find((m) => m.id === reading) : undefined

  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-x-12 gap-y-6">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative flex size-full flex-col bg-background">
            {open ? (
              <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
                <AppBar
                  insetTop={44}
                  title=""
                  level={2}
                  scrollRef={scrollRef}
                  backLabel="Inbox"
                  onBack={() => setReading(null)}
                  trailing={
                    <>
                      <AppBarAction aria-label="Archive" onPress={() => remove(open, "Archived")}><Archive /></AppBarAction>
                      <AppBarAction aria-label="Delete" onPress={() => remove(open, "Deleted")} className="text-destructive"><Trash2 /></AppBarAction>
                    </>
                  }
                />
                <article className="px-4 pb-8 pt-1">
                  <h2 className="text-[20px] font-semibold leading-tight tracking-tight">{open.subject}</h2>
                  <div className="mt-3 flex items-center gap-2.5">
                    <Avatar name={open.from} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium">{open.from}</p>
                      <p className="text-xs text-muted-foreground">to me · {open.time}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-[14px] leading-relaxed text-foreground/90">{open.preview}</p>
                  <p className="mt-3 text-[14px] leading-relaxed text-foreground/90">Let me know if anything needs to change before Friday.</p>
                </article>
              </div>
            ) : (
              <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
                <AppBar
                  insetTop={44}
                  title={unreadOnly ? "Unread" : "Inbox"}
                  largeTitle
                  scrollRef={scrollRef}
                  trailing={
                    <AppBarAction aria-pressed={unreadOnly} onPress={() => setUnreadOnly((u) => !u)} className={cn("text-[15px]", unreadOnly && "font-semibold")}>
                      {unreadOnly ? "Show all" : \`Unread\${unread ? \` (\${unread})\` : ""}\`}
                    </AppBarAction>
                  }
                />
                {shown.length ? (
                  <SwipeRowList aria-label={unreadOnly ? "Unread mail" : "Inbox"} className="divide-y pb-16">
                    {shown.map((m) => {
                      const a = actionsFor(m)
                      return (
                        <SwipeRow
                          key={m.id}
                          aria-label={\`\${m.from}\${m.unread ? ", unread" : ""}\${m.pinned ? ", pinned" : ""}: \${m.subject}, \${m.time}\`}
                          leadingActions={a.leading}
                          trailingActions={a.trailing}
                          onPress={() => {
                            patch(m.id, { unread: false })
                            setReading(m.id)
                          }}
                        >
                          <MailRowContent m={m} />
                        </SwipeRow>
                      )
                    })}
                  </SwipeRowList>
                ) : (
                  <div className="flex flex-col items-center gap-3 px-8 py-16 text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-success/10 text-success"><Inbox className="size-6" /></span>
                    <p className="text-[15px] font-semibold">{unreadOnly ? "No unread mail" : "Inbox zero"}</p>
                    <p className="text-[13px] text-muted-foreground">{unreadOnly ? "You're all caught up." : "Everything is archived or deleted."}</p>
                    {!unreadOnly ? <Button size="sm" variant="outline" onPress={() => setMail(MAIL)}>Restore demo mail</Button> : null}
                  </div>
                )}
              </div>
            )}
            <div ref={portal} className="pointer-events-none absolute inset-x-0 bottom-0 z-30 [&>*]:pointer-events-auto" />
          </div>
        </DeviceFrame>
        <UNSAFE_PortalProvider getContainer={() => portal.current}>
          <Toaster queue={queue} placement="bottom-center" className="absolute bottom-5 w-[calc(100%-1.5rem)]" />
        </UNSAFE_PortalProvider>
      </div>

      <aside aria-label="How to use swipe rows" className="flex w-full max-w-[300px] flex-col gap-3 text-[13px] text-muted-foreground sm:w-60">
        <p className="text-xs font-medium text-foreground">Try it</p>
        <ul className="flex flex-col gap-2.5">
          <li className="flex gap-2"><span className="mt-1 size-2 shrink-0 rounded-full bg-success" /><span><span className="font-medium text-foreground">Swipe left</span> for Archive and Delete; keep going to archive in one move.</span></li>
          <li className="flex gap-2"><span className="mt-1 size-2 shrink-0 rounded-full bg-info" /><span><span className="font-medium text-foreground">Swipe right</span> to mark read or pin.</span></li>
          <li className="flex gap-2"><span className="mt-1 size-2 shrink-0 rounded-full bg-muted-foreground/50" /><span>Tab to a row and press <Kbd size="sm">⇧</Kbd> <Kbd size="sm">F10</Kbd>, or use <span className="font-medium text-foreground">⋯</span>, for the same actions.</span></li>
        </ul>
        <p className="text-xs">Every action can be undone from the toast for 5 seconds.</p>
      </aside>
    </div>
  )
}
`;export{e as default};