var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import type { Key } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "@/components/ui/icons"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

export interface RecordHeaderFact {
  label: string
  value: React.ReactNode
  /** Hide this fact below the \`sm\` breakpoint to keep phones tidy. */
  hideOnMobile?: boolean
}

export interface RecordHeaderMoreItem {
  id: string
  label: string
  icon?: React.ReactNode
  variant?: "default" | "destructive"
}

export const recordHeaderVariants = cva("relative isolate", {
  variants: {
    variant: {
      photo: "overflow-hidden rounded-[18px] bg-muted text-white",
      plain: "text-foreground",
      compact: "flex h-14 items-center gap-3 border-b bg-background/85 px-4 text-foreground backdrop-blur-md",
    },
  },
  defaultVariants: { variant: "plain" },
})

/** Button styles for actions placed over the photo cover (works in light and dark mode, the photo is always dark at the bottom). */
export const onPhotoButton = {
  primary: "bg-white text-black shadow-sm data-[hovered]:bg-white/90",
  secondary: "border border-white/30 bg-white/12 text-white backdrop-blur-md data-[hovered]:bg-white/22 data-[selected]:bg-white data-[selected]:text-black",
}

export interface RecordHeaderProps extends Omit<React.ComponentProps<"header">, "title">, VariantProps<typeof recordHeaderVariants> {
  /** The record's name, set in the display face. */
  title: React.ReactNode
  /** Short line above the title, e.g. "Apartments · 220 units". */
  kicker?: React.ReactNode
  /** Label/value facts in a wrapping row. */
  facts?: RecordHeaderFact[]
  /** Photo variant: cover image URL, alt text and object-position. */
  photo?: { src: string; alt?: string; position?: string }
  /** Leading media for the plain variant (usually an Avatar or logo). */
  media?: React.ReactNode
  /** Breadcrumbs (or a back link) rendered above the header. */
  breadcrumb?: React.ReactNode
  /** Primary and secondary action buttons. */
  actions?: React.ReactNode
  /** Items for the "More" menu. The menu is hidden when empty. */
  moreItems?: RecordHeaderMoreItem[]
  /** Called with the id of the chosen "More" item. */
  onMoreAction?: (id: string) => void
  /** Compact variant: show it only once this element (usually the full header) scrolls out of view. */
  revealAfter?: React.RefObject<HTMLElement | null>
}

function MoreMenu({ items, onAction, onPhoto }: { items: RecordHeaderMoreItem[]; onAction?: (id: string) => void; onPhoto?: boolean }) {
  return (
    <MenuTrigger>
      <Button variant={onPhoto ? "ghost" : "outline"} size="icon" aria-label="More actions" className={onPhoto ? onPhotoButton.secondary : undefined}>
        <MoreHorizontal />
      </Button>
      <MenuPopover placement="bottom end">
        <Menu onAction={(k: Key) => onAction?.(String(k))}>
          {items.map((it) => (
            <MenuItem key={it.id} id={it.id} icon={it.icon} variant={it.variant}>{it.label}</MenuItem>
          ))}
        </Menu>
      </MenuPopover>
    </MenuTrigger>
  )
}

