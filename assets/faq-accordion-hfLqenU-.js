var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "FAQ: accordion",
  description: "A centered, single-column FAQ of rounded accordion cards; the open card lifts onto a raised surface with a rotating chevron.",
  category: "Marketing",
  tags: ["faq", "accordion", "questions", "disclosure", "help"],
  agent: "Use on landing and pricing pages. Edit FAQS. Built on React Aria DisclosureGroup (one open at a time; set allowsMultipleExpanded to change).",
  height: 1020,
} satisfies Meta

const FAQS = [
  { q: "Can Harbor see my passwords?", a: "No. Your vault is encrypted on your device with a key derived from your master password before anything is synced. We never receive your master password or the key, so we couldn't read your data even if we were compelled to." },
  { q: "What happens if I forget my master password?", a: "During setup you create an Emergency Kit with a recovery code. Use it to regain access on any device. You can also nominate up to three trusted contacts who can approve a recovery after a waiting period you choose." },
  { q: "Does Harbor work with passkeys?", a: "Yes. Harbor stores and syncs passkeys across macOS, Windows, iOS, Android and every major browser, so you can sign in to sites that support passkeys with Face ID, Touch ID or Windows Hello." },
  { q: "Can I import from my current password manager?", a: "Import directly from 1Password, Bitwarden, LastPass, Dashlane, Chrome, Safari and Firefox, or any CSV. Most imports take less than a minute and keep folders and tags intact." },
  { q: "How does family sharing work?", a: "Family plans include up to 6 people, each with a private vault, plus shared vaults for things like streaming accounts and the Wi-Fi password. Admins can recover locked-out members." },
  { q: "Has Harbor been independently audited?", a: "Every year. Our latest audits by Cure53 and Trail of Bits are published in full on our security page, along with our bug bounty results." },
]

export default function FaqAccordion() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Questions, answered</h2>
          <p className="mt-4 text-lg text-muted-foreground">Everything you need to know about keeping your digital life safe with Harbor.</p>
        </div>

        <DisclosureGroup defaultExpandedKeys={["0"]} className="mt-12 space-y-3">
          {FAQS.map((f, i) => (
            <Disclosure
              key={f.q}
              id={String(i)}
              className="group rounded-2xl border bg-muted/30 transition-[background-color,box-shadow] duration-200 data-[expanded]:bg-card data-[expanded]:shadow-md"
            >
              <Heading>
                <AriaButton slot="trigger" className="flex w-full items-center justify-between gap-6 rounded-2xl px-5 py-4 text-left font-medium outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring sm:px-6 sm:py-5">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border bg-background transition-transform duration-300 ease-out-expo group-data-[expanded]:rotate-180 group-data-[expanded]:border-primary/30 group-data-[expanded]:text-primary">
                    <ChevronDown className="size-4" />
                  </span>
                </AriaButton>
              </Heading>
              <DisclosurePanel>
                <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted-foreground sm:px-6 sm:pr-16">{f.a}</p>
              </DisclosurePanel>
            </Disclosure>
          ))}
        </DisclosureGroup>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Still curious? <LinkButton href="#" variant="link" className="text-sm">Read our security whitepaper</LinkButton>
        </p>
      </div>
    </section>
  )
}
`;export{e as default};