var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface TocItem {
  /** The heading element's id. */
  id: string
  label: React.ReactNode
  /** Heading depth: 2 for h2, 3 for h3... Deeper items are indented. Default 2. */
  level?: number
}

export interface UseScrollSpyOptions {
  /** Scroll container. Omit for the window. */
  root?: React.RefObject<HTMLElement | null>
  /** Distance from the top of the viewport/container at which a heading becomes active. Default 80. */
  offset?: number
}

/**
 * Returns the id of the heading currently in view: the last one whose top has passed \`offset\`.
 * At the very bottom of the scroll range the last heading wins, so short final sections still activate.
 */
export function useScrollSpy(ids: string[], { root, offset = 80 }: UseScrollSpyOptions = {}) {
  const [active, setActive] = React.useState<string | null>(ids[0] ?? null)
  const key = ids.join("|")
  React.useEffect(() => {
    const container = root?.current ?? null
    const compute = () => {
      const top = container ? container.getBoundingClientRect().top : 0
      const atBottom = container
        ? container.scrollTop + container.clientHeight >= container.scrollHeight - 2
        : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      let current: string | null = ids[0] ?? null
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top - top <= offset) current = id
      }
      if (atBottom && ids.length) current = ids[ids.length - 1]!
      setActive(current)
    }
    compute()
    const src: HTMLElement | Window = container ?? window
    src.addEventListener("scroll", compute, { passive: true })
    window.addEventListener("resize", compute)
    return () => {
      src.removeEventListener("scroll", compute)
      window.removeEventListener("resize", compute)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, root, offset])
  return active
}

export interface TableOfContentsProps extends Omit<React.ComponentProps<"nav">, "title"> {
  items: TocItem[]
  /** Scroll container holding the headings. Omit for the window. */
  root?: React.RefObject<HTMLElement | null>
  /** Activation offset from the top, px. Also used as the scroll margin when jumping. Default 80. */
  offset?: number
  /** Heading above the list. Default "On this page". Pass null to hide. */
  title?: React.ReactNode
}

/**
 * "On this page" navigation with scrollspy: highlights the section in view with a sliding marker and smooth-scrolls on click.
 * Pass heading \`items\` ({ id, label, level }) and, for a scrollable panel, its \`root\` ref.
 */
export function TableOfContents({ items, root, offset = 80, title = "On this page", className, ...props }: TableOfContentsProps) {
  const active = useScrollSpy(items.map((i) => i.id), { root, offset })
  const listRef = React.useRef<HTMLUListElement>(null)
  const [marker, setMarker] = React.useState<{ top: number; height: number } | null>(null)
  const minLevel = Math.min(...items.map((i) => i.level ?? 2))

  React.useLayoutEffect(() => {
    const a = listRef.current?.querySelector<HTMLElement>(\`[data-id="\${CSS.escape(active ?? "")}"]\`)
    setMarker(a ? { top: a.offsetTop, height: a.offsetHeight } : null)
  }, [active, items])

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    const container = root?.current
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth"
    if (container) {
      const y = el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - offset + 24
      container.scrollTo({ top: y, behavior })
    } else {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset + 24, behavior })
    }
    el.setAttribute("tabindex", "-1")
    el.focus({ preventScroll: true })
    history.replaceState(null, "", \`#\${id}\`)
  }

  return (
    <nav aria-label={typeof title === "string" ? title : "Table of contents"} className={cn("text-sm", className)} {...props}>
      {title ? <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</div> : null}
      <ul ref={listRef} className="relative flex flex-col border-l">
        {marker ? (
          <span
            aria-hidden
            className="absolute -left-px w-0.5 rounded-full bg-primary transition-[top,height] duration-300 ease-out-expo"
            style={{ top: marker.top, height: marker.height }}
          />
        ) : null}
        {items.map((item) => {
          const isActive = item.id === active
          const depth = (item.level ?? 2) - minLevel
          return (
            <li key={item.id} data-id={item.id}>
              <a
                href={\`#\${item.id}\`}
                onClick={(e) => jump(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "-ml-px block rounded-r-md py-1.5 pr-2 leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  isActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
                style={{ paddingLeft: \`\${0.875 + depth * 0.875}rem\` }}
              >
                {item.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
`;export{e as default};