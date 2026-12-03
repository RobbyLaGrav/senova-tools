var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger, Heading, Link as AriaLink } from "react-aria-components"
import { ArrowRight, CheckCheck, Gift } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Popover } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"

export type ReleaseTag = "new" | "improved" | "fixed" | "beta"

export interface Release {
  id: string
  title: string
  summary: string
  /** ISO date. */
  date: string
  version?: string
  tags?: ReleaseTag[]
  /** Icon shown on the gradient image placeholder. */
  icon?: React.ReactNode
  /** Gradient for the image placeholder (Tailwind classes using tokens). Defaults cycle through the chart colours. */
  gradient?: string
  href?: string
}

export interface ChangelogPopoverProps {
  releases: Release[]
  /** Controlled ids of releases the viewer has read. Pair with \`onReadChange\`. */
  readIds?: string[]
  defaultReadIds?: string[]
  onReadChange?: (ids: string[]) => void
  /** Link to the full changelog. */
  changelogHref?: string
  /** Button label. Default "What's new". */
  label?: string
  /** Called when a release is opened. */
  onOpenRelease?: (release: Release) => void
  /** Start open. */
  defaultOpen?: boolean
  className?: string
}

const TAG: Record<ReleaseTag, { label: string; variant: "success" | "info" | "warning" | "soft" }> = {
  new: { label: "New", variant: "success" },
  improved: { label: "Improved", variant: "info" },
  fixed: { label: "Fixed", variant: "warning" },
  beta: { label: "Beta", variant: "soft" },
}

const GRADIENTS = [
  "from-chart-1/35 via-chart-5/20 to-chart-2/30",
  "from-chart-2/35 via-chart-3/20 to-chart-4/30",
  "from-chart-3/35 via-chart-4/20 to-chart-1/25",
  "from-chart-5/35 via-chart-2/20 to-chart-3/30",
]

const fmtDate = (iso: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(\`\${iso}T12:00:00Z\`))

/**
 * A "What's new" button with an unread dot that opens a popover of recent releases: gradient image placeholders,
 * version, date, New / Improved / Fixed tags and a summary. Opening a release marks it read; "Mark all as read" clears
 * the dot. Store \`onReadChange\` per user and pass it back as \`readIds\`.
 */
export function ChangelogPopover({ releases, readIds, defaultReadIds = [], onReadChange, changelogHref, label = "What's new", onOpenRelease, defaultOpen, className }: ChangelogPopoverProps) {
  const [inner, setInner] = React.useState(defaultReadIds)
  const read = new Set(readIds ?? inner)
  const unread = releases.filter((r) => !read.has(r.id)).length
  const set = (ids: string[]) => {
    if (readIds === undefined) setInner(ids)
    onReadChange?.(ids)
  }
  const markRead = (id: string) => { if (!read.has(id)) set([...read, id]) }

  return (
    <DialogTrigger defaultOpen={defaultOpen}>
      <AriaButton
        aria-label={unread ? \`\${label}, \${unread} unread\` : label}
        className={cn(
          "relative inline-flex h-9 cursor-default items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm font-medium shadow-xs outline-none transition-[background-color,transform]",
          "data-[hovered]:bg-accent data-[pressed]:scale-[0.97] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:bg-accent",
          className,
        )}
      >
        <Gift className="size-4 text-muted-foreground" animate={unread ? "wiggle" : false} trigger="hover" />
        {label}
        {unread ? (
          <span aria-hidden className="absolute -right-1 -top-1 flex size-3">
            <span className="absolute inset-0 animate-ping-slow rounded-full bg-primary/60" />
            <span className="relative size-3 rounded-full bg-primary ring-2 ring-background" />
          </span>
        ) : null}
      </AriaButton>
      <Popover placement="bottom end" className="w-[24rem] max-w-[calc(100vw-1.5rem)] overflow-hidden p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Heading slot="title" className="text-sm font-semibold tracking-tight">{label}</Heading>
            {unread ? <Badge size="sm" variant="default">{unread} new</Badge> : null}
          </div>
          <AriaButton
            isDisabled={!unread}
            onPress={() => set(releases.map((r) => r.id))}
            className="inline-flex h-7 cursor-default items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[disabled]:opacity-40"
          >
            <CheckCheck className="size-3.5" /> Mark all as read
          </AriaButton>
        </div>
        <ul className="max-h-[26rem] divide-y overflow-y-auto">
          {releases.map((r, i) => {
            const isUnread = !read.has(r.id)
            return (
              <li key={r.id}>
                <AriaButton
                  onPress={() => { markRead(r.id); onOpenRelease?.(r) }}
                  aria-label={\`\${r.title}\${isUnread ? ", unread" : ""}\`}
                  className="group/rel flex w-full cursor-default flex-col gap-2.5 px-4 py-3.5 text-left outline-none transition-colors data-[hovered]:bg-muted/50 data-[focus-visible]:bg-muted/60 data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
                >
                  <div className={cn("relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br", r.gradient ?? GRADIENTS[i % GRADIENTS.length])}>
                    <div aria-hidden className="absolute inset-0 opacity-40 [background-image:radial-gradient(var(--color-background)_1px,transparent_1px)] [background-size:12px_12px]" />
                    <span className="relative flex size-11 items-center justify-center rounded-xl bg-background/80 text-foreground shadow-sm backdrop-blur transition-transform duration-300 ease-spring group-data-[hovered]/rel:scale-110 [&_svg]:size-5">
                      {r.icon ?? <Gift />}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {r.tags?.map((t) => <Badge key={t} size="sm" variant={TAG[t].variant}>{TAG[t].label}</Badge>)}
                    <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">{r.version ? \`\${r.version} · \` : ""}{fmtDate(r.date)}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm leading-snug", isUnread ? "font-semibold" : "font-medium text-foreground/80")}>{r.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{r.summary}</p>
                    </div>
                    {isUnread ? <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" /> : null}
                  </div>
                </AriaButton>
              </li>
            )
          })}
        </ul>
        {changelogHref ? (
          <div className="border-t px-4 py-2.5">
            <AriaLink href={changelogHref} className="group/l inline-flex items-center gap-1 text-xs font-medium text-primary outline-none data-[hovered]:underline data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              View full changelog <ArrowRight className="size-3.5 transition-transform group-data-[hovered]/l:translate-x-0.5" />
            </AriaLink>
          </div>
        ) : null}
      </Popover>
    </DialogTrigger>
  )
}
`;export{e as default};