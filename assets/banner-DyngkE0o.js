var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { AlertTriangle, Gift, Sparkles } from "@/components/ui/icons"
import { Banner } from "@/components/ui/banner"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Banner",
  description: "Full-width announcement bar in six styles with eyebrow, icon, trailing link or action and a dismiss button.",
  category: "Feedback",
  tags: ["banner", "announcement", "notice", "promo", "incident", "top bar"],
  agent: "Place at the very top of a page or app shell for launches, trials, incidents. \`variant\` (default, brand, inverted, info, warning, destructive), \`eyebrow\`, \`link\` {href,label} or \`action\`, \`dismissible\`, \`sticky\`. Keep copy to one line. For messages inside content use Alert.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-[860px] max-w-full flex-col gap-4">
      <div className="overflow-hidden rounded-xl border shadow-xs">
        <Banner variant="brand" eyebrow="New" icon={<Sparkles />} link={{ href: "#", label: "See what's new", onPress: () => toast.info("Opening the changelog", { description: "AI follow-ups shipped Nov 24." }) }} dismissible>
          Lumen AI now drafts follow-ups from your call notes.
        </Banner>
        <div className="flex h-20 items-center gap-3 bg-background px-5">
          <span className="size-6 rounded-md bg-gradient-to-br from-brand-from to-brand-to" />
          <span className="h-2.5 w-24 rounded-full bg-muted" />
          <span className="ml-auto h-2.5 w-14 rounded-full bg-muted" />
          <span className="h-2.5 w-14 rounded-full bg-muted" />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border">
        <Banner link={{ href: "#", label: "Choose a plan", onPress: () => toast.info("Opening plans and pricing", { description: "Pick a plan before your Growth trial ends in 9 days." }) }} dismissible>
          <span className="font-medium">9 days left</span> <span className="text-muted-foreground">in your Growth trial.</span>
        </Banner>
      </div>
      <div className="overflow-hidden rounded-xl border">
        <Banner variant="warning" icon={<AlertTriangle />} link={{ href: "#", label: "Status page", onPress: () => toast.info("Opening status.lumen.io", { description: "Webhooks: degraded performance, investigating." }) }}>
          Webhook deliveries are delayed by up to 4 minutes. We're on it.
        </Banner>
      </div>
      <div className="overflow-hidden rounded-xl">
        <Banner variant="inverted" icon={<Gift />} action={<Button size="xs" variant="secondary" onPress={() => toast.success("20% off applied", { description: "Your discount is saved for annual checkout through Monday." })}>Claim 20% off</Button>} dismissible>
          Black Friday: annual plans are 20% off through Monday.
        </Banner>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};