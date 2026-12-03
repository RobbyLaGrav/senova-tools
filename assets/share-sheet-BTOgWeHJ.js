var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Bookmark, ChevronLeft, ExternalLink, FolderDown, Leaf, Link, Mail, MessageCircle, Printer, Share, Star } from "@/components/ui/icons"
import { ShareSheet, type ShareTarget } from "@/components/ui/share-sheet"
import { Avatar } from "@/components/ui/avatar"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Share Sheet",
  description: "A share sheet that slides up from the bottom with a link preview, searchable people, destinations and actions; Copy link really copies with feedback, and picking someone confirms “Sent to …” and closes. Draggable, Esc to close, arrow keys along each row.",
  category: "Mobile",
  tags: ["mobile", "share", "share sheet", "send", "copy link", "contacts", "people", "bottom sheet", "phone", "social"],
  agent: "Use when a phone UI shares a link, file or record. Props: \`item\` ({ title, url, subtitle?, thumbnail? }), \`people\` ({ id, name, detail?, src?, badge? }), \`destinations\` ({ id, label, icon, tone?, kind: 'send' | 'copy' }; a 'copy' destination copies item.url), \`actions\` ({ id, label, icon, onAction, isSelected?, closes? }), \`onShare(target)\` for sends, \`onCopy\`, \`isOpen\`/\`onOpenChange\` and \`contained\` (stay inside a DeviceFrame). It is built on BottomSheet. For desktop sharing with permissions use ShareDialog; for a plain list of choices use ActionSheet.",
} satisfies Meta

const ARTICLE = {
  title: "How to keep a 100-year-old house warm without wrecking it",
  url: "https://fieldnote.co/homes/old-house-warm",
}

const PEOPLE = [
  { id: "maya", name: "Maya Chen", detail: "Messages", badge: <MessageCircle /> },
  { id: "jordan", name: "Jordan Price", detail: "Mail" },
  { id: "priya", name: "Priya Nair", detail: "Messages", badge: <MessageCircle /> },
  { id: "sam", name: "Sam Okafor", detail: "Messages", badge: <MessageCircle /> },
  { id: "lena", name: "Lena Fischer", detail: "Mail" },
  { id: "theo", name: "Theo Martin", detail: "Messages", badge: <MessageCircle /> },
  { id: "club", name: "Renovation Club", detail: "Group, 6 people", badge: <MessageCircle /> },
]

const DESTINATIONS = [
  { id: "messages", label: "Messages", icon: <MessageCircle />, tone: "success" as const },
  { id: "mail", label: "Mail", icon: <Mail />, tone: "info" as const },
  { id: "copy", label: "Copy link", icon: <Link />, kind: "copy" as const },
  { id: "files", label: "Save to files", icon: <FolderDown />, tone: "warning" as const },
]

