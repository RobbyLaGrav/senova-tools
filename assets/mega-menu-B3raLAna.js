var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { BarChart3, BookOpen, Boxes, Building2, Code2, GraduationCap, LifeBuoy, Megaphone, Newspaper, Rocket, ShieldCheck, Workflow, Zap } from "@/components/ui/icons"
import { MegaMenu, MegaMenuFeatured, MegaMenuFooter, MegaMenuGrid, MegaMenuItem, MegaMenuLink, MegaMenuPanelLink, MegaMenuSection } from "@/components/ui/mega-menu"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mega Menu",
  description: "Site navigation with rich dropdown panels: icon links with descriptions, sections and a featured card, fully keyboard accessible.",
  category: "Navigation",
  tags: ["mega menu", "navigation menu", "dropdown", "header", "marketing nav", "flyout"],
  agent: "Use in marketing headers with many destinations. <MegaMenu> > <MegaMenuItem label width> containing <MegaMenuGrid columns> with <MegaMenuSection title> > <MegaMenuPanelLink href icon title description> and an optional <MegaMenuFeatured>; <MegaMenuFooter> for secondary links. Use <MegaMenuLink> for plain top-level links. Pass it to Navbar via \`nav\`.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <div className="flex min-h-14 flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border bg-background px-4 py-2 shadow-xs @xl:flex-nowrap @xl:py-0">
        <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background"><Boxes className="size-4" /></span>
          Northwind
        </span>
        <MegaMenu className="order-last -mx-2 w-full @xl:order-none @xl:mx-0 @xl:w-auto [&>ul]:flex-wrap">
          <MegaMenuItem label="Product" width="xl">
            <MegaMenuGrid columns={3}>
              <MegaMenuSection title="Platform">
                <MegaMenuPanelLink href="#analytics" icon={<BarChart3 />} title="Analytics" description="Dashboards your whole team understands." />
                <MegaMenuPanelLink href="#automations" icon={<Workflow />} title="Automations" description="Trigger workflows from any event." badge="New" />
                <MegaMenuPanelLink href="#security" icon={<ShieldCheck />} title="Security" description="SSO, audit logs and SOC 2 Type II." />
              </MegaMenuSection>
              <MegaMenuSection title="Developers">
                <MegaMenuPanelLink href="#api" icon={<Code2 />} title="API reference" description="REST and GraphQL with typed SDKs." />
                <MegaMenuPanelLink href="#edge" icon={<Zap />} title="Edge functions" description="Run logic in 30+ regions." />
                <MegaMenuPanelLink href="#launch" icon={<Rocket />} title="Launch week" description="Everything we shipped in May." />
              </MegaMenuSection>
              <MegaMenuFeatured
                href="#case-study"
                eyebrow="Case study"
                title="How Fieldnote cut reporting time by 70%"
                description="A 40-person ops team replaced six spreadsheets with one live dashboard."
                visual={
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-from to-brand-to">
                    <div className="absolute inset-x-5 bottom-0 top-5 rounded-t-lg bg-background/90 p-3 shadow-lg">
                      <div className="flex h-full items-end gap-1.5">
                        {[40, 65, 50, 80, 70, 95, 85].map((h, i) => <div key={i} className="flex-1 rounded-sm bg-primary/70" style={{ height: \`\${h}%\` }} />)}
                      </div>
                    </div>
                  </div>
                }
              />
            </MegaMenuGrid>
            <MegaMenuFooter>
              <a href="#sales" className="font-medium text-foreground hover:underline">Contact sales</a>
              <a href="#changelog" className="text-muted-foreground hover:text-foreground">Changelog</a>
              <a href="#status" className="text-muted-foreground hover:text-foreground">Status · All systems normal</a>
            </MegaMenuFooter>
          </MegaMenuItem>
          <MegaMenuItem label="Resources" width="md">
            <MegaMenuGrid columns={2}>
              <MegaMenuSection>
                <MegaMenuPanelLink href="#docs" icon={<BookOpen />} title="Documentation" description="Guides and references." />
                <MegaMenuPanelLink href="#academy" icon={<GraduationCap />} title="Academy" description="Free video courses." />
                <MegaMenuPanelLink href="#support" icon={<LifeBuoy />} title="Support" description="We reply in under 2 hours." />
              </MegaMenuSection>
              <MegaMenuSection>
                <MegaMenuPanelLink href="#blog" icon={<Newspaper />} title="Blog" description="Product and engineering notes." />
                <MegaMenuPanelLink href="#customers" icon={<Building2 />} title="Customers" description="Stories from 4,000+ teams." />
                <MegaMenuPanelLink href="#events" icon={<Megaphone />} title="Events" description="Meetups and webinars." />
              </MegaMenuSection>
            </MegaMenuGrid>
          </MegaMenuItem>
          <MegaMenuLink href="#pricing">Pricing</MegaMenuLink>
          <MegaMenuLink href="#enterprise">Enterprise</MegaMenuLink>
        </MegaMenu>
        <Button size="sm" className="ml-auto">Book a demo</Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">Open “Product” or “Resources” with a click, Enter or ↓. Escape closes.</p>
    </div>
  )
}
`;export{e as default};