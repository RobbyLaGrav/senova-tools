var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Download, Printer, Sparkles } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { TableOfContents } from "@/components/ui/table-of-contents"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Legal: terms of service with sticky contents",
  description: "Long-form terms of service with a sticky numbered table of contents and scrollspy, effective-date header, print and PDF actions, and a plain-English summary toggle per section.",
  category: "Content",
  tags: ["legal", "terms", "terms of service", "privacy", "policy", "toc", "long-form"],
  agent: "Use for Terms, Privacy or DPA pages. Replace SECTIONS (id, title, summary, paragraphs). TOC items are generated from SECTIONS; the summary switch shows each section's plain-English summary. Have your lawyer review the copy.",
  height: 1400,
} satisfies Meta

const SECTIONS = [
  { id: "t-accept", title: "Accepting these terms", summary: "By using Halcyon you agree to these terms. If you're signing up for a company, you confirm you're allowed to.", body: ["These Terms of Service (\\"Terms\\") govern your access to and use of the websites, applications and services provided by Halcyon Software B.V. (\\"Halcyon\\", \\"we\\", \\"us\\"). By creating an account or using the services, you agree to be bound by these Terms.", "If you use the services on behalf of an organisation, you represent that you have authority to bind that organisation, and \\"you\\" refers to that organisation."] },
  { id: "t-accounts", title: "Your account", summary: "Keep your password safe and your details accurate. You're responsible for what happens in your account.", body: ["You must provide accurate information when creating an account and keep it up to date. You are responsible for safeguarding your credentials and for all activity that occurs under your account.", "Notify us immediately at security@halcyon.app if you suspect unauthorised access. We are not liable for losses caused by unauthorised use of your account where you failed to keep credentials secure."] },
  { id: "t-content", title: "Your content", summary: "You own what you create. We only use it to run the service for you, and we never sell it or train models on it.", body: ["You retain all rights to the content you upload or create (\\"Customer Content\\"). You grant Halcyon a limited, worldwide licence to host, copy, transmit and display Customer Content solely as necessary to provide and improve the services for you.", "We do not sell Customer Content, and we do not use it to train machine-learning models offered to other customers. Our handling of personal data is described in the Privacy Policy and, for business customers, the Data Processing Addendum."] },
  { id: "t-use", title: "Acceptable use", summary: "Don't break the law, attack our systems, or use Halcyon to harm others.", body: ["You agree not to misuse the services, including by: (a) violating any law or third-party right; (b) probing, scanning or testing the vulnerability of any system without authorisation; (c) interfering with other users' access; or (d) sending spam or malware.", "We may suspend accounts that violate this section, and will tell you why unless prohibited by law or doing so would create a security risk."] },
  { id: "t-billing", title: "Fees and billing", summary: "Paid plans renew automatically until you cancel. Price changes come with 30 days' notice.", body: ["Paid subscriptions are billed in advance on a monthly or annual basis and renew automatically unless cancelled before the renewal date. Fees are non-refundable except where required by law or stated in your order.", "We may change prices for future billing periods with at least 30 days' notice by email. Taxes are your responsibility unless we are required to collect them."] },
  { id: "t-term", title: "Termination", summary: "You can leave any time and export your data. We'll keep it for 30 days after you cancel, then delete it.", body: ["You may stop using the services and cancel your subscription at any time from your workspace settings. We may terminate these Terms for material breach that remains uncured 30 days after notice.", "After termination you may export Customer Content for 30 days, after which we will delete it from production systems within a further 30 days, and from backups within 90 days."] },
  { id: "t-liability", title: "Limitation of liability", summary: "If something goes wrong, our total liability is capped at what you paid us in the last 12 months.", body: ["To the maximum extent permitted by law, neither party will be liable for indirect, incidental, special, consequential or punitive damages, or for lost profits or revenues.", "Each party's total liability arising out of these Terms will not exceed the amounts paid by you to Halcyon in the twelve months preceding the claim."] },
  { id: "t-changes", title: "Changes to these terms", summary: "We'll email you at least 30 days before any material change takes effect.", body: ["We may update these Terms from time to time. For material changes we will notify you by email or in-app at least 30 days in advance. Continued use after the effective date constitutes acceptance of the revised Terms.", "Questions about these Terms can be sent to legal@halcyon.app or by post to Halcyon Software B.V., Herengracht 420, 1017 BZ Amsterdam, the Netherlands."] },
]

export default function ContentLegalTerms() {
  const [plain, setPlain] = React.useState(true)

  return (
    <section className="bg-background px-4 py-16 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-6xl">
        <header className="border-b pb-10">
          <p className="text-sm font-medium text-muted-foreground">Legal</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Terms of Service</h1>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div><dt className="text-muted-foreground">Effective</dt><dd className="font-medium">1 December 2026</dd></div>
              <div><dt className="text-muted-foreground">Last updated</dt><dd className="font-medium">28 November 2026</dd></div>
              <div><dt className="text-muted-foreground">Version</dt><dd className="font-medium">4.1</dd></div>
            </dl>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onPress={() => { toast("Opening print preview"); setTimeout(() => window.print(), 50) }}><Printer />Print</Button>
              <Button variant="outline" size="sm" onPress={() => { toast("Save the terms as a PDF", { description: "Choose “Save as PDF” as the destination in the print dialog." }); setTimeout(() => window.print(), 50) }}><Download />PDF</Button>
            </div>
          </div>
        </header>

        <div className="mt-10 grid gap-12 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-2xl border bg-muted/30 p-4">
              <Switch isSelected={plain} onChange={setPlain} size="sm" labelPosition="start">
                <span className="flex items-center gap-1.5"><Sparkles className="size-3.5 text-primary" />Plain-English summaries</span>
              </Switch>
            </div>
            <TableOfContents
              items={SECTIONS.map((s, i) => ({ id: s.id, label: \`\${i + 1}. \${s.title}\` }))}
              title="Contents"
              offset={40}
              className="mt-6 hidden lg:block"
            />
          </aside>

          <div className="min-w-0 max-w-3xl">
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
              Thanks for using Halcyon. We've tried to keep these terms readable. Where the legal text gets dense, switch on summaries for the short version. The summaries aren't legally binding; the full text is.
            </p>
            {SECTIONS.map((s, i) => (
              <article key={s.id} className="mt-12 border-t pt-10 first-of-type:border-t-0">
                <h2 id={s.id} className="flex scroll-mt-10 items-baseline gap-3 text-2xl font-semibold tracking-tight">
                  <span className="font-mono text-sm font-normal text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                {plain ? (
                  <div className="mt-5 flex animate-fade-in gap-3 rounded-xl bg-primary/[0.05] px-4 py-3 text-sm ring-1 ring-primary/15">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p><span className="font-medium">In short: </span>{s.summary}</p>
                  </div>
                ) : null}
                {s.body.map((p, j) => (
                  <p key={j} className="mt-5 text-pretty text-[15px] leading-7 text-foreground/85">
                    <span className="mr-2 font-mono text-xs text-muted-foreground">{i + 1}.{j + 1}</span>
                    {p}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};