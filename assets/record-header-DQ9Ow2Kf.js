var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Avatar } from "@/components/ui/avatar"
import { BreadcrumbItem, BreadcrumbList } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Bell, BellRing, CalendarPlus, Copy, FileText, Mail, Pencil, Phone } from "@/components/ui/icons"
import { RecordHeader, onPhotoButton, type RecordHeaderMoreItem } from "@/components/ui/record-header"
import { ToggleButton } from "@/components/ui/toggle-button"
import { Toaster, toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Record Header",
  description: "The top of a record page: a photo cover with a bottom scrim or a plain header, kicker, display-face title, wrapping facts, primary and secondary actions with a More menu, a breadcrumb slot and a compact sticky bar that appears on scroll.",
  category: "Data Display",
  tags: ["record", "header", "profile", "account", "detail page", "crm", "hero", "cover photo", "sticky", "daylight"],
  agent: "Use at the top of a CRM or directory detail page (property, company, person). variant='photo' with photo={{ src, alt, position }} for places, 'plain' with media={<Avatar/>} for people, 'compact' for a sticky bar; pass revealAfter={ref to the full header} so it appears only after scrolling. kicker, title, facts=[{label, value}], actions (buttons; use onPhotoButton classes over a photo), moreItems + onMoreAction for the More menu, breadcrumb for the trail.",
} satisfies Meta

