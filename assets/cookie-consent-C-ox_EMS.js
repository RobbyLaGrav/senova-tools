var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink } from "react-aria-components"
import { Cookie, Settings2, ShieldCheck } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export interface CookieCategory {
  id: string
  label: string
  description: string
  /** Always on and not switchable (strictly necessary cookies). */
  required?: boolean
  /** Example services, shown under the description. */
  examples?: string[]
}

export type CookieConsentValue = Record<string, boolean>

export interface CookieConsentProps {
  categories?: CookieCategory[]
  /** Saved consent. When set, the banner stays hidden and only the "Cookie settings" button shows. */
  value?: CookieConsentValue | null
  defaultValue?: CookieConsentValue | null
  /** Called with every category's on/off state when someone chooses. Persist it and gate your scripts on it. */
  onConsentChange?: (consent: CookieConsentValue) => void
  /** Link to the full cookie policy. */
  policyHref?: string
  /** Called when the "Cookie policy" link is pressed (e.g. open the policy in a dialog). */
  onPolicyPress?: () => void
  /** "fixed" pins to the viewport bottom (default); "absolute" sits inside the nearest positioned parent. */
  strategy?: "fixed" | "absolute"
  /** Show a small button to reopen the preferences after a choice (consent must be as easy to withdraw as to give). Default true. */
  showSettingsButton?: boolean
  className?: string
}

/** A sensible default set: necessary (always on), functional, analytics and marketing. */
export const DEFAULT_COOKIE_CATEGORIES: CookieCategory[] = [
  { id: "necessary", label: "Strictly necessary", required: true, description: "Keep you signed in, remember your cart and protect forms from abuse. The site can't work without them.", examples: ["Session", "CSRF token", "Load balancer"] },
  { id: "functional", label: "Functional", description: "Remember choices like language, region and recently viewed services.", examples: ["Language", "Chat widget"] },
  { id: "analytics", label: "Analytics", description: "Count visits and see which pages are useful, using aggregated data we don't sell.", examples: ["Self-hosted analytics"] },
  { id: "marketing", label: "Marketing", description: "Measure ads and show relevant offers on other sites.", examples: ["Ad conversion pixel", "Retargeting"] },
]

const all = (cats: CookieCategory[], on: boolean) => Object.fromEntries(cats.map((c) => [c.id, c.required ? true : on]))

/**
 * A privacy-respecting cookie banner: Reject all and Accept all carry equal weight, nothing optional is on until
 * someone opts in, and Customise opens a dialog with a switch per category (necessary is always on). After a choice a
 * small "Cookie settings" button lets people change their mind. Persist \`onConsentChange\` and pass it back as \`value\`.
 */
export function CookieConsent({
  categories = DEFAULT_COOKIE_CATEGORIES,
  value,
  defaultValue = null,
  onConsentChange,
  policyHref = "#",
  onPolicyPress,
  strategy = "fixed",
  showSettingsButton = true,
  className,
}: CookieConsentProps) {
  const [inner, setInner] = React.useState<CookieConsentValue | null>(defaultValue)
  const consent = value === undefined ? inner : value
  const [prefsOpen, setPrefsOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<CookieConsentValue>(() => consent ?? all(categories, false))

  const save = (c: CookieConsentValue) => {
    if (value === undefined) setInner(c)
    onConsentChange?.(c)
    setPrefsOpen(false)
  }
  const openPrefs = () => {
    setDraft(consent ?? all(categories, false))
    setPrefsOpen(true)
  }
  const pos = strategy === "fixed" ? "fixed" : "absolute"

  return (
    <>
      {consent === null ? (
        <section
          aria-label="Cookie consent"
          className={cn(pos, "inset-x-3 bottom-3 z-40 mx-auto max-w-3xl rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl animate-slide-in-bottom @container/cookie sm:p-5", className)}
        >
          {/* The layout inside follows the banner's own width, so it also fits a narrow frame or side panel. */}
          <div className="flex flex-col gap-4 @xl/cookie:flex-row @xl/cookie:items-center">
            <div className="flex flex-1 gap-3">
              <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary @md/cookie:flex"><Cookie className="size-5" /></span>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold tracking-tight">We use cookies, with your permission</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Necessary cookies keep the site working. With your OK we'd also use analytics and marketing cookies. Nothing optional runs until you choose.{" "}
                  <AriaLink href={onPolicyPress ? undefined : policyHref} onPress={onPolicyPress} className="font-medium text-foreground underline underline-offset-2 outline-none data-[hovered]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">Cookie policy</AriaLink>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 @xl/cookie:flex-nowrap">
              <Button size="sm" variant="ghost" onPress={openPrefs}>Customise</Button>
              <Button size="sm" variant="outline" className="flex-1 @xl/cookie:flex-none" onPress={() => save(all(categories, false))}>Reject all</Button>
              <Button size="sm" variant="outline" className="flex-1 @xl/cookie:flex-none" onPress={() => save(all(categories, true))}>Accept all</Button>
            </div>
          </div>
        </section>
      ) : showSettingsButton ? (
        <AriaButton
          onPress={openPrefs}
          aria-label="Cookie settings"
          className={cn(
            pos,
            "bottom-3 left-3 z-40 inline-flex h-9 cursor-default items-center gap-1.5 rounded-full border bg-popover px-3 text-xs font-medium text-muted-foreground shadow-md outline-none animate-fade-in",
            "transition-colors data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          )}
        >
          <Cookie className="size-4" /> Cookie settings
        </AriaButton>
      ) : null}

      <DialogContent isOpen={prefsOpen} onOpenChange={setPrefsOpen} size="md" aria-label="Cookie preferences">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Settings2 className="size-5 text-muted-foreground" />Cookie preferences</DialogTitle>
          <DialogDescription>Choose which cookies we may use. You can change this any time from Cookie settings.</DialogDescription>
        </DialogHeader>
        <ul className="-mx-6 max-h-[50vh] divide-y overflow-y-auto border-y">
          {categories.map((c) => (
            <li key={c.id} className="flex flex-col gap-1.5 px-6 py-3.5">
              <Switch
                labelPosition="start"
                isSelected={c.required ? true : !!draft[c.id]}
                isDisabled={c.required}
                onChange={(on) => setDraft((d) => ({ ...d, [c.id]: on }))}
                className="[&_[data-disabled]]:opacity-100"
              >
                <span className="flex items-center gap-2">
                  {c.label}
                  {c.required ? <Badge size="sm" variant="success"><ShieldCheck />Always on</Badge> : null}
                </span>
              </Switch>
              <p className="pr-14 text-xs leading-relaxed text-muted-foreground">{c.description}</p>
              {c.examples?.length ? (
                <div className="flex flex-wrap gap-1">
                  {c.examples.map((e) => <span key={e} className="rounded bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground">{e}</span>)}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        <DialogFooter className="sm:justify-between">
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onPress={() => save(all(categories, false))}>Reject all</Button>
            <Button size="sm" variant="outline" onPress={() => save(all(categories, true))}>Accept all</Button>
          </div>
          <Button size="sm" onPress={() => save({ ...draft, ...Object.fromEntries(categories.filter((c) => c.required).map((c) => [c.id, true])) })}>Save preferences</Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
`;export{e as default};