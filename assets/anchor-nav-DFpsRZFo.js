var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

export interface AnchorNavItem {
  /** The section element's id inside the scroll container. */
  id: string
  label: React.ReactNode
  /** Leading icon element. */
  icon?: React.ReactNode
  /** Small trailing hint, e.g. a count or "New". */
  hint?: React.ReactNode
}

export interface UseAnchorSpyOptions {
  /** The scrolling element that holds the sections. Required: the window is never watched or scrolled. */
  root: React.RefObject<HTMLElement | null>
  /** Distance from the container's top edge where a section counts as "in view", px. Default 16. */
  offset?: number
}

export interface AnchorSpy {
  /** Id of the section in view. */
  active: string | null
  /** Smoothly scroll the container (only the container) to a section and mark it active straight away. */
  scrollTo: (id: string) => void
}

/**
 * Scroll-spy for sections inside a scroll container, built on IntersectionObserver with the container as its root.
 * The first section crossing the band just below \`offset\` wins; at the very bottom the last section wins.
 */
export function useAnchorSpy(ids: string[], { root, offset = 16 }: UseAnchorSpyOptions): AnchorSpy {
  const [active, setActive] = React.useState<string | null>(ids[0] ?? null)
  const lock = React.useRef<{ timer?: ReturnType<typeof setTimeout> } | null>(null)
  const key = ids.join("|")

  React.useEffect(() => {
    const box = root.current
    if (!box) return
    const inBand = new Set<string>()
    const pick = () => {
      if (lock.current) return
      const atBottom = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2
      if (atBottom && ids.length) return setActive(ids[ids.length - 1]!)
      const first = ids.find((id) => inBand.has(id))
      if (first) setActive(first)
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).id
          if (e.isIntersecting) inBand.add(id)
          else inBand.delete(id)
        }
        pick()
      },
      // The band runs from \`offset\` below the container's top to 40% of its height.
      { root: box, rootMargin: \`-\${offset}px 0px -60% 0px\`, threshold: 0 },
    )
    for (const id of ids) {
      const el = box.querySelector(\`#\${CSS.escape(id)}\`)
      if (el) io.observe(el)
    }
    // IntersectionObserver can't see "scrolled to the end", so short final sections still get their turn here.
    const onScroll = () => {
      if (lock.current) {
        clearTimeout(lock.current.timer)
        lock.current.timer = setTimeout(() => (lock.current = null), 140)
        return
      }
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) pick()
    }
    box.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      io.disconnect()
      box.removeEventListener("scroll", onScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, root, offset])

  const scrollTo = React.useCallback(
    (id: string) => {
      const box = root.current
      const el = box?.querySelector<HTMLElement>(\`#\${CSS.escape(id)}\`)
      if (!box || !el) return
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - offset
      const target = Math.max(0, Math.min(top, box.scrollHeight - box.clientHeight))
      setActive(id)
      if (Math.abs(target - box.scrollTop) > 1) {
        // Hold the clicked section while the smooth scroll passes the ones in between.
        if (lock.current) clearTimeout(lock.current.timer)
        lock.current = { timer: setTimeout(() => (lock.current = null), 1200) }
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      box.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" })
      el.setAttribute("tabindex", "-1")
      el.focus({ preventScroll: true })
    },
    [root, offset],
  )

  return { active, scrollTo }
}

export const anchorNavVariants = cva("relative text-sm", {
  variants: {
    orientation: {
      vertical: "flex flex-col gap-0.5 pl-3 before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border",
      horizontal: "flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    },
  },
  defaultVariants: { orientation: "vertical" },
})

const linkVariants = cva(
  "relative z-10 flex shrink-0 items-center gap-2 whitespace-nowrap font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      orientation: {
        vertical: "h-8 rounded-md px-2.5 text-muted-foreground hover:bg-accent/60 hover:text-foreground aria-[current]:text-foreground aria-[current]:hover:bg-transparent",
        horizontal: "h-8 rounded-full px-3.5 text-muted-foreground hover:text-foreground aria-[current]:text-primary",
      },
    },
    defaultVariants: { orientation: "vertical" },
  },
)

export interface AnchorNavProps extends Omit<React.ComponentProps<"nav">, "children"> {
  items: AnchorNavItem[]
  /** The scrolling element that holds the sections (not the window). */
  root: React.RefObject<HTMLElement | null>
  /** vertical: a side list with a sliding bar. horizontal: a row of pills with a sliding background. */
  orientation?: "vertical" | "horizontal"
  /** Distance from the container's top where sections count as in view and land when clicked. Add the height of anything sticky above them. Default 16. */
  offset?: number
  /** Called when a link is clicked, after scrolling starts. */
  onNavigate?: (id: string) => void
}

/**
 * Sticky in-page section navigation with scroll-spy for a scroll container: highlights the section in view and
 * scrolls only that container on click (never the page). Pass \`items\`, the container's \`root\` ref and \`offset\`.
 */
export function AnchorNav({ items, root, orientation = "vertical", offset = 16, onNavigate, className, "aria-label": ariaLabel = "On this page", ...props }: AnchorNavProps) {
  const { active, scrollTo } = useAnchorSpy(
    items.map((i) => i.id),
    { root, offset },
  )
  const listRef = React.useRef<HTMLDivElement>(null)
  const [mark, setMark] = React.useState<{ pos: number; size: number; animate: boolean } | null>(null)
  const vertical = orientation === "vertical"

  React.useLayoutEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>(\`[data-anchor="\${CSS.escape(active ?? "")}"]\`)
    if (!list || !el) return setMark(null)
    const next = vertical ? { pos: el.offsetTop, size: el.offsetHeight } : { pos: el.offsetLeft, size: el.offsetWidth }
    setMark((prev) => (prev && prev.pos === next.pos && prev.size === next.size ? prev : { ...next, animate: prev != null }))
    // Keep the active pill in view inside the pill row's own horizontal scroll.
    if (!vertical) {
      const l = el.offsetLeft, r = l + el.offsetWidth
      if (l < list.scrollLeft) list.scrollTo({ left: l - 8, behavior: "smooth" })
      else if (r > list.scrollLeft + list.clientWidth) list.scrollTo({ left: r - list.clientWidth + 8, behavior: "smooth" })
    }
  }, [active, vertical, items])

  return (
    <nav aria-label={ariaLabel} className={cn(vertical ? "w-full" : "min-w-0", className)} {...props}>
      <div ref={listRef} className={anchorNavVariants({ orientation })}>
        {mark ? (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute",
              vertical ? "left-0 w-0.5 rounded-full bg-primary" : "top-0 h-8 rounded-full bg-primary/10 ring-1 ring-primary/15",
              mark.animate && (vertical ? "transition-[top,height] duration-300 ease-out-expo" : "transition-[left,width] duration-300 ease-out-expo"),
            )}
            style={vertical ? { top: mark.pos + 6, height: Math.max(0, mark.size - 12) } : { left: mark.pos, width: mark.size }}
          />
        ) : null}
        {vertical && mark ? (
          <span
            aria-hidden
            className={cn("pointer-events-none absolute left-3 right-0 rounded-md bg-accent", mark.animate && "transition-[top,height] duration-300 ease-out-expo")}
            style={{ top: mark.pos, height: mark.size }}
          />
        ) : null}
        {items.map((item) => (
          <a
            key={item.id}
            href={\`#\${item.id}\`}
            data-anchor={item.id}
            aria-current={item.id === active ? "location" : undefined}
            onClick={(e) => {
              // Never let the browser follow the hash: it would scroll the page (and any page embedding this one).
              e.preventDefault()
              scrollTo(item.id)
              onNavigate?.(item.id)
            }}
            className={linkVariants({ orientation })}
          >
            {item.icon}
            <span className={cn(vertical && "min-w-0 flex-1 truncate")}>{item.label}</span>
            {item.hint != null ? <span className="text-xs font-normal text-muted-foreground">{item.hint}</span> : null}
          </a>
        ))}
      </div>
    </nav>
  )
}
`;export{e as default};