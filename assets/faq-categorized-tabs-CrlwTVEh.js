var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel, Heading, Tab, TabList, TabPanel, Tabs } from "react-aria-components"
import { ChevronRight, CreditCard, Package, RotateCcw, Truck } from "@/components/ui/icons"
import { type Icon as LucideIcon } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "FAQ: categorized tabs",
  description: "FAQ grouped by topic: a vertical tab rail with icons and counts on the left, and an accordion for the selected category on the right.",
  category: "Marketing",
  tags: ["faq", "tabs", "categories", "help center", "accordion", "ecommerce"],
  agent: "Use for larger FAQs on e-commerce/support pages. Edit CATEGORIES. Tabs become a horizontal scroller on small screens; both Tabs and Disclosure are React Aria.",
  height: 750,
} satisfies Meta

const CATEGORIES: { id: string; label: string; icon: LucideIcon; items: { q: string; a: string }[] }[] = [
  {
    id: "shipping", label: "Shipping", icon: Truck, items: [
      { q: "How long does delivery take?", a: "UK orders arrive in 1-2 working days, EU in 3-5 and the rest of the world in 5-10. You'll get a tracking link the moment your parcel leaves our studio." },
      { q: "Do you ship internationally?", a: "We ship to 64 countries. Duties and taxes are calculated at checkout so there are no surprise fees on delivery." },
      { q: "Is shipping free?", a: "Free on UK orders over £50 and international orders over £120. Otherwise it's a flat £4.95 (UK) or calculated at checkout." },
    ],
  },
  {
    id: "orders", label: "Orders", icon: Package, items: [
      { q: "Can I change or cancel my order?", a: "You can edit or cancel within 2 hours of ordering from your account page. After that it's already being packed, but you can return it." },
      { q: "Do you offer gift wrapping?", a: "Every Parcel & Pine order ships in recyclable gift-ready packaging. Add a handwritten note for free at checkout." },
    ],
  },
  {
    id: "returns", label: "Returns", icon: RotateCcw, items: [
      { q: "What's your returns policy?", a: "Return anything unused within 60 days for a full refund. Print a prepaid label from your account and drop it at any post office." },
      { q: "When will I get my refund?", a: "Refunds are issued within 2 working days of the return arriving, back to your original payment method." },
      { q: "Can I exchange for a different size?", a: "Yes, choose 'exchange' when you start a return and we'll ship the new size as soon as your return is scanned." },
    ],
  },
  {
    id: "payment", label: "Payment", icon: CreditCard, items: [
      { q: "Which payment methods do you accept?", a: "All major cards, Apple Pay, Google Pay, PayPal, Klarna and Clearpay." },
      { q: "Is it safe to pay on your site?", a: "Payments are processed by Stripe and we never see or store your card details." },
    ],
  },
]

export default function FaqCategorizedTabs() {
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="max-w-xl">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Help & FAQ</h2>
          <p className="mt-4 text-lg text-muted-foreground">Quick answers about orders, delivery and returns at Parcel & Pine.</p>
        </div>

        <Tabs orientation="vertical" defaultSelectedKey="shipping" className="mt-12 flex flex-col gap-8 md:flex-row md:gap-12">
          <div className="md:w-56 md:shrink-0">
          <TabList aria-label="FAQ categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
            {CATEGORIES.map(({ id, label, icon: Icon, items }) => (
              <Tab
                key={id}
                id={id}
                className="group flex shrink-0 cursor-default items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors data-[hovered]:bg-muted/60 data-[hovered]:text-foreground data-[selected]:border-border data-[selected]:bg-card data-[selected]:text-foreground data-[selected]:shadow-sm data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
              >
                <span className="grid size-7 place-items-center rounded-lg bg-muted transition-colors group-data-[selected]:bg-primary/10 group-data-[selected]:text-primary"><Icon className="size-4" /></span>
                {label}
                <span className="ml-auto pl-2 text-xs tabular-nums text-muted-foreground">{items.length}</span>
              </Tab>
            ))}
          </TabList>
          <div className="mt-8 hidden rounded-2xl bg-muted/60 p-4 md:block">
            <p className="text-sm font-medium">Can't find an answer?</p>
            <p className="mt-1 text-xs text-muted-foreground">Our team replies within an hour, 8am-8pm GMT.</p>
            <a href="#" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">Message us <ChevronRight className="size-3.5" /></a>
          </div>
          </div>

          {CATEGORIES.map((c) => (
            <TabPanel key={c.id} id={c.id} className="min-w-0 flex-1 outline-none data-[entering]:animate-fade-in">
              <h3 className="text-sm font-medium text-muted-foreground">{c.label}</h3>
              <DisclosureGroup defaultExpandedKeys={["0"]} className="mt-3 divide-y border-y">
                {c.items.map((f, i) => (
                  <Disclosure key={f.q} id={String(i)} className="group">
                    <Heading>
                      <AriaButton slot="trigger" className="flex w-full items-center gap-3 py-5 text-left font-medium outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[expanded]:rotate-90 group-data-[expanded]:text-primary" />
                        {f.q}
                      </AriaButton>
                    </Heading>
                    <DisclosurePanel>
                      <p className="pb-5 pl-7 text-[15px] leading-relaxed text-muted-foreground">{f.a}</p>
                    </DisclosurePanel>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </TabPanel>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
`;export{e as default};