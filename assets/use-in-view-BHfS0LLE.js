var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Eye, EyeOff } from "@/components/ui/icons"
import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useInView",
  description: "Know when an element enters or leaves the viewport, built on IntersectionObserver.",
  category: "Hooks",
  tags: ["intersection observer", "viewport", "lazy load", "scroll", "visibility", "hook"],
  agent: "const [ref, inView] = useInView({ once, amount, rootMargin, root }). Attach ref to the element. once for enter-only animations and lazy loading; amount (0-1) is how much must be visible; root to observe inside a scroll container.",
} satisfies Meta

function Tracked({ label, amount }: { label: string; amount: number }) {
  const [ref, inView] = useInView({ amount })
  return (
    <div ref={ref} className={cn("flex h-28 items-center justify-between rounded-xl border px-5 transition-all duration-500 ease-out-expo", inView ? "scale-100 border-primary/40 bg-primary/10 opacity-100" : "scale-95 bg-card opacity-50")}>
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">amount: {amount}</p>
      </div>
      <span className={cn("flex items-center gap-1.5 text-sm font-medium", inView ? "text-primary" : "text-muted-foreground")}>
        {inView ? <Eye className="size-4" /> : <EyeOff className="size-4" />} {inView ? "In view" : "Hidden"}
      </span>
    </div>
  )
}

export default function Example() {
  return (
    <div className="h-[340px] w-full max-w-md overflow-y-auto rounded-2xl border bg-muted/30 p-4">
      <p className="pb-40 pt-8 text-center text-sm text-muted-foreground">Scroll down inside this box ↓</p>
      <div className="flex flex-col gap-24 pb-40">
        <Tracked label="Pricing section" amount={0} />
        <Tracked label="Testimonials" amount={0.5} />
        <Tracked label="Footer CTA" amount={1} />
      </div>
    </div>
  )
}
`;export{e as default};