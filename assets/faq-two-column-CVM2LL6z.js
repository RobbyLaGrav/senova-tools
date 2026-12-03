var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "FAQ: two-column open grid",
  description: "An always-open FAQ: numbered questions and answers laid out in a two-column grid, with a sticky heading column on wide screens.",
  category: "Marketing",
  tags: ["faq", "two column", "grid", "questions", "open"],
  agent: "Use when answers are short and should be scannable without clicking. Edit FAQS (even count looks best).",
  height: 710,
} satisfies Meta

const FAQS = [
  { q: "Which countries do you support?", a: "Copperline runs payroll in 42 countries, with local tax filings, statutory benefits and payslips in the local language." },
  { q: "How fast can we run our first payroll?", a: "Most teams run their first payroll within 3 business days. We'll migrate history from your current provider for free." },
  { q: "Can we pay contractors too?", a: "Yes. Pay contractors in 120+ currencies with automatic invoices, and collect W-8BEN and W-9 forms during onboarding." },
  { q: "Do you handle year-end forms?", a: "W-2s, 1099s, P60s and their equivalents are generated, filed and delivered to employees automatically." },
  { q: "What does it cost?", a: "$12 per employee per month in the US, from $49 internationally. No setup fees and no annual contract." },
  { q: "Is our data secure?", a: "SOC 2 Type II and ISO 27001 certified, with SSO, role-based access and field-level encryption for bank details." },
]

export default function FaqTwoColumn() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[18rem_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-10 lg:self-start">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">FAQ</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight">Payroll, minus the paperwork</h2>
          <p className="mt-4 text-muted-foreground">Answers to what finance and people teams ask us most.</p>
          <LinkButton href="#" onPress={() => toast("Would open /help", { description: "Guides and answers for every feature." })} variant="outline" className="mt-6">Visit help center <ArrowRight /></LinkButton>
        </div>
        <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {FAQS.map((f, i) => (
            <div key={f.q} className="border-t pt-6">
              <dt className="flex gap-4 font-semibold tracking-tight">
                <span className="font-mono text-sm font-normal text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {f.q}
              </dt>
              <dd className="mt-3 pl-9 text-[15px] leading-relaxed text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};