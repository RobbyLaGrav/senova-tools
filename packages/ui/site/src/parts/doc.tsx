// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Shared building blocks for docs-style pages, so component pages and guides read the same way: numbered section
// headings (the Senova touch: a small mono index, as on the landing page), numbered steps with a rail, prev/next
// cards and an "On this page" rail.
import * as React from "react"
import { A } from "@site/router"
import { cn } from "@/lib/utils"

export const idOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

/** Section heading with a small mono index ("02") and a hairline under it. */
export function SectionHeading({ index, children, id, className }: { index?: number; children: string; id?: string; className?: string }) {
  return (
    <h2 id={id ?? idOf(children)} className={cn("mt-14 flex scroll-mt-6 items-baseline gap-3 border-b pb-2.5 text-[1.375rem] font-semibold tracking-tight", className)}>
      {index !== undefined ? <span aria-hidden className="font-mono text-xs font-medium tabular-nums text-primary">{String(index).padStart(2, "0")}</span> : null}
      {children}
    </h2>
  )
}

export function Lead({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 max-w-[42rem] text-[1.0625rem] leading-relaxed text-muted-foreground">{children}</p>
}

export function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("mt-4 max-w-[68ch] leading-7 text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-foreground", className)}>{children}</p>
}

/** Numbered steps joined by a rail, for installation and setup instructions. */
export function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="mt-5 ml-3 border-l pl-7 [counter-reset:step]">{children}</ol>
}

export function Step({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <li className="relative pb-8 last:pb-0 [counter-increment:step]">
      <span aria-hidden className="absolute -left-[2.6rem] top-0 flex size-7 items-center justify-center rounded-full border bg-background font-mono text-xs font-medium tabular-nums text-muted-foreground before:content-[counter(step)]" />
      <div className="font-medium leading-7">{title}</div>
      {children ? <div className="mt-2 text-sm text-muted-foreground">{children}</div> : null}
    </li>
  )
}

/** Small key: value chips under a page title. */
export function MetaChips({ children }: { children: React.ReactNode }) {
  return <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">{children}</div>
}

export function Chip({ children, href, external, tone = "muted" }: { children: React.ReactNode; href?: string; external?: boolean; tone?: "muted" | "primary" }) {
  const cls = cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 font-medium transition", tone === "primary" ? "border-primary/25 bg-primary/5 text-primary" : "bg-background text-muted-foreground", href && "hover:border-foreground/25 hover:text-foreground")
  if (!href) return <span className={cls}>{children}</span>
  if (external) return <a href={href} target="_blank" rel="noreferrer" className={cls}>{children}</a>
  return <A href={href} className={cls}>{children}</A>
}

/** Previous / next as two bordered cards. */
export function PrevNext({ prev, next }: { prev?: { href: string; title: string }; next?: { href: string; title: string } }) {
  return (
    <nav aria-label="Pagination" className="mt-20 grid gap-3 border-t pt-8 sm:grid-cols-2">
      {prev ? (
        <A href={prev.href} className="group rounded-xl border px-4 py-3 transition hover:border-foreground/25">
          <div className="text-xs text-muted-foreground">Previous</div>
          <div className="mt-0.5 font-medium"><span className="mr-1 inline-block transition group-hover:-translate-x-0.5">←</span>{prev.title}</div>
        </A>
      ) : <span />}
      {next ? (
        <A href={next.href} className="group rounded-xl border px-4 py-3 text-right transition hover:border-foreground/25">
          <div className="text-xs text-muted-foreground">Next</div>
          <div className="mt-0.5 font-medium">{next.title}<span className="ml-1 inline-block transition group-hover:translate-x-0.5">→</span></div>
        </A>
      ) : <span />}
    </nav>
  )
}

/** "On this page" rail that highlights the section in view. */
export function OnThisPage({ items, top = "top-0" }: { items: { id: string; text: string }[]; top?: string }) {
  const [active, setActive] = React.useState(items[0]?.id)
  React.useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (vis) setActive(vis.target.id)
    }, { rootMargin: "-80px 0px -65% 0px" })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items.map((i) => i.id).join()])
  if (items.length < 2) return <div className="hidden w-48 shrink-0 xl:block" />
  return (
    <aside className={cn("sticky hidden h-fit w-48 shrink-0 py-10 xl:block", top)}>
      <div className="mb-3 text-xs font-medium text-foreground">On this page</div>
      <ul className="border-l">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(i.id) }}
              className={cn("-ml-px block border-l py-1 pl-3 text-[13px] transition", active === i.id ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>{i.text}</a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
