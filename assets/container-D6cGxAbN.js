var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Container } from "@/components/ui/container"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Container",
  description: "Responsive max-width wrapper with consistent gutters, in seven sizes from prose to full width.",
  category: "Layout",
  tags: ["container", "wrapper", "max width", "layout", "centered", "gutter"],
  agent: "Wrap each page section's content: <section className='py-24'><Container size='xl'>...</Container></section>. size: sm | md | lg | xl (default, 1280px) | 2xl | prose (68ch, for articles) | full. padding: none | sm | md (default) | lg. \`as\` changes the element.",
} satisfies Meta

const SCREEN = 1440

const SIZES = [
  { size: "sm", name: "sm", width: "672px", use: "Forms, sign-in" },
  { size: "prose", name: "prose", width: "68ch", use: "Articles, docs" },
  { size: "md", name: "md", width: "896px", use: "Settings, blog index" },
  { size: "lg", name: "lg", width: "1152px", use: "Dashboards" },
  { size: "xl", name: "xl", width: "1280px", use: "Marketing pages (default)" },
] as const

export default function Example() {
  // Every bar is a real <Container> laid out on a 1440px-wide strip and scaled down to fit, so widths are true to scale.
  const track = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0.5)
  React.useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const read = () => setScale(el.clientWidth / SCREEN)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="w-full max-w-3xl rounded-xl border bg-card p-5 shadow-xs @md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-base font-semibold tracking-tight">Max widths on a 1440px screen</h3>
        <span className="text-xs text-muted-foreground">Drawn to scale · centred with mx-auto</span>
      </div>
      <div className="mt-5 grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 @md:grid-cols-[7.5rem_minmax(0,1fr)]">
        {SIZES.map((s, i) => (
          <React.Fragment key={s.size}>
            <div className="min-w-0 leading-tight">
              <div className="font-mono text-xs font-medium text-primary">{s.name}</div>
              <div className="truncate text-[11px] text-muted-foreground">{s.width}</div>
            </div>
            <div ref={i === 0 ? track : undefined} className="relative h-7 overflow-hidden rounded-md bg-muted/60">
              <div className="absolute left-0 top-0 origin-top-left" style={{ width: SCREEN, height: 28 / scale, transform: \`scale(\${scale})\` }}>
                <Container size={s.size} padding="none" className="h-full">
                  <div className="h-full rounded-xl border-2 border-dashed border-primary/50 bg-primary/10" />
                </Container>
              </div>
              <span className="pointer-events-none absolute inset-0 hidden items-center justify-center text-[11px] font-medium text-foreground/70 @md:flex">{s.use}</span>
            </div>
          </React.Fragment>
        ))}
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        Full-width sections keep their background edge to edge; the Container inside holds the content. <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">padding</code> adds 16–64px gutters that grow at sm and lg.
      </p>
    </div>
  )
}
`;export{e as default};