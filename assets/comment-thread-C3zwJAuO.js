var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { CheckCircle2, CornerDownRight, Quote, RotateCcw, SendHorizontal } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea"
import { ReactionsBar, type Reaction } from "@/components/ui/reactions-bar"
import { formatRelativeTime } from "@/components/ui/relative-time"

export interface CommentAuthor {
  name: string
  src?: string
  /** Short role shown after the name, e.g. "Client" or "Ops lead". */
  role?: string
}

export interface ThreadComment {
  id: string
  author: CommentAuthor
  body: string
  /** ISO string, Date or epoch ms. */
  createdAt: string | number | Date
  reactions?: Reaction[]
  /** Replies (one level). */
  replies?: ThreadComment[]
  edited?: boolean
}

export interface CommentThreadProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  /** The top-level comments. Uncontrolled: the thread manages replies and reactions itself and reports changes. */
  defaultComments: ThreadComment[]
  /** Who is writing. New comments are attributed to them and their reactions are highlighted. */
  currentUser: CommentAuthor
  /** People offered in @mention suggestions. */
  people?: MentionPerson[]
  /** The text this thread is anchored to, shown as a quote. */
  anchor?: string
  defaultResolved?: boolean
  onResolvedChange?: (resolved: boolean, by: string) => void
  /** Called whenever comments change (new reply, reaction). */
  onCommentsChange?: (comments: ThreadComment[]) => void
  /** Fixed "now" for relative times (useful for SSR and screenshots). */
  now?: number
}