export default function Example() {
  const [open, setOpen] = React.useState(false)
  const [fav, setFav] = React.useState(false)
  const [pill, setPill] = React.useState<{ text: string; key: number } | null>(null)
  const [log, setLog] = React.useState<{ text: string; key: number }[]>([])

  React.useEffect(() => {
    if (!pill) return
    const t = setTimeout(() => setPill(null), 2400)
    return () => clearTimeout(t)
  }, [pill])

  const record = (text: string, show = true) => {
    const key = Date.now() + Math.random()
    setLog((l) => [{ text, key }, ...l].slice(0, 4))
    if (show) setPill({ text, key })
  }

  const onShare = (t: ShareTarget) => {
    // The sheet shows "Sent to …" itself; the screen confirms again once it closes.
    setTimeout(() => record(t.kind === "person" ? \`Sent to \${t.label}\` : t.id === "files" ? "Saved to Files › Reading" : \`Shared with \${t.label}\`), 1150)
  }

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit items-center gap-10">
        <DeviceFrame width={300}>
          <div className="relative size-full">
            <div className="flex size-full flex-col">
              {/* App bar */}
              <header className="flex shrink-0 items-center gap-1 border-b bg-background/95 px-2 pb-2 pt-10 backdrop-blur">
                <AriaButton
                  aria-label="Back to Homes"
                  onPress={() => record("Back to Homes")}
                  className="flex size-9 cursor-default items-center justify-center rounded-full text-primary outline-none data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                >
                  <ChevronLeft aria-hidden className="size-5" />
                </AriaButton>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">Homes</span>
                <AriaButton
                  aria-label={fav ? "Remove from favourites" : "Add to favourites"}
                  aria-pressed={fav}
                  onPress={() => {
                    setFav((f) => !f)
                    record(fav ? "Removed from favourites" : "Added to favourites")
                  }}
                  className="flex size-9 cursor-default items-center justify-center rounded-full outline-none data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                >
                  <Star aria-hidden className={cn("size-[18px] transition-colors", fav ? "fill-warning text-warning" : "text-foreground")} />
                </AriaButton>
                <AriaButton
                  aria-label="Share article"
                  onPress={() => setOpen(true)}
                  className="flex size-9 cursor-default items-center justify-center rounded-full text-primary outline-none data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                >
                  <Share aria-hidden className="size-[18px]" />
                </AriaButton>
              </header>

              {/* Article */}
              <article className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div aria-hidden className="relative h-36 overflow-hidden bg-gradient-to-br from-warning/30 via-primary/15 to-info/25">
                  <div className="absolute -bottom-8 -left-6 size-32 rounded-full bg-warning/30 blur-2xl" />
                  <div className="absolute bottom-0 left-1/2 h-20 w-28 -translate-x-1/2 rounded-t-md bg-background/70 shadow-lg">
                    <div className="absolute -top-9 left-1/2 size-0 -translate-x-1/2 border-x-[62px] border-b-[38px] border-x-transparent border-b-background/70" />
                    <div className="absolute bottom-0 left-1/2 h-9 w-6 -translate-x-1/2 rounded-t-sm bg-primary/40" />
                    <div className="absolute left-3 top-4 size-5 rounded-sm bg-warning/60" />
                    <div className="absolute right-3 top-4 size-5 rounded-sm bg-warning/60" />
                  </div>
                </div>
                <div className="flex flex-col gap-3 px-4 py-4">
                  <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-success"><Leaf aria-hidden className="size-3" /> Old homes</span>
                  <h3 className="text-balance text-[21px] font-semibold leading-tight tracking-tight">{ARTICLE.title}</h3>
                  <div className="flex items-center gap-2">
                    <Avatar name="Rosa Alvarez" size="sm" />
                    <div className="text-[12px] leading-tight">
                      <p className="font-medium">Rosa Alvarez</p>
                      <p className="text-muted-foreground">Nov 28 · 7 min read</p>
                    </div>
                  </div>
                  <p className="text-[14px] leading-relaxed text-foreground/90">
                    Old houses were built to breathe. Seal them like a new build and you trade drafts for damp. The trick is to slow the heat down, not to lock the air in.
                  </p>
                  <p className="text-[14px] leading-relaxed text-foreground/90">
                    Start with the cheap wins: heavy curtains on a track that overlaps the frame, brush strips under doors, and a chimney balloon in fireplaces you don't use.
                  </p>
                  <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><Bookmark aria-hidden className="size-3.5" /> Saved by 1,204 readers</p>
                </div>
              </article>
            </div>

            {pill ? (
              <div key={pill.key} role="status" className="absolute inset-x-0 bottom-6 z-30 flex justify-center px-6">
                <span className="animate-slide-in-bottom truncate rounded-full bg-foreground px-4 py-2 text-[12px] font-medium text-background shadow-lg">{pill.text}</span>
              </div>
            ) : null}

            <ShareSheet
              contained
              isOpen={open}
              onOpenChange={setOpen}
              item={{
                ...ARTICLE,
                subtitle: "fieldnote.co · Homes",
                thumbnail: <span className="flex size-full items-center justify-center bg-gradient-to-br from-warning/40 to-info/30"><Leaf className="size-5 text-success" /></span>,
              }}
              people={PEOPLE}
              destinations={DESTINATIONS}
              onShare={onShare}
              onCopy={() => record("Link copied", false)}
              actions={[
                { id: "fav", label: fav ? "Remove from favourites" : "Add to favourites", icon: <Star />, isSelected: fav, onAction: () => { setFav((f) => !f); record(fav ? "Removed from favourites" : "Added to favourites") } },
                { id: "print", label: "Print", icon: <Printer />, onAction: () => record("Printing on Hallway printer, 3 pages") },
                { id: "open", label: "Open in browser", icon: <ExternalLink />, onAction: () => record("Opening fieldnote.co in your browser") },
              ]}
            />
          </div>
        </DeviceFrame>

        <aside aria-label="About the share sheet" className="hidden w-64 flex-col gap-5 @[720px]:flex">
          <div>
            <h4 className="text-sm font-semibold tracking-tight">Share without hunting</h4>
            <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-muted-foreground">
              <li>Press <span className="font-medium text-foreground">Share</span> in the top bar. The sheet slides up inside the phone.</li>
              <li><span className="font-medium text-foreground">Search</span> filters people; tap one to send. You see “Sent to …” before it closes.</li>
              <li><span className="font-medium text-foreground">Copy link</span> copies the real URL and turns into a check.</li>
              <li><Kbd size="sm">←</Kbd> <Kbd size="sm">→</Kbd> move along a row, <Kbd size="sm">Tab</Kbd> jumps rows, <Kbd size="sm">Esc</Kbd> closes.</li>
            </ul>
          </div>
          <div className="rounded-xl border bg-card p-3">
            <p className="text-xs font-medium text-muted-foreground">Activity</p>
            {log.length ? (
              <ul className="mt-2 flex flex-col gap-1.5 text-[13px]">
                {log.map((e) => <li key={e.key} className="animate-fade-in">{e.text}</li>)}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-muted-foreground">Nothing shared yet.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};