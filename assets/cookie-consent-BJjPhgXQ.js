var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { CookieConsent, DEFAULT_COOKIE_CATEGORIES, type CookieConsentValue } from "@/components/ui/cookie-consent"
import { Button } from "@/components/ui/button"
import { RotateCcw, SparkleClean } from "@/components/ui/icons"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Cookie Consent",
  description: "A privacy-respecting cookie banner with equal Accept all and Reject all, and a preferences dialog with a switch per category.",
  category: "Overlays",
  tags: ["cookies", "consent", "gdpr", "privacy", "banner", "preferences", "ccpa"],
  agent: "Render once in the root layout. Persist \`onConsentChange\` (a { categoryId: boolean } map) and pass it back as \`value\` so the banner stays hidden; load analytics or ad scripts only when their category is true. \`categories\` replaces the default four; mark necessary ones \`required\`. \`strategy=\\"absolute\\"\` for previews.",
} satisfies Meta

export default function Example() {
  const [consent, setConsent] = React.useState<CookieConsentValue | null>(null)
  return (
    <div className="relative h-[620px] w-full min-w-0 max-w-[860px] overflow-hidden rounded-2xl border bg-background shadow-sm @lg:h-[480px]">
      <header className="flex items-center justify-between border-b px-5 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold tracking-tight"><SparkleClean className="size-4 text-primary" /> Brightside Cleaning Co.</span>
        <nav className="hidden gap-5 text-sm text-muted-foreground @md:flex"><span>Services</span><span>Pricing</span><span>Book</span></nav>
      </header>
      <div className="px-5 pt-8 @md:px-10">
        <p className="font-display text-3xl tracking-tight">A spotless home, every other Friday.</p>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">Vetted, insured crews across Austin. Book online in two minutes.</p>
        <div className="mt-6 rounded-xl border bg-card p-4 text-sm shadow-xs" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium">Saved consent</p>
            <Button size="xs" variant="ghost" isDisabled={!consent} onPress={() => setConsent(null)}><RotateCcw /> Reset banner</Button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {consent ? DEFAULT_COOKIE_CATEGORIES.map((c) => (
              <span key={c.id} className={\`rounded-full px-2 py-0.5 text-xs font-medium \${consent[c.id] ? "bg-success/12 text-success" : "bg-muted text-muted-foreground line-through"}\`}>{c.label}</span>
            )) : <span className="text-xs text-muted-foreground">Nothing chosen yet, so only necessary cookies run.</span>}
          </div>
        </div>
      </div>
      <CookieConsent strategy="absolute" value={consent} onConsentChange={setConsent} onPolicyPress={() => toast("Cookie policy", { description: "Would open /legal/cookies in a new tab." })} />
      <Toaster />
    </div>
  )
}
`;export{e as default};