/** Render text with @Full Name mentions highlighted. Only names from \`people\` are matched. */
function RichBody({ text, names }: { text: string; names: string[] }) {
  if (!names.length) return <>{text}</>
  const esc = names.map((n) => n.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")).sort((a, b) => b.length - a.length)
  const parts = text.split(new RegExp(\`(@(?:\${esc.join("|")}))\`, "g"))
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("@") && names.includes(p.slice(1)) ? (
          <span key={i} className="rounded bg-primary/10 px-1 py-px font-medium text-primary">{p}</span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  )
}

const uid = () => Math.random().toString(36).slice(2, 10)

function CommentItem({ c, names, currentUser, now, onReactions, onReply, compact }: {
  c: ThreadComment
  names: string[]
  currentUser: string
  now?: number
  onReactions: (r: Reaction[]) => void
  onReply?: () => void
  compact?: boolean
}) {
  const date = new Date(c.createdAt)
  return (
    <article className="group/comment flex gap-3" aria-label={\`\${c.author.name}: \${c.body}\`}>
      <Avatar name={c.author.name} src={c.author.src} size={compact ? "xs" : "sm"} className={cn(compact && "mt-0.5")} />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-baseline gap-x-2 leading-tight">
          <span className="text-sm font-semibold">{c.author.name}</span>
          {c.author.role ? <span className="text-xs text-muted-foreground">{c.author.role}</span> : null}
          <time dateTime={date.toISOString()} title={date.toLocaleString()} className="text-xs text-muted-foreground/80">
            {formatRelativeTime(date, { now, style: "short" })}{c.edited ? " · edited" : ""}
          </time>
        </header>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90"><RichBody text={c.body} names={names} /></p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <ReactionsBar size="sm" quickOnly currentUser={currentUser} reactions={c.reactions ?? []} onReactionsChange={onReactions} />
          {onReply ? (
            <AriaButton
              onPress={onReply}
              className="inline-flex h-6 cursor-default items-center gap-1 rounded-md px-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
            >
              <CornerDownRight className="size-3.5" /> Reply
            </AriaButton>
          ) : null}
        </div>
      </div>
    </article>
  )
}

/**
 * A threaded comment conversation anchored to a quote: avatars, relative timestamps, emoji reactions,
 * one level of replies, resolve / reopen, and a reply composer with @mentions (⌘/Ctrl+Enter sends).
 * Resolved threads collapse to a one-line summary that can be reopened.
 */
export function CommentThread({
  defaultComments,
  currentUser,
  people = [],
  anchor,
  defaultResolved = false,
  onResolvedChange,
  onCommentsChange,
  now,
  className,
  ...props
}: CommentThreadProps) {
  const [comments, setComments] = React.useState(defaultComments)
  const [resolved, setResolved] = React.useState<{ by: string } | null>(defaultResolved ? { by: currentUser.name } : null)
  const [draft, setDraft] = React.useState("")
  const [replyTo, setReplyTo] = React.useState<string>(defaultComments[0]?.id ?? "")
  const composerRef = React.useRef<HTMLDivElement>(null)
  const names = React.useMemo(() => [...new Set([...people.map((p) => p.name), currentUser.name])], [people, currentUser.name])
  const total = comments.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0)

  const commit = (next: ThreadComment[]) => {
    setComments(next)
    onCommentsChange?.(next)
  }
  const setReactions = (id: string, r: Reaction[]) =>
    commit(comments.map((c) => (c.id === id ? { ...c, reactions: r } : { ...c, replies: c.replies?.map((x) => (x.id === id ? { ...x, reactions: r } : x)) })))
  const send = () => {
    const body = draft.trim()
    if (!body) return
    const reply: ThreadComment = { id: uid(), author: currentUser, body, createdAt: Date.now(), reactions: [] }
    const target = comments.some((c) => c.id === replyTo) ? replyTo : comments[comments.length - 1]?.id
    commit(target ? comments.map((c) => (c.id === target ? { ...c, replies: [...(c.replies ?? []), reply] } : c)) : [reply])
    setDraft("")
  }
  const toggleResolved = () => {
    const next = resolved ? null : { by: currentUser.name }
    setResolved(next)
    onResolvedChange?.(!!next, currentUser.name)
  }
  const focusComposer = (id: string) => {
    setReplyTo(id)
    requestAnimationFrame(() => composerRef.current?.querySelector("textarea")?.focus())
  }
  const replyingToName = comments.find((c) => c.id === replyTo)?.author.name

  return (
    <section aria-label="Comment thread" className={cn("flex w-full flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)} {...props}>
      <header className={cn("flex items-start gap-3 px-4 py-3", !resolved && "border-b")}>
        {anchor ? (
          <blockquote className="flex min-w-0 flex-1 gap-2 text-sm">
            <Quote className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            <span className={cn("line-clamp-2 border-b-2 border-warning/50 bg-warning/10 px-0.5 text-foreground/80", resolved && "border-transparent bg-transparent text-muted-foreground line-through decoration-muted-foreground/40")}>{anchor}</span>
          </blockquote>
        ) : <p className="flex-1 text-sm font-semibold">{total} {total === 1 ? "comment" : "comments"}</p>}
        <Button
          size="xs"
          variant={resolved ? "outline" : "ghost"}
          onPress={toggleResolved}
          className={cn(!resolved && "text-success data-[hovered]:bg-success/10 data-[hovered]:text-success")}
        >
          {resolved ? <><RotateCcw /> Reopen</> : <><CheckCircle2 /> Resolve</>}
        </Button>
      </header>

      {resolved ? (
        <div className="flex items-center gap-3 border-t bg-muted/40 px-4 py-2.5 animate-fade-in" role="status">
          <span className="flex size-6 items-center justify-center rounded-full bg-success/15 text-success"><CheckCircle2 className="size-3.5" /></span>
          <p className="flex-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Resolved by {resolved.by === currentUser.name ? "you" : resolved.by}</span> · {total} {total === 1 ? "comment" : "comments"} hidden
          </p>
          <div className="flex -space-x-1.5">
            {[...new Set(comments.flatMap((c) => [c.author.name, ...(c.replies ?? []).map((r) => r.author.name)]))].slice(0, 4).map((n) => (
              <Avatar key={n} name={n} size="xs" className="rounded-full ring-2 ring-muted" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="flex max-h-[26rem] flex-col gap-5 overflow-y-auto px-4 py-4">
            {comments.map((c) => (
              <div key={c.id} className="flex flex-col gap-4">
                <CommentItem c={c} names={names} currentUser={currentUser.name} now={now} onReactions={(r) => setReactions(c.id, r)} onReply={() => focusComposer(c.id)} />
                {c.replies?.length ? (
                  <div className="ml-4 flex flex-col gap-4 border-l-2 border-border pl-5">
                    {c.replies.map((r) => (
                      <CommentItem key={r.id} c={r} compact names={names} currentUser={currentUser.name} now={now} onReactions={(x) => setReactions(r.id, x)} />
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div
            ref={composerRef}
            className="flex gap-3 border-t bg-muted/30 px-4 py-3"
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } }}
          >
            <Avatar name={currentUser.name} src={currentUser.src} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <MentionTextarea
                people={people}
                aria-label={replyingToName ? \`Reply to \${replyingToName}\` : "Write a comment"}
                placeholder={replyingToName ? \`Reply to \${replyingToName.split(" ")[0]}… use @ to mention\` : "Add a comment… use @ to mention"}
                rows={2}
                value={draft}
                onChange={(t) => setDraft(t)}
                className="[&_textarea]:min-h-16 [&_textarea]:bg-background"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">
                  {comments.length > 1 && replyingToName ? <>Replying to <span className="font-medium text-foreground/80">{replyingToName}</span> · </> : null}
                  <kbd className="font-sans">⌘</kbd>+<kbd className="font-sans">Enter</kbd> to send
                </span>
                <Button size="sm" onPress={send} isDisabled={!draft.trim()}>
                  <SendHorizontal /> Reply
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
`;export{e as default};