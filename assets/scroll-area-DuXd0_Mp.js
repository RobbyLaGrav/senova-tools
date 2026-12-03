var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar } from "@/components/ui/avatar"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Scroll Area",
  description: "A styled native scroll container with thin scrollbars and fade edges that appear only where content is clipped, vertical or horizontal.",
  category: "Layout",
  tags: ["scroll area", "scroll", "overflow", "fade", "scrollbar", "carousel"],
  agent: "Wrap long lists, side panels and horizontal chip rows. Give it a height (vertical) or let it overflow horizontally (orientation='horizontal'). Props: fade (default true), fadeSize, scrollbar ('thin' | 'hidden' | 'auto'), aria-label (makes it a focusable region for keyboard scrolling). Native scrolling, so it is fast and accessible.",
} satisfies Meta

const PEOPLE = ["Maya Okafor", "Theo Lindqvist", "Priya Raman", "Daniel Cho", "Amara Mensah", "Lucas Ferreira", "Hana Sato", "Jonah Weiss", "Sofia Marin", "Ravi Kapoor", "Elena Petrova", "Kwame Asante"]
const ROLES = ["Design", "Engineering", "Sales", "Support", "Finance", "Marketing"]
const TAGS = ["All", "Design systems", "Accessibility", "React", "Motion", "Typography", "Color", "Dark mode", "Tokens", "Performance", "Testing", "Docs"]

export default function Example() {
  return (
    <div className="grid w-full max-w-3xl gap-6 @2xl:grid-cols-[1fr_1.2fr]">
      <div className="order-last min-w-0 overflow-hidden rounded-xl border bg-card @2xl:order-none">
        <div className="border-b px-4 py-3 text-sm font-medium">Team · {PEOPLE.length}</div>
        <ScrollArea aria-label="Team members" className="h-64">
          <ul className="p-2">
            {PEOPLE.map((p, i) => (
              <li key={p} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-accent">
                <Avatar name={p} size="sm" />
                <span className="min-w-0 flex-1 font-medium">{p}</span>
                <span className="text-xs text-muted-foreground">{ROLES[i % ROLES.length]}</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>
      <div className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4">
        <div className="text-sm font-medium">Topics</div>
        <ScrollArea orientation="horizontal" scrollbar="hidden" aria-label="Topics">
          <div className="flex w-max gap-2 pb-1">
            {TAGS.map((t, i) => (
              <span key={t} className={\`whitespace-nowrap rounded-full border px-3 py-1 text-sm \${i === 0 ? "border-foreground bg-foreground text-background" : "bg-background text-muted-foreground"}\`}>{t}</span>
            ))}
          </div>
        </ScrollArea>
        <ScrollArea orientation="horizontal" aria-label="Featured articles">
          <div className="flex w-max gap-3 pb-2">
            {["Designing calm dashboards", "Tokens that scale", "Motion with purpose", "Accessible by default", "Dark mode done right"].map((t, i) => (
              <div key={t} className="w-44 shrink-0 overflow-hidden rounded-lg border bg-background">
                <div className="h-20 bg-gradient-to-br from-brand-from to-brand-to" style={{ opacity: 0.35 + (i % 3) * 0.2 }} />
                <div className="p-2.5 text-xs font-medium">{t}</div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
`;export{e as default};