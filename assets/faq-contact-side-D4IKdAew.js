var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from "react-aria-components"
import { Clock, Mail, MessageSquare, Minus, Plus } from "@/components/ui/icons"
import { AvatarGroup } from "@/components/ui/avatar"
import { Button, LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "FAQ: with contact card",
  description: "An accordion FAQ beside a sticky support card showing the team, live response time, and chat or email actions.",
  category: "Marketing",
  tags: ["faq", "contact", "support", "accordion", "help"],
  agent: "Use at the bottom of product or pricing pages. Edit FAQS and TEAM; wire the chat/email buttons to your support tool.",
  height: 810,
} satisfies Meta

const FAQS = [
  { q: "Do I need to install anything on my servers?", a: "No agents, ever. Keystone connects to AWS, GCP and Azure with read-only roles and starts mapping your infrastructure in under five minutes." },
  { q: "How is pricing calculated?", a: "By the number of cloud resources we monitor, billed monthly. Ephemeral resources that live under an hour are free." },
  { q: "Can Keystone fix misconfigurations automatically?", a: "Yes, if you allow it. Auto-remediation opens a pull request against your Terraform or applies a fix directly, with approvals routed to Slack." },
  { q: "Which compliance frameworks do you map to?", a: "SOC 2, ISO 27001, HIPAA, PCI DSS, CIS benchmarks and NIST 800-53 out of the box. Custom frameworks are available on Enterprise." },
  { q: "Where is my data stored?", a: "In the region you choose: US, EU (Frankfurt) or Australia. We only store resource metadata, never your application data." },
]

const TEAM = [{ name: "Rhea Kapoor" }, { name: "Diego Alvarez" }, { name: "Femi Adeyemi" }, { name: "Lin Zhou" }]

export default function FaqContactSide() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div>
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Frequently asked</h2>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">The essentials on how Keystone keeps your cloud secure and compliant.</p>
          <DisclosureGroup defaultExpandedKeys={["0"]} className="mt-10">
            {FAQS.map((f, i) => (
              <Disclosure key={f.q} id={String(i)} className="group border-b first:border-t">
                <Heading>
                  <AriaButton slot="trigger" className="flex w-full items-start gap-4 py-5 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                    <span className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 text-lg font-medium tracking-tight">{f.q}</span>
                    <Plus className="mt-1 size-4 shrink-0 group-data-[expanded]:hidden" />
                    <Minus className="mt-1 hidden size-4 shrink-0 text-primary group-data-[expanded]:block" />
                  </AriaButton>
                </Heading>
                <DisclosurePanel>
                  <p className="pb-6 pl-9 pr-8 leading-relaxed text-muted-foreground">{f.a}</p>
                </DisclosurePanel>
              </Disclosure>
            ))}
          </DisclosureGroup>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
            <div className="relative bg-gradient-to-br from-primary/10 to-brand-to/10 p-6">
              <AvatarGroup people={TEAM} max={4} size="md" />
              <h3 className="mt-5 text-xl font-semibold tracking-tight">Still have questions?</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">Talk to a cloud security engineer, not a chatbot.</p>
              <p className="mt-4 flex items-center gap-2 text-sm">
                <span className="relative flex size-2"><span className="absolute inset-0 animate-ping-slow rounded-full bg-success" /><span className="relative size-2 rounded-full bg-success" /></span>
                <span className="font-medium">Online now</span>
                <span className="flex items-center gap-1 text-muted-foreground"><Clock className="size-3.5" /> replies in ~3 min</span>
              </p>
            </div>
            <div className="grid gap-2 p-4">
              <Button className="w-full"><MessageSquare /> Start a chat</Button>
              <LinkButton href="#" onPress={() => { navigator.clipboard?.writeText("support@keystone.dev").catch(() => {}); toast.success("Email address copied", { description: "support@keystone.dev" }) }} variant="outline" className="w-full"><Mail /> support@keystone.dev</LinkButton>
            </div>
          </div>
        </aside>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};