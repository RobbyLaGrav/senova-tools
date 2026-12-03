var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bot, Globe2, Keyboard, Lock, Moon, Zap } from "@/components/ui/icons"
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Bento Grid",
  description: "A feature-tile layout of mixed sizes (BentoGrid + BentoCard with colSpan/rowSpan, tones and visuals) that collapses gracefully on phones.",
  category: "Layout",
  tags: ["bento", "bento grid", "features", "tiles", "marketing", "showcase"],
  agent: "Use in marketing feature sections. <BentoGrid columns rowHeight> > <BentoCard colSpan rowSpan tone title description icon visual href>. Make one or two tiles large with a CSS visual; keep copy short. Columns follow the grid's own width (one in a narrow panel, two from 32rem, \`columns\` from 42rem), so it also works in side panels.",
} satisfies Meta

export default function Example() {
  return (
    <BentoGrid columns={3} rowHeight="10.5rem" className="w-full max-w-4xl">
      <BentoCard
        colSpan={2}
        rowSpan={2}
        icon={<Zap />}
        title="Instant everywhere"
        description="Pages render at the edge in under 50 ms, in 30+ regions."
        visual={
          <div className="absolute inset-0 bg-gradient-to-br from-brand-from/15 to-brand-to/10">
            <div className="absolute inset-x-8 bottom-0 top-8 rounded-t-xl border bg-background shadow-lg">
              <div className="flex items-center gap-1.5 border-b px-3 py-2">
                {[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-muted-foreground/30" />)}
              </div>
              <div className="flex h-[calc(100%-2rem)] items-end gap-2 p-4">
                {[30, 55, 40, 72, 60, 88, 76, 95].map((h, i) => <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-from to-brand-to" style={{ height: \`\${h}%\`, opacity: 0.45 + i * 0.07 }} />)}
              </div>
            </div>
          </div>
        }
      />
      <BentoCard tone="inverted" icon={<Bot />} title="Agent-ready" description="Docs and metadata written for coding agents." />
      <BentoCard icon={<Lock />} title="Private by default" description="SOC 2 Type II, SSO and audit logs." />
      <BentoCard icon={<Keyboard />} title="Keyboard first" description="Every interaction works without a mouse." />
      <BentoCard tone="gradient" icon={<Moon />} title="Dark mode, done" description="Tokens switch with no extra code." />
      <BentoCard tone="muted" icon={<Globe2 />} title="Global by design" description="RTL, locales and time zones built in." href="#i18n" />
    </BentoGrid>
  )
}
`;export{e as default};