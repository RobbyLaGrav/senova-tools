var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CreditCard, GitMerge, MessageSquare, UserPlus, AlertTriangle, Star } from "@/components/ui/icons"
import { AnimatedList } from "@/components/ui/animated-list"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Animated List",
  description: "Items arrive one by one at the top while the stack glides down, like notifications landing.",
  category: "Motion",
  tags: ["notifications", "feed", "activity", "stack", "list animation", "live"],
  agent: "Pass items as children (oldest first). delay (ms between items), loop for a perpetual live feed, max to cap visible items. Animation uses FLIP with the Web Animations API. Good for hero mockups and activity feeds.",
} satisfies Meta

const events = [
  { icon: CreditCard, title: "Payment received", detail: "$2,400.00 from Halcyon Labs", tone: "bg-success/12 text-success" },
  { icon: UserPlus, title: "New signup", detail: "maria@northwind.io joined Pro", tone: "bg-info/12 text-info" },
  { icon: MessageSquare, title: "New comment", detail: "“Love the new onboarding flow!”", tone: "bg-primary/10 text-primary" },
  { icon: GitMerge, title: "PR merged", detail: "#2481 Faster cold starts", tone: "bg-chart-5/12 text-chart-5" },
  { icon: AlertTriangle, title: "Usage at 80%", detail: "API quota for Orbit workspace", tone: "bg-warning/18 text-warning-foreground dark:text-warning" },
  { icon: Star, title: "5-star review", detail: "Kenji rated the iOS app", tone: "bg-chart-4/18 text-chart-4" },
]

export default function Example() {
  return (
    <div className="relative h-[360px] w-full max-w-sm overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      <AnimatedList loop max={5} delay={1500} aria-label="Recent activity" className="p-1">
        {events.map(({ icon: Icon, title, detail, tone }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border bg-card/90 p-3 shadow-sm backdrop-blur">
            <span className={\`flex size-10 shrink-0 items-center justify-center rounded-xl \${tone}\`}>
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{title}</p>
              <p className="truncate text-sm text-muted-foreground">{detail}</p>
            </div>
          </div>
        ))}
      </AnimatedList>
    </div>
  )
}
`;export{e as default};