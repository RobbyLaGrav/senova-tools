var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bot, Fingerprint, Gauge, GitPullRequest, Globe2, Layers3, Lock, Webhook } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Features: icon grid with hairline dividers",
  description: "Eight-up feature grid separated by hairline rules, each cell with a duotone icon tile, title and one-line benefit.",
  category: "Marketing",
  tags: ["features", "grid", "icons", "benefits", "capabilities"],
  agent: "Mid-page features overview. Replace FEATURES (icon, title, body). Grid goes 1 → 2 → 4 columns.",
  height: 640,
} satisfies Meta

const FEATURES = [
  { icon: Gauge, title: "Sub-50ms everywhere", body: "Requests are served from the edge closest to each user, automatically." },
  { icon: GitPullRequest, title: "Preview every PR", body: "Each pull request gets its own URL, database branch and seeded data." },
  { icon: Lock, title: "Secrets, sealed", body: "Encrypted at rest with per-environment keys and full access logs." },
  { icon: Bot, title: "AI incident triage", body: "Spikes are explained in plain English, with the commit that caused them." },
  { icon: Layers3, title: "Any framework", body: "Next, Remix, Astro, SvelteKit, Rails or a Dockerfile. Zero config." },
  { icon: Webhook, title: "Events and cron", body: "Durable queues and schedules that retry until they succeed." },
  { icon: Globe2, title: "Instant rollbacks", body: "Every deploy is immutable. Roll back in one click, in one second." },
  { icon: Fingerprint, title: "SSO and SCIM", body: "Okta, Entra and Google Workspace, with role-based access built in." },
]

export default function FeaturesIconGrid() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Platform</p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Everything between git push and happy users</h2>
          </div>
          <p className="max-w-md text-pretty text-muted-foreground md:justify-self-end">Pylon replaces the CI scripts, CDN rules and pager rotations you have been duct-taping together since your seed round.</p>
        </div>
        <div className="mt-14 grid overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={"group relative border-border p-6 transition-colors hover:bg-muted/40 sm:p-7 " + [i > 0 ? "border-t" : "", i === 1 ? "sm:border-t-0" : "", i < 4 ? "lg:border-t-0" : "", i % 2 === 1 ? "sm:border-l" : "", i % 4 !== 0 ? "lg:border-l" : "lg:border-l-0"].join(" ")}>
              <span className="relative grid size-10 place-items-center rounded-xl border bg-gradient-to-b from-background to-muted text-foreground shadow-xs">
                <f.icon className="size-[18px]" strokeWidth={1.75} />
                <span aria-hidden className="absolute -right-1 -top-1 size-2.5 rounded-full bg-primary opacity-0 ring-2 ring-background transition-opacity group-hover:opacity-100" />
              </span>
              <h3 className="mt-5 font-medium tracking-tight">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};