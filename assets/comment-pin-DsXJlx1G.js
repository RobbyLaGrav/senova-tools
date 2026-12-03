var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { Button as AriaButton, ToggleButton } from "react-aria-components"
import { usePress } from "react-aria"
import { Check, MessageSquarePlus, RotateCcw } from "@/components/ui/icons"
import { cn, scrollWithin } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Popover } from "@/components/ui/popover"
import { TextArea } from "@/components/ui/text-field"

export interface CommentPinReply {
  id: string
  author: { name: string; src?: string }
  body: string
  createdAt: number
}

export interface CommentPinData {
  id: string
  /** Position as a fraction of the image width and height (0 to 1). */
  x: number
  y: number
  author: { name: string; src?: string }
  body: string
  createdAt: number
  resolved?: boolean
  replies?: CommentPinReply[]
}

export const commentPinVariants = cva(
  [
    "absolute z-[1] flex size-6 -translate-y-full @2xl:size-7 cursor-default items-center justify-center rounded-full rounded-bl-[4px] text-xs font-semibold tabular-nums shadow-md outline-none ring-2 ring-background",
    "origin-bottom-left transition-[transform,opacity,background-color,box-shadow] duration-200 ease-out-expo animate-zoom-in",
    "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
  ],
  {
    variants: {
      state: {
        open: "bg-primary text-primary-foreground",
        resolved: "bg-muted-foreground text-background opacity-45",
        draft: "bg-foreground text-background",
      },
      active: { true: "z-[2] scale-[1.18] opacity-100 shadow-lg ring-ring/70", false: "" },
    },
    defaultVariants: { state: "open", active: false },
  },
)

