var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components"
import { UNSAFE_PortalProvider } from "react-aria"
import { Button as AriaButton } from "react-aria-components"
import { ChevronLeft, Heart, HeartOff, Mail, MailOpen, Share, Star, Trash2 } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { ContextPreview, type ContextPreviewAction } from "@/components/ui/context-preview"
import { DeviceFrame } from "@/components/ui/device-frame"
import { useHaptics } from "@/components/ui/haptics"
import { Kbd } from "@/components/ui/kbd"
import { Toaster, type ToastContent } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Context Preview",
  description: "Long-press, right-click or press the context-menu key on an item to peek: the screen blurs, the item grows into a larger preview with a menu of actions under it, and releasing over an action runs it. Tap the preview to open the item; the menu works fully from the keyboard.",
  category: "Mobile",
  tags: ["mobile", "context menu", "peek", "preview", "long press", "press and hold", "photo grid", "messages", "quick actions", "undo", "keyboard"],
  agent: "Wrap each item of a phone grid or list: <ContextPreview aria-label preview={<LargerView/>} actions={[{ id, label, icon, tone, onAction }]} onOpen={...}>{thumbnail}</ContextPreview>. Add \`contained\` inside a DeviceFrame and put \`data-preview-root\` on the screen element so the blur covers only the phone. Pair Delete with an Undo toast. \`onPeek\` is the place for a haptic. For a plain menu with no preview, use ContextMenu; for row swipes, SwipeRow.",
} satisfies Meta

