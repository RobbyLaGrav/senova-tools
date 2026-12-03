var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Toolbar as AriaToolbar } from "react-aria-components"
import { useId } from "react-aria"
import { Check, CircleCheck, Link as LinkIcon, X } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { BottomSheet } from "@/components/ui/bottom-sheet"
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/ui/search-field"
import { cn } from "@/lib/utils"

export interface ShareItem {
  title: string
  url: string
  /** Line under the title; defaults to the URL's host. */
  subtitle?: string
  /** A small picture for the preview card (an icon tile, a gradient, an image). */
  thumbnail?: React.ReactNode
}

export interface SharePerson {
  id: string
  name: string
  /** Second line in search results and the accessible name, e.g. "Messages" or "Design team". */
  detail?: string
  src?: string
  /** A small badge on the avatar (a channel icon). */
  badge?: React.ReactNode
}

export interface ShareDestination {
  id: string
  label: string
  icon: React.ReactNode
  /** Background of the icon tile. Default "neutral". */
  tone?: "primary" | "info" | "success" | "warning" | "neutral"
  /** "copy" copies the item's URL and keeps the sheet open; "send" (default) confirms "Sent to …" and closes. */
  kind?: "send" | "copy"
}

export interface ShareAction {
  id: string
  label: string
  icon?: React.ReactNode
  onAction: () => void
  /** Shows a check and announces the state (for toggles like Add to favourites). */
  isSelected?: boolean
  /** Close the sheet after the action. Default true. */
  closes?: boolean
}

export interface ShareTarget {
  kind: "person" | "destination"
  id: string
  label: string
}

export interface ShareSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  item: ShareItem
  people?: SharePerson[]
  destinations?: ShareDestination[]
  actions?: ShareAction[]
  /** Called when a person or a "send" destination is picked, before the sheet confirms and closes. */
  onShare?: (target: ShareTarget) => void
  /** Called after the link was copied. */
  onCopy?: (url: string) => void
  /** Keep the sheet inside the nearest positioned parent (a phone frame) instead of the viewport. */
  contained?: boolean
  title?: string
  /** How long "Sent to …" shows before the sheet closes, in ms. Default 1100. */
  confirmDuration?: number
  className?: string
}

const TONES: Record<NonNullable<ShareDestination["tone"]>, string> = {
  primary: "bg-primary text-primary-foreground",
  info: "bg-info text-info-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  neutral: "bg-muted text-foreground",
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers and some iframes: fall back to a hidden textarea.
    try {
      const ta = document.createElement("textarea")
      ta.value = text
      ta.setAttribute("readonly", "")
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand("copy")
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

const hostOf = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\\./, "")
  } catch {
    return url
  }
}

const tileButton =
  "group/tile flex shrink-0 cursor-default flex-col items-center gap-1.5 rounded-2xl py-1.5 text-center outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"

/**
 * A share sheet that slides up from the bottom (a BottomSheet): a preview of what's shared, people to send to (with
 * search), destinations, and a list of actions. Copy link really copies and says so; picking a person or destination
 * confirms "Sent to …" and closes. Rows move with arrow keys, Esc closes, and \`contained\` keeps it inside a phone frame.
 */
