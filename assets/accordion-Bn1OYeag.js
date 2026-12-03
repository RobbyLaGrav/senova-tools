var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CreditCard, Lock, RefreshCcw } from "@/components/ui/icons"
import { Accordion, AccordionItem } from "@/components/ui/accordion"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Accordion",
  description: "Collapsible sections with smooth height animation in three styles (divided, bordered card, separated cards), single or multiple open.",
  category: "Layout",
  tags: ["accordion", "faq", "collapse", "expand", "disclosure", "sections"],
  agent: "Use for FAQs, settings groups and dense details. <Accordion variant allowsMultipleExpanded defaultExpandedKeys> > <AccordionItem id title subtitle icon>. icon='plus' on Accordion swaps the chevron for a plus. For one section use Collapsible; for switching views use Tabs.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-4xl items-start gap-8 @2xl:grid-cols-2">
      <div className="flex flex-col gap-8">
        <Accordion defaultExpandedKeys={["trial"]}>
          <AccordionItem id="trial" title="How long is the free trial?">
            14 days on any plan, no credit card required. You keep your data if you upgrade later.
          </AccordionItem>
          <AccordionItem id="seats" title="Can I change seats mid-cycle?">
            Yes. Added seats are prorated to the day; removed seats become credit on your next invoice.
          </AccordionItem>
          <AccordionItem id="export" title="Can I export my data?">
            Export everything as CSV or JSON at any time from Settings → Data. Exports include attachments.
          </AccordionItem>
        </Accordion>
        <Accordion variant="bordered" icon="plus" allowsMultipleExpanded defaultExpandedKeys={["sso"]}>
          <AccordionItem id="sso" title="Single sign-on">SAML and OIDC with Okta, Entra ID and Google Workspace. SCIM provisioning is included on Business.</AccordionItem>
          <AccordionItem id="audit" title="Audit logs">Every admin action is logged with actor, IP and timestamp, retained for 400 days.</AccordionItem>
        </Accordion>
      </div>
      <Accordion variant="separated" defaultExpandedKeys={["billing"]}>
        <AccordionItem id="billing" icon={<CreditCard />} title="Billing" subtitle="Visa ending 4242 · renews Jan 4">
          Invoices are emailed to finance@halcyon.io. Switch to annual billing to save 20%.
        </AccordionItem>
        <AccordionItem id="security" icon={<Lock />} title="Security" subtitle="2FA enforced for 24 members">
          Require hardware keys for admins and set session length from 1 hour to 30 days.
        </AccordionItem>
        <AccordionItem id="sync" icon={<RefreshCcw />} title="Sync" subtitle="Last synced 3 minutes ago">
          Salesforce and HubSpot sync every 5 minutes. Conflicts favour the most recent edit.
        </AccordionItem>
      </Accordion>
    </div>
  )
}
`;export{e as default};