/** Photo URL that works under any deploy base path (same guard the Daylight blocks use). */
function photo(name: string) {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
  return \`\${base}photos/daylight/\${name}.jpg\`
}

type Photo = { id: string; title: string; place: string; date: string; fav: boolean }
const PHOTOS: Photo[] = [
  { id: "hero", title: "Midtown at golden hour", place: "New York", date: "Nov 24", fav: true },
  { id: "cedar", title: "Walled garden gate", place: "West Sussex", date: "Nov 21", fav: false },
  { id: "fieldwork", title: "Library pavilion", place: "Neuss", date: "Nov 19", fav: false },
  { id: "halcyon", title: "Old distillery yard", place: "Dülmen", date: "Nov 17", fav: true },
  { id: "harbor", title: "Courtyard in glass", place: "Münster", date: "Nov 14", fav: false },
  { id: "lumen", title: "New clinic, south side", place: "Bolzano", date: "Nov 12", fav: false },
  { id: "oakridge", title: "Aurora Apartments", place: "San Antonio", date: "Nov 9", fav: false },
  { id: "brightline", title: "Office facade", place: "Münster", date: "Nov 3", fav: false },
]

type Msg = { from: "me" | "them"; text: string }
type Thread = { id: string; name: string; time: string; unread: boolean; fav: boolean; messages: Msg[] }
const THREADS: Thread[] = [
  { id: "t1", name: "Maya Ruiz", time: "9:38", unread: true, fav: false, messages: [{ from: "me", text: "Door code is 4821, the cat is friendly." }, { from: "them", text: "Perfect, thank you!" }, { from: "them", text: "Parking now, up in 2 minutes." }] },
  { id: "t2", name: "Devon Clarke", time: "8:15", unread: true, fav: true, messages: [{ from: "them", text: "Invite links now last 7 days." }, { from: "them", text: "Can you check the onboarding copy before lunch?" }] },
  { id: "t3", name: "Priya Shah", time: "Yesterday", unread: false, fav: false, messages: [{ from: "them", text: "Renewal terms are attached." }, { from: "me", text: "Thanks, I'll read them tonight." }, { from: "them", text: "No rush, Friday is fine." }] },
  { id: "t4", name: "Lumen Studio", time: "Mon", unread: false, fav: false, messages: [{ from: "them", text: "Your prints are ready for pickup." }, { from: "them", text: "We're open until 6 pm." }] },
  { id: "t5", name: "Sam Okafor", time: "Sun", unread: false, fav: false, messages: [{ from: "me", text: "Climbing Saturday?" }, { from: "them", text: "Yes! 10 am at the gym." }] },
]

type Notify = (title: string, undo?: () => void) => void
type PhoneProps = { notify: Notify; portal: React.RefObject<HTMLDivElement | null> }

function BackBar({ label, onBack, children }: { label: string; onBack: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-2 pb-2 pt-11">
      <AriaButton onPress={onBack} className="flex cursor-default items-center rounded-md pr-2 text-[15px] text-primary outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
        <ChevronLeft className="size-5" /> {label}
      </AriaButton>
      {children}
    </div>
  )
}

function PhotosPhone({ notify, portal }: PhoneProps) {
  const { trigger } = useHaptics()
  const [photos, setPhotos] = React.useState(PHOTOS)
  const [favOnly, setFavOnly] = React.useState(false)
  const [viewing, setViewing] = React.useState<string | null>(null)
  const shown = favOnly ? photos.filter((p) => p.fav) : photos
  const open = viewing ? photos.find((p) => p.id === viewing) : undefined

  const toggleFav = (p: Photo) => {
    setPhotos((list) => list.map((x) => (x.id === p.id ? { ...x, fav: !x.fav } : x)))
    notify(p.fav ? "Removed from Favourites" : "Added to Favourites")
  }
  const remove = (p: Photo) => {
    const index = photos.findIndex((x) => x.id === p.id)
    setPhotos((list) => list.filter((x) => x.id !== p.id))
    if (viewing === p.id) setViewing(null)
    notify("Photo deleted", () => setPhotos((list) => (list.some((x) => x.id === p.id) ? list : [...list.slice(0, index), p, ...list.slice(index)])))
  }
  const share = async (p: Photo) => {
    const link = \`https://fieldnote.photos/s/\${p.id}-\${p.date.replace(" ", "").toLowerCase()}\`
    try {
      await navigator.clipboard.writeText(link)
      notify("Share link copied")
    } catch {
      notify(\`Share link: \${link.replace("https://", "")}\`)
    }
  }
  const actionsFor = (p: Photo): ContextPreviewAction[] => [
    { id: "share", label: "Share", icon: <Share />, onAction: () => void share(p) },
    { id: "fav", label: p.fav ? "Unfavourite" : "Favourite", icon: p.fav ? <HeartOff /> : <Heart />, onAction: () => toggleFav(p) },
    { id: "delete", label: "Delete", icon: <Trash2 />, tone: "destructive", onAction: () => remove(p) },
  ]

  return (
      <div data-preview-root className="relative isolate flex size-full flex-col bg-background">
        {open ? (
          <div className="flex size-full flex-col bg-foreground text-background">
            <BackBar label="Library" onBack={() => setViewing(null)}>
              <AriaButton aria-label={open.fav ? "Unfavourite" : "Favourite"} aria-pressed={open.fav} onPress={() => toggleFav(open)} className="flex size-9 cursor-default items-center justify-center rounded-full text-primary outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                <Heart className={cn("size-5", open.fav && "fill-current")} />
              </AriaButton>
            </BackBar>
            <img src={photo(open.id)} alt={open.title} className="min-h-0 w-full flex-1 object-contain" />
            <div className="px-4 py-4">
              <p className="text-[15px] font-semibold">{open.title}</p>
              <p className="text-[12px] opacity-70">{open.place} · {open.date}</p>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none]">
            <div className="flex items-end justify-between px-4 pb-3 pt-11">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Fieldnote Photos</p>
                <h3 className="text-[22px] font-semibold tracking-tight">{favOnly ? "Favourites" : "Library"}</h3>
              </div>
              <AriaButton
                aria-pressed={favOnly}
                onPress={() => setFavOnly((f) => !f)}
                className={cn("flex h-7 cursor-default items-center gap-1 rounded-full px-2.5 text-[12px] font-medium outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-3.5", favOnly ? "bg-primary text-primary-foreground" : "bg-muted")}
              >
                <Heart className={cn(favOnly && "fill-current")} /> {photos.filter((p) => p.fav).length}
              </AriaButton>
            </div>
            {shown.length ? (
              <ul aria-label="Photos" className="grid grid-cols-2 gap-0.5">
                {shown.map((p) => (
                  <li key={p.id}>
                    <ContextPreview
                      contained
                      aria-label={\`Photo: \${p.title}, \${p.place}, \${p.date}\${p.fav ? ", favourite" : ""}\`}
                      onOpen={() => setViewing(p.id)}
                      onPeek={() => trigger("medium")}
                      actions={actionsFor(p)}
                      previewWidth={240}
                      preview={
                        <>
                          <img src={photo(p.id)} alt="" draggable={false} className="aspect-[4/5] w-full bg-muted object-cover" />
                          <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                            <span className="min-w-0">
                              <span className="block truncate text-[13px] font-semibold">{p.title}</span>
                              <span className="block text-[11px] text-muted-foreground">{p.place} · {p.date}</span>
                            </span>
                            {p.fav ? <Heart aria-label="Favourite" className="size-4 shrink-0 fill-primary text-primary" /> : null}
                          </span>
                        </>
                      }
                      className="relative block aspect-square overflow-hidden bg-muted"
                    >
                      <img src={photo(p.id)} alt="" draggable={false} loading="lazy" className="size-full object-cover" />
                      {p.fav ? <Heart aria-hidden className="absolute bottom-1 left-1 size-3.5 fill-background text-background drop-shadow" /> : null}
                    </ContextPreview>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 px-8 py-16 text-center">
                <Heart className="size-8 text-muted-foreground/50" />
                <p className="text-[14px] font-medium">No favourites yet</p>
                <p className="text-[12px] text-muted-foreground">Press and hold a photo, then choose Favourite.</p>
              </div>
            )}
            <p className="px-4 py-4 text-center text-[11px] text-muted-foreground">{photos.length} photos</p>
          </div>
        )}
        <div ref={portal} className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] [&>*]:pointer-events-auto" />
      </div>
  )
}

function Bubble({ m, small }: { m: Msg; small?: boolean }) {
  return (
    <span className={cn("block max-w-[85%] rounded-2xl px-3 py-1.5 leading-snug", small ? "text-[12px]" : "text-[13.5px]", m.from === "me" ? "self-end rounded-br-md bg-primary text-primary-foreground" : "self-start rounded-bl-md bg-muted")}>
      {m.text}
    </span>
  )
}

function MessagesPhone({ notify, portal }: PhoneProps) {
  const { trigger } = useHaptics()
  const [threads, setThreads] = React.useState(THREADS)
  const [reading, setReading] = React.useState<string | null>(null)
  const open = reading ? threads.find((t) => t.id === reading) : undefined
  const patch = (id: string, p: Partial<Thread>) => setThreads((list) => list.map((t) => (t.id === id ? { ...t, ...p } : t)))

  const remove = (t: Thread) => {
    const index = threads.findIndex((x) => x.id === t.id)
    setThreads((list) => list.filter((x) => x.id !== t.id))
    notify(\`Deleted chat with \${t.name.split(" ")[0]}\`, () => setThreads((list) => (list.some((x) => x.id === t.id) ? list : [...list.slice(0, index), t, ...list.slice(index)])))
  }
  const actionsFor = (t: Thread): ContextPreviewAction[] => [
    { id: "read", label: t.unread ? "Mark as read" : "Mark as unread", icon: t.unread ? <MailOpen /> : <Mail />, onAction: () => patch(t.id, { unread: !t.unread }) },
    {
      id: "fav",
      label: t.fav ? "Unfavourite" : "Favourite",
      icon: <Star />,
      onAction: () => {
        patch(t.id, { fav: !t.fav })
        notify(t.fav ? \`\${t.name} removed from Favourites\` : \`\${t.name} added to Favourites\`, () => patch(t.id, { fav: t.fav }))
      },
    },
    { id: "delete", label: "Delete", icon: <Trash2 />, tone: "destructive", onAction: () => remove(t) },
  ]
  const ordered = [...threads.filter((t) => t.fav), ...threads.filter((t) => !t.fav)]

  return (
      <div data-preview-root className="relative isolate flex size-full flex-col bg-background">
        {open ? (
          <div className="flex size-full flex-col">
            <BackBar label="Chats" onBack={() => setReading(null)}>
              <span className="pr-2 text-[14px] font-semibold">{open.name}</span>
            </BackBar>
            <div className="flex flex-1 flex-col justify-end gap-1.5 border-t px-3 pb-6 pt-3">
              {open.messages.map((m, i) => <Bubble key={i} m={m} />)}
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none]">
            <div className="px-4 pb-2 pt-11">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Fieldnote</p>
              <h3 className="text-[22px] font-semibold tracking-tight">Chats</h3>
            </div>
            {ordered.length ? (
              <ul aria-label="Chats" className="flex flex-col">
                {ordered.map((t) => {
                  const last = t.messages[t.messages.length - 1]!
                  return (
                    <li key={t.id}>
                      <ContextPreview
                        contained
                        aria-label={\`\${t.name}\${t.unread ? ", unread" : ""}\${t.fav ? ", favourite" : ""}: \${last.text}, \${t.time}\`}
                        onOpen={() => {
                          patch(t.id, { unread: false })
                          setReading(t.id)
                        }}
                        onPeek={() => trigger("medium")}
                        actions={actionsFor(t)}
                        previewWidth={250}
                        preview={
                          <span className="flex flex-col">
                            <span className="flex items-center gap-2 border-b px-3 py-2.5">
                              <Avatar name={t.name} size="xs" />
                              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{t.name}</span>
                              <span className="text-[11px] text-muted-foreground">{t.time}</span>
                            </span>
                            <span className="flex flex-col gap-1 p-3">
                              {t.messages.map((m, i) => <Bubble key={i} m={m} small />)}
                            </span>
                          </span>
                        }
                        className="flex items-center gap-3 bg-background px-4 py-2.5 data-[peeking]:bg-muted"
                      >
                        <span className="relative">
                          <Avatar name={t.name} />
                          {t.unread ? <span aria-hidden className="absolute -left-2.5 top-1/2 size-2 -translate-y-1/2 rounded-full bg-info" /> : null}
                        </span>
                        <span className="min-w-0 flex-1 border-b pb-2.5 pt-0.5">
                          <span className="flex items-baseline gap-2">
                            <span className={cn("min-w-0 flex-1 truncate text-[14px]", t.unread ? "font-semibold" : "font-medium")}>{t.name}</span>
                            {t.fav ? <Star aria-hidden className="size-3 shrink-0 fill-warning text-warning" /> : null}
                            <span className="shrink-0 text-[11px] text-muted-foreground">{t.time}</span>
                          </span>
                          <span className={cn("block truncate text-[12.5px]", t.unread ? "text-foreground" : "text-muted-foreground")}>{last.from === "me" ? "You: " : ""}{last.text}</span>
                        </span>
                      </ContextPreview>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 px-8 py-16 text-center">
                <p className="text-[14px] font-medium">No chats</p>
                <AriaButton onPress={() => setThreads(THREADS)} className="cursor-default rounded-md text-[13px] text-primary outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">Restore demo chats</AriaButton>
              </div>
            )}
          </div>
        )}
        <div ref={portal} className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] [&>*]:pointer-events-auto" />
      </div>
  )
}

export default function Example() {
  // One toast region, shown in whichever phone the last action came from (two regions would share a landmark name).
  const queue = React.useMemo(() => new ToastQueue<ToastContent>({ maxVisibleToasts: 2 }), [])
  const photosPortal = React.useRef<HTMLDivElement>(null)
  const chatsPortal = React.useRef<HTMLDivElement>(null)
  const [where, setWhere] = React.useState<"photos" | "chats">("photos")
  const notifyIn = (phone: "photos" | "chats"): Notify => (title, undo) => {
    setWhere(phone)
    const key: string = queue.add(
      { title, action: undo ? { label: "Undo", onAction: () => { undo(); queue.close(key) } } : undefined },
      { timeout: 5000 },
    )
  }
  return (
    <div className="@container w-full">
      <div className="flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-6">
        <div className="w-[300px] max-w-full shrink-0">
          <DeviceFrame width={300}>
            <PhotosPhone notify={notifyIn("photos")} portal={photosPortal} />
          </DeviceFrame>
        </div>
        <div className="w-[300px] max-w-full shrink-0">
          <DeviceFrame width={300}>
            <MessagesPhone notify={notifyIn("chats")} portal={chatsPortal} />
          </DeviceFrame>
        </div>
        <UNSAFE_PortalProvider getContainer={() => (where === "photos" ? photosPortal : chatsPortal).current}>
          <Toaster key={where} queue={queue} placement="bottom-center" className="absolute bottom-5 w-[calc(100%-1.5rem)]" />
        </UNSAFE_PortalProvider>
        <aside aria-label="How to peek" className="flex w-full max-w-[300px] flex-col gap-3 text-[13px] text-muted-foreground @[1000px]:w-56">
          <p className="text-xs font-medium text-foreground">Try it</p>
          <ul className="flex flex-col gap-2.5">
            <li><span className="font-medium text-foreground">Press and hold</span> a photo or chat, then slide onto an action and let go.</li>
            <li><span className="font-medium text-foreground">Right-click</span>, or focus an item and press <Kbd size="sm">⇧</Kbd> <Kbd size="sm">F10</Kbd>; arrows and <Kbd size="sm">Enter</Kbd> pick an action.</li>
            <li><span className="font-medium text-foreground">Tap the preview</span> to open it; <Kbd size="sm">Esc</Kbd> or tap outside closes.</li>
          </ul>
          <p className="text-xs">Deletes can be undone from the toast.</p>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};