export function ShareSheet({
  isOpen,
  onOpenChange,
  item,
  people = [],
  destinations = [],
  actions = [],
  onShare,
  onCopy,
  contained,
  title = "Share",
  confirmDuration = 1100,
  className,
}: ShareSheetProps) {
  const [query, setQuery] = React.useState("")
  const [copied, setCopied] = React.useState<null | "ok" | "failed">(null)
  const [sent, setSent] = React.useState<ShareTarget | null>(null)
  const [announce, setAnnounce] = React.useState("")
  const peopleLabel = useId()
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])

  // Fresh state every time it opens.
  React.useEffect(() => {
    if (!isOpen) return
    setQuery("")
    setCopied(null)
    setSent(null)
    setAnnounce("")
  }, [isOpen])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const q = query.trim().toLowerCase()
  const shown = q ? people.filter((p) => \`\${p.name} \${p.detail ?? ""}\`.toLowerCase().includes(q)) : people

  const send = (target: ShareTarget) => {
    if (sent) return
    onShare?.(target)
    setSent(target)
    setAnnounce(\`Sent to \${target.label}\`)
    timers.current.push(setTimeout(() => onOpenChange(false), confirmDuration))
  }

  const copy = async () => {
    const ok = await copyText(item.url)
    setCopied(ok ? "ok" : "failed")
    setAnnounce(ok ? "Link copied" : "Couldn't copy. Select the link and copy it instead.")
    if (ok) onCopy?.(item.url)
    timers.current.push(setTimeout(() => setCopied(null), 2200))
  }

  return (
    <BottomSheet
      contained={contained}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      detents={{ full: 0.9 }}
      aria-label={title}
      title={title}
      actions={
        <AriaButton
          onPress={() => onOpenChange(false)}
          aria-label="Close"
          className="flex size-7 cursor-default items-center justify-center rounded-full bg-muted text-muted-foreground outline-none data-[hovered]:text-foreground data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
        >
          <X aria-hidden className="size-4" />
        </AriaButton>
      }
      className={className}
      bodyClassName="px-0"
    >
      <p aria-live="polite" className="sr-only">{announce}</p>

      {sent ? (
        <div role="status" className="flex h-full min-h-56 animate-fade-in flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="flex size-14 animate-zoom-in items-center justify-center rounded-full bg-success/15 text-success">
            <CircleCheck aria-hidden className="size-7" />
          </span>
          <p className="text-[17px] font-semibold tracking-tight">Sent to {sent.label}</p>
          <p className="max-w-[24ch] truncate text-[13px] text-muted-foreground">{item.title}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* What's being shared */}
          <div className="mx-4 flex items-center gap-3 rounded-2xl border bg-card p-2.5">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
              {item.thumbnail ?? <LinkIcon className="size-5 text-muted-foreground" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-[14px] font-semibold leading-snug">{item.title}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{item.subtitle ?? hostOf(item.url)}</span>
            </span>
          </div>

          {people.length ? (
            <div className="flex flex-col gap-2">
              <div className="px-4">
                <SearchField aria-label="Search people" placeholder="Search people" size="sm" pill value={query} onChange={setQuery} />
              </div>
              <span id={peopleLabel} className="sr-only">People</span>
              {shown.length ? (
                <AriaToolbar
                  aria-labelledby={peopleLabel}
                  data-no-drag=""
                  className="flex gap-1 overflow-x-auto overscroll-x-contain px-3 [scrollbar-width:none] [touch-action:pan-x] [&::-webkit-scrollbar]:hidden"
                >
                  {shown.map((p) => (
                    <AriaButton
                      key={p.id}
                      onPress={() => send({ kind: "person", id: p.id, label: p.name })}
                      aria-label={\`Send to \${p.name}\${p.detail ? \`, \${p.detail}\` : ""}\`}
                      className={cn(tileButton, "w-[64px] animate-fade-in data-[hovered]:bg-muted/70")}
                    >
                      <span className="relative transition-transform duration-150 group-data-[pressed]/tile:scale-90">
                        <Avatar name={p.name} src={p.src} size="lg" />
                        {p.badge ? (
                          <span aria-hidden className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-info text-info-foreground ring-2 ring-popover [&_svg]:size-2.5">
                            {p.badge}
                          </span>
                        ) : null}
                      </span>
                      <span aria-hidden className="w-full truncate text-[11px] leading-tight">{p.name.split(" ")[0]}</span>
                    </AriaButton>
                  ))}
                </AriaToolbar>
              ) : (
                <p className="px-4 py-3 text-center text-[13px] text-muted-foreground">
                  No one matches “{query.trim()}”.{" "}
                  <Button variant="link" size="sm" className="text-[13px]" onPress={() => setQuery("")}>Clear search</Button>
                </p>
              )}
            </div>
          ) : null}

          {destinations.length ? (
            <AriaToolbar
              aria-label="Share to"
              data-no-drag=""
              className="flex gap-1 overflow-x-auto overscroll-x-contain border-t px-3 pt-3 [scrollbar-width:none] [touch-action:pan-x] [&::-webkit-scrollbar]:hidden"
            >
              {destinations.map((d) => {
                const isCopy = d.kind === "copy"
                const done = isCopy && copied === "ok"
                return (
                  <AriaButton
                    key={d.id}
                    onPress={() => (isCopy ? copy() : send({ kind: "destination", id: d.id, label: d.label }))}
                    aria-label={isCopy ? (done ? "Link copied" : d.label) : \`Share with \${d.label}\`}
                    className={cn(tileButton, "min-w-[60px] flex-1 data-[hovered]:bg-muted/70")}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-12 items-center justify-center rounded-2xl transition-[transform,background-color,color] duration-200 group-data-[pressed]/tile:scale-90 [&_svg]:size-5",
                        done ? "bg-success text-success-foreground" : TONES[d.tone ?? "neutral"],
                      )}
                    >
                      {done ? <Check key="ok" className="animate-zoom-in" /> : d.icon}
                    </span>
                    <span aria-hidden className={cn("line-clamp-2 w-full text-[11px] leading-tight", done && "font-medium text-success", isCopy && copied === "failed" && "text-destructive")}>
                      {done ? "Copied" : isCopy && copied === "failed" ? "Try again" : d.label}
                    </span>
                  </AriaButton>
                )
              })}
            </AriaToolbar>
          ) : null}

          {actions.length ? (
            <ul aria-label="More actions" className="mx-4 overflow-hidden rounded-2xl border bg-card">
              {actions.map((a, i) => (
                <li key={a.id} className={cn(i > 0 && "border-t")}>
                  <AriaButton
                    onPress={() => {
                      a.onAction()
                      if (a.closes ?? true) onOpenChange(false)
                    }}
                    aria-pressed={a.isSelected}
                    className="flex h-11 w-full cursor-default items-center gap-3 px-3.5 text-left text-[14px] outline-none data-[hovered]:bg-muted/60 data-[pressed]:bg-muted data-[focus-visible]:bg-muted data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
                  >
                    {a.icon ? <span aria-hidden className={cn("text-muted-foreground [&_svg]:size-[18px]", a.isSelected && "text-primary")}>{a.icon}</span> : null}
                    <span className="min-w-0 flex-1 truncate">{a.label}</span>
                    {a.isSelected ? <Check aria-hidden className="size-4 text-primary" /> : null}
                  </AriaButton>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </BottomSheet>
  )
}
`;export{e as default};