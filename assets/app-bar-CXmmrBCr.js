var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Check, Menu as MenuIcon, MoreVertical, Search, Send, SquarePen } from "@/components/ui/icons"
import { AppBar, AppBarAction } from "@/components/ui/app-bar"
import { Avatar } from "@/components/ui/avatar"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Menu, MenuItem, MenuPopover, MenuSection, MenuTrigger } from "@/components/ui/menu"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "App Bar",
  description: "The top bar of a phone app screen: a large title that collapses into a compact one as its scroll container scrolls, a back button with the previous screen's label, action slots and a search field, in iOS and Material looks.",
  category: "Mobile",
  tags: ["mobile", "app bar", "navigation bar", "top app bar", "large title", "header", "toolbar", "ios", "material", "collapsing header", "phone"],
  agent: "Use as the header of a phone app screen (not a website navbar: use Navbar for that). Render <AppBar> as the first child of the screen's scroll container and pass that container as \`scrollRef\`; the bar sticks and \`largeTitle\` collapses as it scrolls. Props: \`look\` ('ios' centred | 'material' left-aligned with elevation), \`backLabel\` + \`onBack\`, \`leading\` / \`trailing\` (AppBarAction buttons, icon-only ones need aria-label), \`search\` (a SearchField under the large title). Shown here inside DeviceFrame.",
} satisfies Meta

type Chat = { id: string; name: string; last: string; time: string; unread: boolean; known: boolean; thread: { me: boolean; text: string }[] }

const CHATS: Chat[] = [
  { id: "ana", name: "Ana Ruiz", last: "Running 5 min late, grab us a table?", time: "9:38", unread: true, known: true, thread: [{ me: true, text: "Lunch at Tartine at 12:30?" }, { me: false, text: "Perfect, see you there" }, { me: false, text: "Running 5 min late, grab us a table?" }] },
  { id: "dev", name: "Devon Clarke", last: "Shipped the onboarding fix 🎉", time: "9:12", unread: true, known: true, thread: [{ me: false, text: "Found the bug: the invite link expired after 1 hour." }, { me: true, text: "Nice catch. Can we make it 7 days?" }, { me: false, text: "Shipped the onboarding fix 🎉" }] },
  { id: "mia", name: "Mia Chen", last: "The photos from Saturday are up", time: "8:47", unread: false, known: true, thread: [{ me: false, text: "The photos from Saturday are up" }] },
  { id: "bank", name: "Halcyon Bank", last: "Your card ending 4821 was used at…", time: "8:02", unread: true, known: false, thread: [{ me: false, text: "Your card ending 4821 was used at Blue Bottle for $6.50. Reply STOP to opt out." }] },
  { id: "jo", name: "Jordan Patel", last: "You: Sounds good, Thursday it is", time: "Yesterday", unread: false, known: true, thread: [{ me: false, text: "Climbing Thursday instead?" }, { me: true, text: "Sounds good, Thursday it is" }] },
  { id: "sam", name: "Sam Okafor", last: "Can you send the deck before 3?", time: "Yesterday", unread: false, known: true, thread: [{ me: false, text: "Can you send the deck before 3?" }] },
  { id: "dent", name: "Lumen Dental", last: "Reminder: cleaning on Dec 4 at 10:00", time: "Mon", unread: false, known: false, thread: [{ me: false, text: "Reminder: cleaning on Dec 4 at 10:00. Reply C to confirm." }] },
  { id: "lea", name: "Léa Martin", last: "Merci! The plant is thriving", time: "Mon", unread: false, known: true, thread: [{ me: false, text: "Merci! The plant is thriving" }] },
  { id: "kai", name: "Kai Nakamura", last: "You: I'll bring the projector", time: "Sun", unread: false, known: true, thread: [{ me: true, text: "I'll bring the projector" }] },
  { id: "ola", name: "Ola Berg", last: "Booked the cabin for March!", time: "Sat", unread: false, known: true, thread: [{ me: false, text: "Booked the cabin for March!" }] },
  { id: "park", name: "Northwind Parking", last: "Your permit renews on Dec 1", time: "Fri", unread: false, known: false, thread: [{ me: false, text: "Your permit renews on Dec 1." }] },
  { id: "eli", name: "Eli Brooks", last: "Haha, exactly what I said", time: "Thu", unread: false, known: true, thread: [{ me: false, text: "Haha, exactly what I said" }] },
]

const STATUS = 44

