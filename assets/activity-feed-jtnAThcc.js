var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"

/** One feed entry. */
export interface Activity {
  id: string
  actor: { name: string; src?: string }
  /** Verb phrase after the actor's name, e.g. <>moved <b>Northwind</b> to Won</>. */
  action: React.ReactNode
  timestamp: Date | string | number
  /** "comment" renders \`comment\` in a bubble under the line. */
  type?: "event" | "comment"
  comment?: React.ReactNode
  /** Small icon badge on the avatar (event type). */
  icon?: React.ReactNode
  /** Extra content: attachments, a diff of fields, buttons. */
  children?: React.ReactNode
}

export interface ActivityFeedProps extends Omit<React.ComponentProps<"div">, "children"> {
  items: Activity[]
  /** Group under "Today", "Yesterday", dates. Default true. */
  groupByDay?: boolean
  /** Reference time for "2h ago". Defaults to the current time on the client. */
  now?: Date
  locale?: string
}

const toDate = (t: Activity["timestamp"]) => (t instanceof Date ? t : new Date(t))
const dayKey = (d: Date) => \`\${d.getFullYear()}-\${d.getMonth()}-\${d.getDate()}\`

/** Relative "time ago" text, e.g. "5m ago", "3h ago", "Mon". Exported for other feeds. */
export function timeAgo(date: Date, now: Date, locale = "en") {
  const s = Math.round((now.getTime() - date.getTime()) / 1000)
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "narrow" })
  if (s < 45) return "just now"
  if (s < 3600) return rtf.format(-Math.round(s / 60), "minute")
  if (s < 86400) return rtf.format(-Math.round(s / 3600), "hour")
  if (s < 86400 * 7) return rtf.format(-Math.round(s / 86400), "day")
  return date.toLocaleDateString(locale, { month: "short", day: "numeric" })
}

function dayLabel(d: Date, now: Date, locale: string) {
  const diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400000)
  if (diff === 0) return "Today"
  if (diff === 1) return "Yesterday"
  return d.toLocaleDateString(locale, { weekday: "long", month: "short", day: "numeric" })
}

/**
 * Activity stream: avatar + "Maya moved Deal X to Won" + time ago, grouped by day, with comment bubbles.
 * Pass \`items\` newest first. Timestamps render after mount to stay hydration-safe.
 */
export function ActivityFeed({ items, groupByDay = true, now: nowProp, locale = "en", className, ...props }: ActivityFeedProps) {
  const [clientNow, setClientNow] = React.useState<Date | null>(null)
  React.useEffect(() => {
    setClientNow(new Date())
    const t = window.setInterval(() => setClientNow(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])
  const now = nowProp ?? clientNow

  const groups = React.useMemo(() => {
    const out: { key: string; date: Date; items: Activity[] }[] = []
    for (const it of items) {
      const d = toDate(it.timestamp)
      const key = groupByDay ? dayKey(d) : "all"
      const last = out[out.length - 1]
      if (last && last.key === key) last.items.push(it)
      else out.push({ key, date: d, items: [it] })
    }
    return out
  }, [items, groupByDay])

  return (
    <div data-slot="activity-feed" className={cn("flex flex-col gap-6", className)} {...props}>
      {groups.map((g) => (
        <section key={g.key} aria-label={groupByDay && now ? dayLabel(g.date, now, locale) : undefined}>
          {groupByDay ? (
            <h4 className="mb-3 flex items-center gap-3 text-xs font-medium text-muted-foreground">
              {now ? dayLabel(g.date, now, locale) : g.date.toLocaleDateString(locale, { month: "short", day: "numeric" })}
              <span className="h-px flex-1 bg-border" />
            </h4>
          ) : null}
          <ul className="flex flex-col">
            {g.items.map((it) => {
              const d = toDate(it.timestamp)
              return (
                <li key={it.id} className="group/af relative flex gap-3 pb-5 last:pb-0">
                  <span aria-hidden className="absolute left-4 top-[42px] bottom-0.5 w-px bg-border group-last/af:hidden" />
                  <div className="relative shrink-0">
                    <Avatar name={it.actor.name} src={it.actor.src} size="sm" />
                    {it.icon ? (
                      <span className="absolute -bottom-1 -right-1 flex size-[18px] items-center justify-center rounded-full border bg-card text-muted-foreground ring-2 ring-background [&_svg]:size-2.5">
                        {it.icon}
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 pt-1.5">
                    <p className="text-sm leading-5 text-muted-foreground [&_b]:font-medium [&_b]:text-foreground [&_strong]:font-medium [&_strong]:text-foreground">
                      <span className="font-medium text-foreground">{it.actor.name}</span> {it.type === "comment" && !it.action ? "commented" : it.action}
                      <span aria-hidden className="mx-1.5">·</span>
                      <time dateTime={d.toISOString()} title={d.toLocaleString(locale)} className="whitespace-nowrap text-xs">
                        {now ? timeAgo(d, now, locale) : d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}
                      </time>
                    </p>
                    {it.type === "comment" && it.comment ? (
                      <div className="mt-2 rounded-xl rounded-tl-sm border bg-muted/40 px-3.5 py-2.5 text-sm leading-relaxed text-foreground">{it.comment}</div>
                    ) : null}
                    {it.children ? <div className="mt-2">{it.children}</div> : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
`;export{e as default};