function Facts({ facts, className }: { facts: RecordHeaderFact[]; className?: string }) {
  return (
    <dl className={cn("flex flex-wrap gap-x-6 gap-y-1.5 text-[13px]", className)}>
      {facts.map((f) => (
        <div key={f.label} className={cn("flex min-w-0 gap-1.5", f.hideOnMobile && "hidden sm:flex")}>
          <dt className="shrink-0 opacity-70">{f.label}</dt>
          <dd className="min-w-0 truncate font-medium tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function useHidden(target?: React.RefObject<HTMLElement | null>) {
  const [hidden, setHidden] = React.useState(false)
  React.useEffect(() => {
    const el = target?.current
    if (!el || typeof IntersectionObserver === "undefined") return
    // Observe against the nearest scrolling box, so it works inside a panel as well as on the page.
    let root: HTMLElement | null = el.parentElement
    while (root && root !== document.body) {
      const o = getComputedStyle(root).overflowY
      if (o === "auto" || o === "scroll") break
      root = root.parentElement
    }
    if (root === document.body) root = null
    const io = new IntersectionObserver(
      ([e]) => setHidden(!e!.isIntersecting && e!.boundingClientRect.top < (e!.rootBounds?.top ?? 0) + 1),
      { root, threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [target])
  return hidden
}

/**
 * The top of a record page (a property, company or person): kicker, display-face title, a wrapping row of facts,
 * actions with a "More" menu, and a breadcrumb slot. \`photo\` puts it on a cover photo with a scrim; \`compact\` is a
 * slim sticky bar, and with \`revealAfter\` it appears only once the full header scrolls away.
 */
export function RecordHeader({ variant = "plain", title, kicker, facts, photo, media, breadcrumb, actions, moreItems, onMoreAction, revealAfter, className, ...props }: RecordHeaderProps) {
  const hidden = useHidden(variant === "compact" ? revealAfter : undefined)
  const more = moreItems?.length ? <MoreMenu items={moreItems} onAction={onMoreAction} onPhoto={variant === "photo"} /> : null

  if (variant === "compact") {
    const shown = !revealAfter || hidden
    return (
      <div data-slot="record-header-compact" className={cn("sticky top-0 z-20", revealAfter && "h-0")}>
        <header
          aria-hidden={!shown || undefined}
          inert={!shown || undefined}
          className={cn(
            recordHeaderVariants({ variant }),
            revealAfter && "absolute inset-x-0 top-0 transition-[transform,opacity] duration-300 ease-out-expo",
            revealAfter && !shown && "pointer-events-none -translate-y-2 opacity-0",
            className,
          )}
          {...props}
        >
          {media ? <span className="flex shrink-0 [&_[data-slot=avatar]]:scale-90">{media}</span> : null}
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[17px] leading-tight tracking-tight">{title}</p>
            {kicker ? <p className="truncate text-xs text-muted-foreground">{kicker}</p> : null}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {actions}
            {more}
          </div>
        </header>
      </div>
    )
  }

  if (variant === "photo") {
    return (
      <div data-slot="record-header" className="@container flex flex-col gap-3">
        {breadcrumb}
        <header className={cn(recordHeaderVariants({ variant }), "min-h-[280px] sm:min-h-[320px]", className)} {...props}>
          {photo ? (
            <img src={photo.src} alt={photo.alt ?? ""} draggable={false} className="absolute inset-0 -z-10 size-full object-cover" style={{ objectPosition: photo.position }} />
          ) : null}
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/50 to-black/5" />
          <div className="flex min-h-[inherit] flex-col justify-end gap-4 p-4 @lg:p-7 @2xl:flex-row @2xl:items-end @2xl:justify-between @2xl:gap-6">
            <div className="min-w-0">
              {kicker ? <p className="text-[13px] opacity-90">{kicker}</p> : null}
              <h1 className="mt-1 font-display text-[32px] leading-[1.05] tracking-tight sm:text-[44px]">{title}</h1>
              {facts?.length ? <Facts facts={facts} className="mt-3" /> : null}
            </div>
            {actions || more ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}{more}</div> : null}
          </div>
        </header>
      </div>
    )
  }

  const grid = media ? "grid-cols-[auto_minmax(0,1fr)] @2xl:grid-cols-[auto_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)] @2xl:grid-cols-[minmax(0,1fr)_auto]"
  return (
    <div data-slot="record-header" className="@container flex flex-col gap-4">
      {breadcrumb}
      <header className={cn(recordHeaderVariants({ variant }), "grid items-center gap-x-4 gap-y-3 border-b pb-6", grid, className)} {...props}>
        {media ? <span className="flex shrink-0 self-start @2xl:row-span-2">{media}</span> : null}
        <div className="min-w-0">
          {kicker ? <p className="text-[13px] text-muted-foreground">{kicker}</p> : null}
          <h1 className="mt-0.5 font-display text-[30px] leading-[1.08] tracking-tight sm:text-[36px]">{title}</h1>
        </div>
        {facts?.length ? (
          <Facts facts={facts} className={cn("col-span-full text-foreground [&_dt]:text-muted-foreground [&_dt]:opacity-100", media ? "@2xl:col-span-2 @2xl:col-start-2 @2xl:row-start-2" : "@2xl:row-start-2")} />
        ) : null}
        {actions || more ? (
          <div className={cn("col-span-full flex flex-wrap items-center gap-2 @2xl:col-span-1 @2xl:row-start-1 @2xl:self-end", media ? "@2xl:col-start-3" : "@2xl:col-start-2")}>{actions}{more}</div>
        ) : null}
      </header>
    </div>
  )
}
`;export{e as default};