const FILTERS = ["All Messages", "Known Senders", "Unknown Senders", "Unread Messages"] as const
type Filter = (typeof FILTERS)[number]
const pass = (c: Chat, f: Filter) => (f === "Known Senders" ? c.known : f === "Unknown Senders" ? !c.known : f === "Unread Messages" ? c.unread : true)

function Screen({ children, scrollRef, className }: { children: React.ReactNode; scrollRef: React.RefObject<HTMLDivElement | null>; className?: string }) {
  // The bars get insetTop={STATUS} so their background runs under the status bar and the camera island.
  return (
    <div className={cn("flex size-full flex-col bg-background", className)}>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
        {children}
      </div>
    </div>
  )
}

function ChatRow({ chat, onOpen, material }: { chat: Chat; onOpen: () => void; material?: boolean }) {
  return (
    <li>
      <AriaButton
        onPress={onOpen}
        aria-label={\`\${chat.name}\${chat.unread ? ", unread" : ""}: \${chat.last}, \${chat.time}\`}
        className={cn(
          "flex w-full cursor-default items-center gap-3 px-4 py-2.5 text-left outline-none transition-colors data-[pressed]:bg-accent data-[hovered]:bg-accent/50 data-[focus-visible]:bg-accent",
          material && "py-3",
        )}
      >
        {!material ? <span aria-hidden className={cn("size-2 shrink-0 rounded-full", chat.unread ? "bg-primary" : "bg-transparent")} /> : null}
        <Avatar name={chat.name} size="md" className="-ml-1" />
        <span className={cn("min-w-0 flex-1", !material && "border-b pb-2.5 -mb-2.5")}>
          <span className="flex items-baseline gap-2">
            <span className={cn("min-w-0 flex-1 truncate text-[15px]", chat.unread || material ? "font-semibold" : "font-medium")}>{chat.name}</span>
            <span className={cn("shrink-0 text-xs tabular-nums", chat.unread && material ? "font-semibold text-primary" : "text-muted-foreground")}>{chat.time}</span>
          </span>
          <span className={cn("mt-0.5 line-clamp-1 text-[13px]", chat.unread && material ? "font-medium text-foreground" : "text-muted-foreground")}>{chat.last}</span>
        </span>
      </AriaButton>
    </li>
  )
}

function Thread({ chat, onBack, onSend, material }: { chat: Chat; onBack: () => void; onSend: (text: string) => void; material?: boolean }) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [draft, setDraft] = React.useState("")
  React.useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [chat.thread.length])
  const send = () => {
    if (!draft.trim()) return
    onSend(draft.trim())
    setDraft("")
  }
  return (
    <div className="flex size-full flex-col bg-background">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
        <AppBar insetTop={STATUS} look={material ? "material" : "ios"} title={chat.name} backLabel="Messages" onBack={onBack} scrollRef={scrollRef} level={2} />
        <ol aria-label={\`Conversation with \${chat.name}\`} className="flex flex-col gap-1.5 px-3 pb-3 pt-2">
          {chat.thread.map((m, i) => (
            <li key={i} className={cn("max-w-[78%] rounded-2xl px-3 py-1.5 text-[14px] leading-snug", m.me ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted text-foreground")}>
              {m.text}
            </li>
          ))}
        </ol>
      </div>
      <form
        className="flex items-center gap-2 border-t bg-background px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Message"
          placeholder="Message"
          className="h-9 min-w-0 flex-1 rounded-full border border-input bg-background px-3.5 text-[14px] outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/40"
        />
        <AriaButton type="submit" aria-label="Send" isDisabled={!draft.trim()} className="flex size-9 shrink-0 cursor-default items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-opacity data-[disabled]:opacity-40 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4">
          <Send aria-hidden />
        </AriaButton>
      </form>
    </div>
  )
}

function useChats() {
  const [chats, setChats] = React.useState(CHATS)
  const open = (id: string) => setChats((list) => list.map((c) => (c.id === id ? { ...c, unread: false } : c)))
  const send = (id: string, text: string) =>
    setChats((list) => {
      const c = list.find((x) => x.id === id)!
      const next = { ...c, last: \`You: \${text}\`, time: "Now", unread: false, thread: [...c.thread, { me: true, text }] }
      return [next, ...list.filter((x) => x.id !== id)]
    })
  const create = (name: string, text: string) => {
    const id = \`new-\${Date.now()}\`
    setChats((list) => [{ id, name, last: \`You: \${text}\`, time: "Now", unread: false, known: true, thread: [{ me: true, text }] }, ...list])
    return id
  }
  const readAll = () => setChats((list) => list.map((c) => ({ ...c, unread: false })))
  return { chats, open, send, create, readAll }
}

/* ---------------------------------------------------------------- iOS phone */

function IosMessages() {
  const { chats, open, send, create } = useChats()
  const [screen, setScreen] = React.useState<{ kind: "list" } | { kind: "filters" } | { kind: "compose" } | { kind: "thread"; id: string }>({ kind: "list" })
  const [filter, setFilter] = React.useState<Filter>("All Messages")
  const [query, setQuery] = React.useState("")
  const listRef = React.useRef<HTMLDivElement>(null)
  const filtersRef = React.useRef<HTMLDivElement>(null)
  const composeRef = React.useRef<HTMLDivElement>(null)
  const [to, setTo] = React.useState("")
  const [body, setBody] = React.useState("")

  const shown = chats.filter((c) => pass(c, filter) && (c.name + c.last).toLowerCase().includes(query.toLowerCase()))
  const title = filter === "All Messages" ? "Messages" : filter.replace(" Messages", "")

  if (screen.kind === "thread") {
    const chat = chats.find((c) => c.id === screen.id)!
    return <Thread key={chat.id} chat={chat} onBack={() => setScreen({ kind: "list" })} onSend={(t) => send(chat.id, t)} />
  }
  if (screen.kind === "filters") {
    return (
      <Screen scrollRef={filtersRef} className="bg-muted/50">
        <AppBar insetTop={STATUS} title="Filters" largeTitle scrollRef={filtersRef} className="data-[scrolled]:bg-muted/80" trailing={<AppBarAction onPress={() => setScreen({ kind: "list" })} className="font-semibold">Done</AppBarAction>} />
        <ul aria-label="Message filters" className="mx-4 mt-2 overflow-hidden rounded-xl bg-card">
          {FILTERS.map((f) => {
            const count = chats.filter((c) => pass(c, f)).length
            return (
              <li key={f} className="border-b last:border-b-0">
                <AriaButton
                  onPress={() => {
                    setFilter(f)
                    setScreen({ kind: "list" })
                  }}
                  aria-current={filter === f || undefined}
                  className="flex w-full cursor-default items-center gap-3 px-4 py-3 text-left text-[15px] outline-none data-[pressed]:bg-accent data-[focus-visible]:bg-accent"
                >
                  <span className="flex-1">{f}</span>
                  <span className="text-[13px] tabular-nums text-muted-foreground">{count}</span>
                  <Check aria-hidden className={cn("size-4 text-primary", filter !== f && "invisible")} />
                </AriaButton>
              </li>
            )
          })}
        </ul>
        <p className="px-8 pt-2 text-[12px] text-muted-foreground">Unknown senders are numbers that aren't in your contacts.</p>
      </Screen>
    )
  }
  if (screen.kind === "compose") {
    const canSend = to.trim() && body.trim()
    return (
      <Screen scrollRef={composeRef}>
        <AppBar
          insetTop={STATUS}
          title="New Message"
          scrollRef={composeRef}
          level={2}
          leading={<AppBarAction onPress={() => setScreen({ kind: "list" })}>Cancel</AppBarAction>}
          trailing={
            <AppBarAction
              isDisabled={!canSend}
              className="font-semibold"
              onPress={() => {
                const id = create(to.trim(), body.trim())
                setTo("")
                setBody("")
                setScreen({ kind: "thread", id })
              }}
            >
              Send
            </AppBarAction>
          }
        />
        <label className="flex items-center gap-2 border-b px-4 py-2.5 text-[15px]">
          <span className="text-muted-foreground">To:</span>
          <input autoFocus value={to} onChange={(e) => setTo(e.target.value)} placeholder="Name or number" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/60" />
        </label>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} aria-label="Message" placeholder="Write a message" rows={5} className="w-full resize-none bg-transparent px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground/60" />
      </Screen>
    )
  }
  return (
    <Screen scrollRef={listRef}>
      <AppBar
          insetTop={STATUS}
        title={title}
        largeTitle
        scrollRef={listRef}
        backLabel="Filters"
        onBack={() => setScreen({ kind: "filters" })}
        trailing={<AppBarAction aria-label="New message" onPress={() => setScreen({ kind: "compose" })}><SquarePen /></AppBarAction>}
        search={<SearchField aria-label="Search messages" value={query} onChange={setQuery} size="sm" className="[&_[role=group]]:border-transparent [&_[role=group]]:bg-muted [&_[role=group]]:shadow-none" />}
      />
      <ul aria-label={title} className="pb-6">
        {shown.map((c) => (
          <ChatRow
            key={c.id}
            chat={c}
            onOpen={() => {
              open(c.id)
              setScreen({ kind: "thread", id: c.id })
            }}
          />
        ))}
      </ul>
      {!shown.length ? <p className="px-6 py-10 text-center text-[14px] text-muted-foreground">No messages match.</p> : null}
    </Screen>
  )
}

/* ---------------------------------------------------------------- Material phone */

function MaterialMessages() {
  const { chats, open, send, readAll } = useChats()
  const [threadId, setThreadId] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<Filter>("All Messages")
  const [searching, setSearching] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const ref = React.useRef<HTMLDivElement>(null)
  const unread = chats.filter((c) => c.unread).length
  const shown = chats.filter((c) => pass(c, filter) && (c.name + c.last).toLowerCase().includes(query.toLowerCase()))

  if (threadId) {
    const chat = chats.find((c) => c.id === threadId)!
    return <Thread material chat={chat} onBack={() => setThreadId(null)} onSend={(t) => send(chat.id, t)} />
  }
  return (
    <Screen scrollRef={ref}>
      <AppBar
          insetTop={STATUS}
        look="material"
        title={filter === "All Messages" ? "Messages" : filter}
        largeTitle
        scrollRef={ref}
        leading={
          <MenuTrigger>
            <AppBarAction aria-label="Show conversations"><MenuIcon /></AppBarAction>
            <MenuPopover placement="bottom start">
              <Menu selectionMode="single" selectedKeys={[filter]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setFilter(v as Filter) }}>
                <MenuSection title="Show">
                  {FILTERS.map((f) => <MenuItem key={f} id={f}>{f}</MenuItem>)}
                </MenuSection>
              </Menu>
            </MenuPopover>
          </MenuTrigger>
        }
        trailing={
          <>
            <AppBarAction aria-label={searching ? "Close search" : "Search"} aria-pressed={searching} onPress={() => { setSearching((s) => !s); setQuery("") }} className={cn(searching && "bg-accent")}>
              <Search />
            </AppBarAction>
            <MenuTrigger>
              <AppBarAction aria-label="More options"><MoreVertical /></AppBarAction>
              <MenuPopover placement="bottom end">
                <Menu onAction={(k) => k === "read" && readAll()} disabledKeys={unread ? [] : ["read"]}>
                  <MenuItem id="read" icon={<Check />}>Mark all as read{unread ? \` (\${unread})\` : ""}</MenuItem>
                </Menu>
              </MenuPopover>
            </MenuTrigger>
          </>
        }
        search={searching ? <SearchField autoFocus aria-label="Search conversations" pill value={query} onChange={setQuery} placeholder="Search conversations" /> : undefined}
      />
      <ul aria-label="Conversations" className="pb-20">
        {shown.map((c) => (
          <ChatRow
            key={c.id}
            material
            chat={c}
            onOpen={() => {
              open(c.id)
              setThreadId(c.id)
            }}
          />
        ))}
      </ul>
      {!shown.length ? <p className="px-6 py-10 text-center text-[14px] text-muted-foreground">No conversations match.</p> : null}
    </Screen>
  )
}

export default function Example() {
  const [look, setLook] = React.useState("ios")
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <SegmentedControl aria-label="Look" value={look} onChange={setLook} size="sm" className="sm:hidden">
        <SegmentedControlItem value="ios">iOS</SegmentedControlItem>
        <SegmentedControlItem value="material">Material</SegmentedControlItem>
      </SegmentedControl>
      <div className="flex w-full flex-wrap items-start justify-center gap-10">
        <figure className={cn("flex flex-col items-center gap-3", look !== "ios" && "max-sm:hidden")}>
          <DeviceFrame width={300}>
            <IosMessages />
          </DeviceFrame>
          <figcaption className="text-xs text-muted-foreground">look="ios" · scroll the list, tap Filters or a chat</figcaption>
        </figure>
        <figure className={cn("flex flex-col items-center gap-3", look !== "material" && "max-sm:hidden")}>
          <DeviceFrame width={300}>
            <MaterialMessages />
          </DeviceFrame>
          <figcaption className="text-xs text-muted-foreground">look="material" · elevation when scrolled</figcaption>
        </figure>
      </div>
    </div>
  )
}
`;export{e as default};