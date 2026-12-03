var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink, OverlayArrow, Popover as AriaPopover, PreviewTrigger } from "react-aria-components"
import { popoverSurface } from "@/components/ui/popover"
import { cn, scrollWithin } from "@/lib/utils"

type Entry = { els: Set<HTMLElement>; note: React.ReactNode }

interface FootnotesContextValue {
  prefix: string
  order: string[]
  register: (id: string, el: HTMLElement) => () => void
  setNote: (id: string, note: React.ReactNode) => void
  getNote: (id: string) => React.ReactNode
  /** The ref element the reader last jumped from, per note id. */
  lastRef: React.RefObject<Map<string, HTMLElement>>
  firstRef: (id: string) => HTMLElement | undefined
  flash: (el: HTMLElement | null | undefined) => void
}

const FootnotesContext = React.createContext<FootnotesContextValue | null>(null)

function useFootnotes(part: string) {
  const ctx = React.useContext(FootnotesContext)
  if (!ctx) throw new Error(\`<\${part}> must be inside <FootnotesProvider>.\`)
  return ctx
}

const domId = (prefix: string, kind: "fn" | "ref", id: string) => \`\${prefix}-\${kind}-\${id.replace(/[^\\w-]/g, "_")}\`

/** Move focus to an element and bring it into view inside its own scrolling box only (never the outer page). */
function jumpTo(el: HTMLElement | null | undefined) {
  if (!el) return
  el.focus({ preventScroll: true })
  scrollWithin(el, "nearest", "smooth")
}

export interface FootnotesProviderProps extends React.ComponentProps<"div"> {}

/**
 * Scope for footnotes: wrap the article that holds \`<FootnoteRef>\`s and its \`<Footnotes>\` list. Numbers follow the
 * order the refs appear in the document; a note referenced twice keeps its first number.
 */
export function FootnotesProvider({ className, children, ...props }: FootnotesProviderProps) {
  const prefix = React.useId().replace(/:/g, "")
  const entries = React.useRef(new Map<string, Entry>())
  const lastRef = React.useRef(new Map<string, HTMLElement>())
  const [order, setOrder] = React.useState<string[]>([])

  const recompute = React.useCallback(() => {
    const firstEl = (e: Entry) => [...e.els].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0]
    const ids = [...entries.current.entries()]
      .filter(([, e]) => e.els.size > 0)
      .map(([id, e]) => [id, firstEl(e)!] as const)
      .sort(([, a], [, b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .map(([id]) => id)
    setOrder((prev) => (prev.join("\\u0000") === ids.join("\\u0000") ? prev : ids))
  }, [])

  // The API stays stable across renders so refs don't re-register (and re-number) every time the order changes.
  const api = React.useMemo<Omit<FootnotesContextValue, "order">>(
    () => ({
      prefix,
      lastRef,
      register(id, el) {
        const map = entries.current
        const entry = map.get(id) ?? { els: new Set(), note: null }
        entry.els.add(el)
        map.set(id, entry)
        recompute()
        return () => {
          entry.els.delete(el)
          if (lastRef.current.get(id) === el) lastRef.current.delete(id)
          recompute()
        }
      },
      setNote(id, note) {
        const map = entries.current
        const entry = map.get(id) ?? { els: new Set(), note: null }
        entry.note = note
        map.set(id, entry)
      },
      getNote: (id) => entries.current.get(id)?.note,
      firstRef(id) {
        const els = [...(entries.current.get(id)?.els ?? [])]
        return els.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0]
      },
      flash(el) {
        if (!el) return
        el.removeAttribute("data-flash")
        void el.offsetWidth
        el.setAttribute("data-flash", "")
        window.setTimeout(() => el.removeAttribute("data-flash"), 1600)
      },
    }),
    [prefix, recompute],
  )
  const ctx = React.useMemo<FootnotesContextValue>(() => ({ ...api, order }), [api, order])

  return (
    <FootnotesContext.Provider value={ctx}>
      <div data-slot="footnotes-provider" className={className} {...props}>
        {children}
      </div>
    </FootnotesContext.Provider>
  )
}

export interface FootnoteRefProps {
  /** Stable id of the note. Reuse it to cite the same note again. */
  id: string
  /** The note's text. Shown in the hover popover and in \`<Footnotes>\`. */
  note: React.ReactNode
  className?: string
}

/**
 * A superscript footnote number, numbered automatically in document order. Hover or focus previews the note;
 * pressing it moves focus to the note in \`<Footnotes>\`, whose ↩ link returns here.
 */
export function FootnoteRef({ id, note, className }: FootnoteRefProps) {
  const ctx = useFootnotes("FootnoteRef")
  const ref = React.useRef<HTMLElement>(null)
  const { register, setNote } = ctx
  const isFirst = React.useRef(false)

  React.useLayoutEffect(() => {
    setNote(id, note)
  })
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    return register(id, el)
  }, [id, register])

  const index = ctx.order.indexOf(id)
  const n = index + 1
  isFirst.current = ctx.firstRef(id) === ref.current

  const go = () => {
    if (ref.current) ctx.lastRef.current.set(id, ref.current)
    const target = document.getElementById(domId(ctx.prefix, "fn", id))
    jumpTo(target)
    ctx.flash(target)
  }

  return (
    <sup className="ml-px align-super text-[0.72em] leading-none">
      <PreviewTrigger delay={250} closeDelay={200}>
        <AriaLink
          ref={ref as React.Ref<HTMLAnchorElement>}
          id={isFirst.current ? domId(ctx.prefix, "ref", id) : undefined}
          aria-label={n > 0 ? \`Footnote \${n}\` : "Footnote"}
          aria-describedby={domId(ctx.prefix, "fn", id)}
          onPress={go}
          className={cn(
            "inline cursor-pointer rounded-[4px] px-[0.15em] py-[0.05em] font-sans font-semibold tabular-nums text-primary no-underline outline-none",
            "transition-colors data-[hovered]:bg-primary/12 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            "data-[flash]:bg-primary/20",
            className,
          )}
        >
          {n > 0 ? n : "·"}
        </AriaLink>
        <AriaPopover
          offset={8}
          placement="top"
          className={cn(popoverSurface, "w-[min(20rem,calc(100vw-2rem))] p-3.5 text-left text-[13px] leading-relaxed")}
        >
          <OverlayArrow className="group">
            <svg width={12} height={12} viewBox="0 0 12 12" className="block fill-popover stroke-border group-data-[placement=bottom]:rotate-180">
              <path d="M0 0 L6 6 L12 0" />
            </svg>
          </OverlayArrow>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Note {n > 0 ? n : ""}</p>
          <div className="text-popover-foreground">{note}</div>
        </AriaPopover>
      </PreviewTrigger>
    </sup>
  )
}

export interface FootnotesProps extends Omit<React.ComponentProps<"section">, "children" | "title"> {
  /** Heading above the list. Default "Notes". */
  title?: React.ReactNode
}

/** The numbered list of notes for every \`<FootnoteRef>\` in the same provider, each with a ↩ link back to its reference. */
export function Footnotes({ title = "Notes", className, ...props }: FootnotesProps) {
  const ctx = useFootnotes("Footnotes")
  const headingId = \`\${ctx.prefix}-footnotes-title\`
  if (!ctx.order.length) return null

  const back = (id: string) => {
    const el = ctx.lastRef.current.get(id) ?? ctx.firstRef(id)
    jumpTo(el)
    ctx.flash(el)
  }

  return (
    <section data-slot="footnotes" aria-labelledby={headingId} className={cn("mt-10 border-t pt-5", className)} {...props}>
      <h2 id={headingId} className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</h2>
      <ol className="mt-3 space-y-1">
        {ctx.order.map((id, i) => (
          <li
            key={id}
            id={domId(ctx.prefix, "fn", id)}
            tabIndex={-1}
            className={cn(
              "-mx-2 flex gap-3 rounded-lg px-2 py-1.5 text-[13px] leading-relaxed text-foreground/80 outline-none transition-colors duration-500",
              "focus-visible:ring-2 focus-visible:ring-ring data-[flash]:bg-primary/10 data-[flash]:duration-150",
            )}
          >
            <span className="w-5 shrink-0 pt-px text-right font-semibold tabular-nums text-foreground">{i + 1}.</span>
            <span className="min-w-0 flex-1">
              {ctx.getNote(id)}{" "}
              <AriaButton
                aria-label={\`Back to reference \${i + 1}\`}
                onPress={() => back(id)}
                className="inline-flex cursor-pointer items-center rounded-sm px-1 font-sans text-primary outline-none transition-colors data-[hovered]:bg-primary/10 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                ↩
              </AriaButton>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
`;export{e as default};