/** Public photo URL that respects the app's base path (same guard as the Daylight blocks). */
function photo(name: string) {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
  return \`\${base}photos/daylight/\${name}.jpg\`
}

const MORE: RecordHeaderMoreItem[] = [
  { id: "edit", label: "Edit details", icon: <Pencil /> },
  { id: "copy", label: "Copy link", icon: <Copy /> },
  { id: "export", label: "Export as PDF", icon: <FileText /> },
]

const moreToast = (record: string) => (id: string) => {
  if (id === "edit") toast(\`Editing \${record}\`, { description: "Changes save as you type." })
  if (id === "copy") toast.success("Link copied", { description: \`Anyone in Halcyon can open \${record}.\` })
  if (id === "export") toast.success(\`\${record}.pdf is ready\`, { description: "Saved to Downloads." })
}

function FollowToggle({ following, onChange, onPhoto, iconOnly }: { following: boolean; onChange: (v: boolean) => void; onPhoto?: boolean; iconOnly?: boolean }) {
  return (
    <ToggleButton
      variant="outline"
      size={iconOnly ? "icon" : "md"}
      isSelected={following}
      onChange={onChange}
      aria-label={iconOnly ? "Follow" : undefined}
      className={cn(onPhoto && onPhotoButton.secondary, !onPhoto && "data-[selected]:text-primary")}
    >
      {following ? <BellRing /> : <Bell />}
      {iconOnly ? null : <span className="max-sm:sr-only">{following ? "Following" : "Follow"}</span>}
    </ToggleButton>
  )
}

const ACTIVITY = [
  { when: "Nov 26", text: "Emailed about the Garden Court lobby before renewal." },
  { when: "Nov 21", text: "Approved the holiday schedule for both buildings." },
  { when: "Nov 8", text: "24-minute call with Jonah Okafor about Q1 pricing." },
  { when: "Oct 30", text: "Shared the Garden Court site survey." },
  { when: "Oct 14", text: "Signed the 2026 service agreement addendum." },
  { when: "Sep 29", text: "Requested a gym deep clean in North Tower." },
]

export default function Example() {
  const [followAccount, setFollowAccount] = React.useState(false)
  const [followPerson, setFollowPerson] = React.useState(true)
  const personRef = React.useRef<HTMLDivElement>(null)

  const follow = (name: string, set: (v: boolean) => void) => (v: boolean) => {
    set(v)
    toast(v ? \`Following \${name}\` : \`Unfollowed \${name}\`, { description: v ? "You'll get updates in your inbox." : "You won't get updates any more." })
  }

  const crumbs = (trail: string[]) => (
    <BreadcrumbList aria-label="Breadcrumb">
      {trail.map((t, i) => (
        <BreadcrumbItem key={t} id={t} linkProps={i < trail.length - 1 ? { onPress: () => toast(\`Opening \${t}\`) } : undefined}>
          {t}
        </BreadcrumbItem>
      ))}
    </BreadcrumbList>
  )

  const onFollowPerson = follow("Jamie Lee", setFollowPerson)

  return (
    <div className="flex w-full max-w-[880px] flex-col gap-10">
      <RecordHeader
        variant="photo"
        breadcrumb={crumbs(["Accounts", "Austin", "Oakridge Residences"])}
        photo={{ src: photo("oakridge"), alt: "Oakridge Residences, North Tower", position: "50% 38%" }}
        kicker="Apartments · 220 units"
        title="Oakridge Residences"
        facts={[
          { label: "Plan", value: "Weekly common areas" },
          { label: "Value", value: "$184,800 / yr" },
          { label: "Renews", value: "Dec 29" },
          { label: "Owner", value: "Jonah Okafor", hideOnMobile: true },
        ]}
        actions={
          <>
            <Button className={onPhotoButton.primary} onPress={() => toast.success("Visit logged", { description: "Oakridge Residences · today, 9:41" })}>
              <CalendarPlus /> Log a visit
            </Button>
            <FollowToggle onPhoto following={followAccount} onChange={follow("Oakridge Residences", setFollowAccount)} />
          </>
        }
        moreItems={MORE}
        onMoreAction={moreToast("Oakridge Residences")}
      />

      <div className="relative overflow-hidden rounded-2xl border bg-card">
        <div className="max-h-[400px] overflow-y-auto">
          <RecordHeader
            variant="compact"
            revealAfter={personRef}
            media={<Avatar name="Jamie Lee" size="sm" />}
            title="Jamie Lee"
            kicker="Property manager · Oakridge Residences"
            actions={
              <>
                <Button size="icon" variant="outline" aria-label="Email Jamie" onPress={() => toast.success("Draft opened", { description: "To: jamie.lee@oakridge-living.com" })}><Mail /></Button>
                <FollowToggle iconOnly following={followPerson} onChange={onFollowPerson} />
              </>
            }
            moreItems={MORE}
            onMoreAction={moreToast("Jamie Lee")}
          />
          <div className="p-4 sm:p-7">
            <div ref={personRef}>
              <RecordHeader
                breadcrumb={crumbs(["People", "Jamie Lee"])}
                media={<Avatar name="Jamie Lee" size="xl" status="online" />}
                kicker="Property manager · Oakridge Residences"
                title="Jamie Lee"
                facts={[
                  { label: "Email", value: "jamie.lee@oakridge-living.com" },
                  { label: "Phone", value: "(512) 555-0148" },
                  { label: "Location", value: "Austin, TX", hideOnMobile: true },
                  { label: "Last contact", value: <span className="text-warning">21 days ago</span> },
                ]}
                actions={
                  <>
                    <Button onPress={() => toast.success("Draft opened", { description: "To: jamie.lee@oakridge-living.com" })}><Mail /> Email</Button>
                    <Button variant="outline" onPress={() => toast("Calling (512) 555-0148…", { description: "From your Halcyon line" })}><Phone /> Call</Button>
                    <FollowToggle following={followPerson} onChange={onFollowPerson} />
                  </>
                }
                moreItems={MORE}
                onMoreAction={moreToast("Jamie Lee")}
              />
            </div>
            <h2 className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Recent activity</h2>
            <ol className="mt-3 space-y-0 border-l pl-5">
              {ACTIVITY.map((a) => (
                <li key={a.when} className="relative pb-5 text-sm last:pb-1">
                  <span aria-hidden className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-border ring-4 ring-card" />
                  <span className="block text-xs tabular-nums text-muted-foreground">{a.when}</span>
                  <span className="text-foreground/85">{a.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};