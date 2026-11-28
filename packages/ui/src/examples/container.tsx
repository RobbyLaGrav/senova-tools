// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Container } from "@/components/ui/container"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Container",
  description: "Responsive max-width wrapper with consistent gutters, in seven sizes from prose to full width.",
  category: "Layout",
  tags: ["container", "wrapper", "max width", "layout", "centered", "gutter"],
  agent: "Wrap each page section's content: <section className='py-24'><Container size='xl'>...</Container></section>. size: sm | md | lg | xl (default, 1280px) | 2xl | prose (68ch, for articles) | full. padding: none | sm | md (default) | lg. `as` changes the element.",
} satisfies Meta

const SIZES = [
  { size: "prose", label: "prose · 68ch" },
  { size: "sm", label: "sm · 672px" },
  { size: "md", label: "md · 896px" },
  { size: "lg", label: "lg · 1152px" },
] as const

export default function Example() {
  return (
    <div className="w-full max-w-4xl rounded-xl border bg-muted/30 py-6">
      <div className="flex flex-col gap-3">
        {SIZES.map((s) => (
          <Container key={s.size} size={s.size} padding="sm">
            <div className="flex h-11 items-center justify-between rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 text-sm">
              <span className="font-medium text-primary">{s.label}</span>
              <span className="text-xs text-muted-foreground">mx-auto w-full</span>
            </div>
          </Container>
        ))}
        <Container size="md" as="article" padding="md" className="mt-4">
          <h3 className="text-lg font-semibold tracking-tight">Centred, with gutters that grow at sm and lg</h3>
          <p className="mt-1 text-sm text-muted-foreground">Containers in this preview are clamped by the frame; on a full page each size stops growing at its max width.</p>
        </Container>
      </div>
    </div>
  )
}