const timeAgo = (t: number, now: number) => {
  const min = Math.max(0, Math.round((now - t) / 60_000))
  if (min < 1) return "just now"
  if (min < 60) return \`\${min} min ago\`
  const h = Math.round(min / 60)
  if (h < 24) return \`\${h} h ago\`
  const d = Math.round(h / 24)
  return d === 1 ? "yesterday" : \`\${d} days ago\`
}

export interface CommentPinsProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Image URL. Pins are placed on the image as fractions of its size, so they stay put at any width. */
  src: string
  alt: string
  /** Controlled pins (their order sets their numbers). */
  pins?: CommentPinData[]
  defaultPins?: CommentPinData[]
  onPinsChange?: (pins: CommentPinData[]) => void
  /** Author for new comments and replies. */
  currentUser: { name: string; src?: string }
  /** "Now" for relative times; pass it for stable demos. */
  now?: number
  /** Heading above the comment list. */
  title?: string
}

/**
 * Numbered comment pins on an image or area, with a synced sidebar list. "Add comment" then click (or Enter for the
 * centre) places a pin and opens a composer; pins open on Enter, can be replied to and resolved (they fade and move to
 * Resolved). Hovering or selecting a list row highlights its pin and the other way round.
 */
export function CommentPins({ src, alt, pins, defaultPins = [], onPinsChange, currentUser, now: nowProp, title = "Comments", className, ...props }: CommentPinsProps) {
  const [internal, setInternal] = React.useState(defaultPins)
  const list = pins ?? internal
  const [adding, setAdding] = React.useState(false)
  const [draft, setDraft] = React.useState<{ x: number; y: number } | null>(null)
  const [text, setText] = React.useState("")
  const [reply, setReply] = React.useState("")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [hoverId, setHoverId] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [clock, setClock] = React.useState(0)
  const startedAt = React.useRef<number | null>(null)
  React.useEffect(() => {
    startedAt.current = Date.now()
  }, [])
  const now = (nowProp ?? Date.now()) + clock

  // Escape leaves "Add comment" mode wherever focus is (the composer handles its own Escape).
  React.useEffect(() => {
    if (!adding) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        setAdding(false)
        setDraft(null)
        setOpenId(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [adding])

  const areaRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const pinEls = React.useRef(new Map<string, HTMLElement>())
  const anchorRef = React.useRef<HTMLElement | null>(null)

  const commit = (next: CommentPinData[]) => {
    if (pins === undefined) setInternal(next)
    onPinsChange?.(next)
  }
  const numberOf = (id: string) => list.findIndex((p) => p.id === id) + 1
  const highlighted = hoverId ?? selectedId ?? openId
  const tick = () => setClock(startedAt.current ? Date.now() - startedAt.current : 0)

  const openPin = (id: string) => {
    setDraft(null)
    setSelectedId(id)
    setReply("")
    anchorRef.current = pinEls.current.get(id) ?? null
    setOpenId(id)
    const row = listRef.current?.querySelector(\`[data-pin-row="\${id}"]\`)
    scrollWithin(row, "nearest", "smooth")
  }
  const closePopover = () => {
    setOpenId(null)
    if (draft) {
      setDraft(null)
      setAdding(false)
    }
  }

  const { pressProps } = usePress({
    isDisabled: !adding,
    onPress: (e) => {
      const el = areaRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const keyboard = e.pointerType === "keyboard" || e.pointerType === "virtual"
      const x = keyboard ? 0.5 : Math.min(0.97, Math.max(0.02, e.x / r.width))
      const y = keyboard ? 0.5 : Math.min(0.98, Math.max(0.06, e.y / r.height))
      setText("")
      setOpenId(null)
      setDraft({ x, y })
      // Wait for the draft pin to render, then anchor the composer to it.
      requestAnimationFrame(() => {
        anchorRef.current = pinEls.current.get("draft") ?? null
        setOpenId("draft")
      })
    },
  })

  const post = () => {
    if (!draft || !text.trim()) return
    tick()
    const id = \`pin-\${Date.now().toString(36)}\`
    const created: CommentPinData = { id, x: draft.x, y: draft.y, author: currentUser, body: text.trim(), createdAt: (nowProp ?? Date.now()) + (startedAt.current ? Date.now() - startedAt.current : 0) }
    commit([...list, created])
    setDraft(null)
    setAdding(false)
    setText("")
    setSelectedId(id)
    setOpenId(null)
    setAnnouncement(\`Comment \${list.length + 1} posted.\`)
  }

  const setResolved = (id: string, resolved: boolean) => {
    commit(list.map((p) => (p.id === id ? { ...p, resolved } : p)))
    setOpenId(null)
    setAnnouncement(\`Comment \${numberOf(id)} \${resolved ? "resolved" : "reopened"}.\`)
  }

  const sendReply = (id: string) => {
    if (!reply.trim()) return
    tick()
    const r: CommentPinReply = { id: \`r-\${Date.now().toString(36)}\`, author: currentUser, body: reply.trim(), createdAt: (nowProp ?? Date.now()) + (startedAt.current ? Date.now() - startedAt.current : 0) }
    commit(list.map((p) => (p.id === id ? { ...p, replies: [...(p.replies ?? []), r] } : p)))
    setReply("")
    setAnnouncement(\`Reply added to comment \${numberOf(id)}.\`)
  }

  const open = list.filter((p) => !p.resolved)
  const resolved = list.filter((p) => p.resolved)
  const active = openId && openId !== "draft" ? list.find((p) => p.id === openId) : undefined

  const row = (p: CommentPinData) => {
    const isHi = highlighted === p.id
    return (
      <li key={p.id}>
        <AriaButton
          data-pin-row={p.id}
          onPress={() => openPin(p.id)}
          onHoverStart={() => setHoverId(p.id)}
          onHoverEnd={() => setHoverId((h) => (h === p.id ? null : h))}
          onFocus={() => setHoverId(p.id)}
          onBlur={() => setHoverId((h) => (h === p.id ? null : h))}
          aria-label={\`Comment \${numberOf(p.id)} by \${p.author.name}\${p.resolved ? ", resolved" : ""}: \${p.body}\`}
          className={cn(
            "flex w-full cursor-default items-start gap-3 rounded-lg px-2.5 py-2 text-left outline-none transition-colors",
            "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            isHi ? "bg-primary/[0.07]" : "data-[hovered]:bg-muted/60",
            p.resolved && "opacity-70",
          )}
        >
          <span aria-hidden className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full rounded-bl-[3px] text-[10.5px] font-semibold tabular-nums", p.resolved ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground")}>
            {p.resolved ? <Check className="size-3" /> : numberOf(p.id)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-2">
              <span className="truncate text-sm font-medium">{p.author.name}</span>
              <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{timeAgo(p.createdAt, now)}</span>
            </span>
            <span className={cn("mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground", p.resolved && "line-through decoration-muted-foreground/40")}>{p.body}</span>
            {p.replies?.length ? <span className="mt-1 block text-[11px] font-medium text-primary">{p.replies.length} {p.replies.length === 1 ? "reply" : "replies"}</span> : null}
          </span>
        </AriaButton>
      </li>
    )
  }

  return (
    <div data-slot="comment-pins" className={cn("grid w-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm @2xl:grid-cols-[1fr_17rem]", className)} {...props}>
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2.5">
          <ToggleButton
            isSelected={adding}
            onChange={(on) => {
              setAdding(on)
              if (!on) {
                setDraft(null)
                setOpenId(null)
              }
              setAnnouncement(on ? "Add comment mode. Click the image to place a pin, or press Enter on it to place one in the centre." : "Add comment mode off.")
            }}
            className={cn(
              "inline-flex h-8 cursor-default items-center gap-1.5 rounded-md border px-3 text-sm font-medium outline-none transition-colors [&_svg]:size-4",
              "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
              "border-input bg-background data-[hovered]:bg-accent",
              "data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground",
            )}
          >
            <MessageSquarePlus aria-hidden />
            {adding ? "Click to place" : "Add comment"}
          </ToggleButton>
          <p className="ml-auto text-xs text-muted-foreground">
            {adding ? "Click anywhere on the photo · Esc to cancel" : <><span className="font-medium text-foreground tabular-nums">{open.length}</span> open · {resolved.length} resolved</>}
          </p>
        </div>
        <div className="bg-muted/40 p-2 @2xl:p-3">
          <div
            ref={areaRef}
            {...(adding ? pressProps : {})}
            role={adding ? "button" : undefined}
            tabIndex={adding ? 0 : undefined}
            aria-label={adding ? "Place a comment. Click a spot, or press Enter to place it in the centre." : undefined}
            className={cn(
              "relative overflow-hidden rounded-lg outline-none",
              adding && "cursor-crosshair ring-2 ring-primary/60 ring-offset-2 ring-offset-card focus-visible:ring-[3px] focus-visible:ring-ring",
            )}
          >
            <img src={src} alt={alt} draggable={false} className="block h-auto w-full select-none bg-muted" />
            {adding ? <div aria-hidden className="pointer-events-none absolute inset-0 bg-primary/[0.04]" /> : null}
            {list.map((p) => (
              <AriaButton
                key={p.id}
                ref={(el: HTMLButtonElement | null) => {
                  if (el) pinEls.current.set(p.id, el)
                  else pinEls.current.delete(p.id)
                }}
                onPress={() => openPin(p.id)}
                onHoverStart={() => setHoverId(p.id)}
                onHoverEnd={() => setHoverId((h) => (h === p.id ? null : h))}
                aria-label={\`Comment \${numberOf(p.id)} by \${p.author.name}\${p.resolved ? ", resolved" : ""}\`}
                aria-expanded={openId === p.id}
                style={{ left: \`\${p.x * 100}%\`, top: \`\${p.y * 100}%\` }}
                className={commentPinVariants({ state: p.resolved ? "resolved" : "open", active: highlighted === p.id })}
              >
                {p.resolved ? <Check aria-hidden className="size-3.5" /> : numberOf(p.id)}
              </AriaButton>
            ))}
            {draft ? (
              <span
                ref={(el) => {
                  if (el) pinEls.current.set("draft", el)
                  else pinEls.current.delete("draft")
                }}
                aria-hidden
                style={{ left: \`\${draft.x * 100}%\`, top: \`\${draft.y * 100}%\` }}
                className={commentPinVariants({ state: "draft", active: true })}
              >
                {list.length + 1}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <aside aria-label={title} className="flex min-h-0 flex-col border-t @2xl:border-l @2xl:border-t-0">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          <span className="rounded-full bg-primary/10 px-1.5 text-[11px] font-medium tabular-nums text-primary">{open.length}</span>
        </div>
        <div ref={listRef} className="max-h-72 flex-1 overflow-y-auto p-2 @2xl:max-h-none">
          {open.length ? (
            <ul className="flex flex-col gap-0.5">{open.map(row)}</ul>
          ) : (
            <p className="px-2.5 py-6 text-center text-xs text-muted-foreground">No open comments. Use “Add comment” to drop a pin.</p>
          )}
          {resolved.length ? (
            <>
              <h4 className="px-2.5 pb-1 pt-4 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Resolved · {resolved.length}</h4>
              <ul className="flex flex-col gap-0.5">{resolved.map(row)}</ul>
            </>
          ) : null}
        </div>
      </aside>

      <Popover
        triggerRef={anchorRef as React.RefObject<HTMLElement>}
        isOpen={!!openId && !!anchorRef.current}
        onOpenChange={(o) => {
          if (!o) closePopover()
        }}
        placement="right top"
        aria-label={openId === "draft" ? "New comment" : active ? \`Comment \${numberOf(active.id)}\` : "Comment"}
        className="w-72 p-0"
      >
        {openId === "draft" ? (
          <form
            className="flex flex-col gap-3 p-3"
            onSubmit={(e) => {
              e.preventDefault()
              post()
            }}
          >
            <div className="flex items-center gap-2">
              <Avatar name={currentUser.name} src={currentUser.src} size="xs" />
              <span className="text-sm font-medium">New comment</span>
              <span className="ml-auto text-xs tabular-nums text-muted-foreground">#{list.length + 1}</span>
            </div>
            <TextArea
              aria-label="Comment"
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  post()
                }
              }}
              placeholder="What needs attention here?"
              rows={3}
              className="min-h-20 resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              <Button size="sm" variant="ghost" onPress={closePopover}>Cancel</Button>
              <Button size="sm" type="submit" isDisabled={!text.trim()}>Post</Button>
            </div>
          </form>
        ) : active ? (
          <div className="flex flex-col">
            <div className="flex max-h-64 flex-col gap-3 overflow-y-auto p-3">
              {[{ id: active.id, author: active.author, body: active.body, createdAt: active.createdAt }, ...(active.replies ?? [])].map((c, i) => (
                <div key={c.id} className="flex gap-2.5">
                  <Avatar name={c.author.name} src={c.author.src} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline gap-2 text-sm">
                      <span className="truncate font-medium">{c.author.name}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(c.createdAt, now)}</span>
                      {i === 0 ? <span className="ml-auto shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">#{numberOf(active.id)}</span> : null}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-foreground/90">{c.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <form
              className="flex flex-col gap-2 border-t p-3"
              onSubmit={(e) => {
                e.preventDefault()
                sendReply(active.id)
              }}
            >
              {!active.resolved ? (
                <TextArea
                  aria-label="Reply"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Reply…"
                  rows={2}
                  className="min-h-14 resize-none"
                />
              ) : null}
              <div className="flex items-center gap-2">
                {active.resolved ? (
                  <Button size="sm" variant="outline" onPress={() => setResolved(active.id, false)}>
                    <RotateCcw aria-hidden />Reopen
                  </Button>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onPress={() => setResolved(active.id, true)}>
                      <Check aria-hidden />Resolve
                    </Button>
                    <Button size="sm" type="submit" className="ml-auto" isDisabled={!reply.trim()}>Reply</Button>
                  </>
                )}
              </div>
            </form>
          </div>
        ) : null}
      </Popover>
      <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
    </div>
  )
}
`;export{e as default};