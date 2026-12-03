var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { flushSync } from "react-dom"
import { UNSAFE_PortalProvider } from "react-aria"
import {
  Building2, Calendar, Droplets, Eye, FileText, Mail, Package, Plus, Save, Send, Sparkles, Trash2, Users, X,
} from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Select, SelectItem } from "@/components/ui/select"
import { NumberField } from "@/components/ui/number-field"
import { TextField } from "@/components/ui/text-field"
import { CheckboxCard, CheckboxCards } from "@/components/ui/checkbox-cards"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { DialogContent } from "@/components/ui/dialog"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { BreadcrumbItem, BreadcrumbList } from "@/components/ui/breadcrumbs"
import { RecordHeader, onPhotoButton } from "@/components/ui/record-header"
import { AutosaveIndicator, useAutosave } from "@/components/ui/autosave-indicator"
import { ProvenanceTag } from "@/components/ui/provenance-tag"
import type { FieldChange } from "@/components/ui/change-preview"
import {
  SuggestionActions, SuggestionBody, SuggestionCard, SuggestionChanges, SuggestionContent, SuggestionEvidence, SuggestionEvidenceItem,
  SuggestionFooter, SuggestionHeader, SuggestionTitle,
} from "@/components/ui/suggestion-card"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "CRM: Daylight estimate builder",
  description: "A cleaning estimate for one building in the Daylight theme: photo-led area rows with frequency, square footage and a computed monthly price, add-ons as checkbox cards, a live total with agreement discount and tax, an assistant suggestion (add the gym deep clean last year's walkthrough asked for) with the total change previewed and undo, autosave and a send dialog with an email preview.",
  category: "CRM",
  tags: ["crm", "estimate", "quote", "proposal", "pricing", "line items", "cleaning", "assistant", "photography", "daylight"],
  agent: "Use as the estimate or quote builder of a service business. data-theme=\\"daylight\\" is set on the root; photos load from /photos/daylight/<name>.jpg (copy public/photos/daylight and keep CREDITS.md). Replace AREAS (sq ft, rate per sq ft per visit, frequency), ADD_ONS, TERMS and TAX_RATE with your pricing: every price, the header sentence and the totals are derived from them. The assistant card is one concrete proposal (the quoted walkthrough note, the exact change to the first invoice) with Accept (Enter) / Not now (Esc) and a toast with Undo. Wire the autosave \`save\` and the send dialog to your API.",
  height: 1180,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const TAX_RATE = 0.0825
const CLIENT = { company: "Brightline Property", building: "Riverside Commons", address: "2400 Riverside Dr, Austin", contact: "Sofia Marin", email: "sofia@brightlineprop.com", start: "Mon, Dec 8" }

type Freq = "nightly" | "weeknights" | "3x" | "weekly" | "biweekly" | "monthly" | "quarterly"
/** Visits per month for each frequency. */
const FREQS: { id: Freq; label: string; visits: number }[] = [
  { id: "nightly", label: "Nightly", visits: 30.4 },
  { id: "weeknights", label: "Mon–Fri", visits: 21.7 },
  { id: "3x", label: "3× a week", visits: 13 },
  { id: "weekly", label: "Weekly", visits: 4.33 },
  { id: "biweekly", label: "Every 2 weeks", visits: 2.17 },
  { id: "monthly", label: "Monthly", visits: 1 },
  { id: "quarterly", label: "Quarterly", visits: 1 / 3 },
]

type Area = { id: string; name: string; note: string; photo?: string; tile?: string; sqft: number; rate: number; freq: Freq }
const AREAS: Area[] = [
  { id: "lobby", name: "Lobby & entrance", note: "Glass doors, mail wall, seating", photo: "brightline", sqft: 2400, rate: 0.032, freq: "weeknights" },
  { id: "gym", name: "Fitness center", note: "Rubber floor, mirrors, 14 machines", photo: "halcyon", sqft: 1800, rate: 0.04, freq: "3x" },
  { id: "f2", name: "Floor 2 common areas", note: "Corridors, elevator lobby, trash room", tile: "2", sqft: 3200, rate: 0.022, freq: "3x" },
  { id: "f3", name: "Floor 3 common areas", note: "Corridors, elevator lobby, trash room", tile: "3", sqft: 3200, rate: 0.022, freq: "3x" },
  { id: "f4", name: "Floor 4 common areas", note: "Corridors, rooftop lounge, trash room", tile: "4", sqft: 3600, rate: 0.022, freq: "3x" },
  { id: "windows", name: "Exterior windows", note: "Street-facing glass, floors 1–4", photo: "harbor", sqft: 6500, rate: 0.09, freq: "quarterly" },
]
/** Areas you can add from the menu. */
const EXTRA_AREAS: Area[] = [
  { id: "mail", name: "Package room", note: "Shelving, floor, lockers wiped", tile: "P", sqft: 420, rate: 0.035, freq: "weekly" },
  { id: "garage", name: "Garage stairwells", note: "Two stair cores, levels P1–P2", tile: "G", sqft: 1400, rate: 0.025, freq: "weekly" },
  { id: "pool", name: "Pool deck", note: "Seasonal, April to October", tile: "D", sqft: 2200, rate: 0.03, freq: "weekly" },
]

type AddOn = { id: string; title: string; description: string; price: number; per: "month" | "once"; icon: React.ReactNode }
const ADD_ONS: AddOn[] = [
  { id: "porter", title: "Day porter", description: "4 hours on weekdays: lobby touch-ups, spills, trash runs.", price: 1380, per: "month", icon: <Users /> },
  { id: "supplies", title: "Restroom supplies", description: "Paper, soap and liners restocked on every visit.", price: 210, per: "month", icon: <Package /> },
  { id: "carpet", title: "Carpet extraction", description: "Corridor carpets, every quarter, billed monthly.", price: 165, per: "month", icon: <Droplets /> },
  { id: "wash", title: "Entry pressure wash", description: "Front walk, entry steps and the bike rack area.", price: 350, per: "once", icon: <Sparkles /> },
]

const TERMS = [
  { id: "m2m", label: "Month to month", discount: 0 },
  { id: "12", label: "12-month agreement", discount: 0.05 },
  { id: "24", label: "24-month agreement", discount: 0.08 },
] as const
type TermId = (typeof TERMS)[number]["id"]

type OneTime = { id: string; name: string; note: string; price: number; byAssistant?: boolean }
const GYM_DEEP_CLEAN: OneTime = { id: "gym-deep", name: "Gym deep clean", note: "Before the first regular visit: degrease mats, descale mirrors, sanitise machines", price: 480, byAssistant: true }

/* ---------------------------------------------------------------- helpers */

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
const whole = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
const round2 = (n: number) => Math.round(n * 100) / 100
const freqOf = (f: Freq) => FREQS.find((x) => x.id === f)!
const perVisit = (a: Area) => round2(a.sqft * a.rate)
const monthly = (a: Area) => Math.round(a.sqft * a.rate * freqOf(a.freq).visits)

function totalsOf(areas: Area[], addOns: string[], oneTime: OneTime[], term: TermId) {
  const chosen = ADD_ONS.filter((a) => addOns.includes(a.id))
  const areasSum = areas.reduce((s, a) => s + monthly(a), 0)
  const addOnMonthly = chosen.filter((a) => a.per === "month").reduce((s, a) => s + a.price, 0)
  const recurring = areasSum + addOnMonthly
  const pct = TERMS.find((t) => t.id === term)!.discount
  const discount = round2(recurring * pct)
  const once = oneTime.reduce((s, l) => s + l.price, 0) + chosen.filter((a) => a.per === "once").reduce((s, a) => s + a.price, 0)
  const taxable = recurring - discount + once
  const tax = round2(taxable * TAX_RATE)
  return { areasSum, addOnMonthly, recurring, pct, discount, once, tax, first: round2(taxable + tax), monthlyAfter: round2((recurring - discount) * (1 + TAX_RATE)) }
}

/** Animate a state change with the View Transitions API where supported. */
function transition(update: () => void) {
  type VT = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT }
  // Toasts run their own view transitions; starting another while one is on screen would cut theirs short.
  const toastOnScreen = !!document.querySelector('[role="region"][aria-label*="notification"]')
  if (!doc.startViewTransition || toastOnScreen || matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
  const t = doc.startViewTransition(() => flushSync(update))
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {})
}

/* ---------------------------------------------------------------- parts */

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} loading="lazy" draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

function AreaThumb({ area }: { area: Area }) {
  if (area.photo) return <Photo name={area.photo} className="size-12 shrink-0 rounded-[10px]" />
  return <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-[10px] border bg-muted/60 font-display text-lg text-foreground/70">{area.tile}</span>
}

/* ---------------------------------------------------------------- block */

type Draft = { areas: Area[]; addOns: string[]; oneTime: OneTime[]; term: TermId; validDays: number }

export default function CrmDaylightEstimate() {
  const [areas, setAreas] = React.useState(AREAS)
  const [addOns, setAddOns] = React.useState<string[]>(["supplies"])
  const [oneTime, setOneTime] = React.useState<OneTime[]>([])
  const [term, setTerm] = React.useState<TermId>("12")
  const [flash, setFlash] = React.useState<string | null>(null)
  const [sendOpen, setSendOpen] = React.useState(false)
  const [sent, setSent] = React.useState<string | null>(null)
  const portal = React.useRef<HTMLDivElement>(null)

  const t = totalsOf(areas, addOns, oneTime, term)
  const withGym = totalsOf(areas, addOns, [...oneTime, GYM_DEEP_CLEAN], term)
  const hasGym = oneTime.some((l) => l.id === GYM_DEEP_CLEAN.id)

  /* Autosave the draft: a fake 600 ms round trip. */
  const draft: Draft = React.useMemo(() => ({ areas, addOns, oneTime, term, validDays: 30 }), [areas, addOns, oneTime, term])
  const save = React.useCallback(() => new Promise((r) => setTimeout(r, 600)), [])
  const autosave = useAutosave(draft, save, { delay: 800 })
  const [initialSavedAt] = React.useState(() => Date.now() - 3 * 60_000)

  const highlight = (id: string) => { setFlash(id); window.setTimeout(() => setFlash((f) => (f === id ? null : f)), 1600) }
  const updateArea = (id: string, patch: Partial<Area>) => setAreas((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)))
  const removeArea = (area: Area) => {
    const before = areas
    transition(() => setAreas((list) => list.filter((a) => a.id !== area.id)))
    toast(\`\${area.name} removed\`, { description: \`\${whole(monthly(area))} a month off the estimate.\`, action: { label: "Undo", onAction: () => transition(() => setAreas(before)) } })
  }
  const addArea = (id: string) => {
    const preset = EXTRA_AREAS.find((a) => a.id === id)
    if (!preset) return
    transition(() => setAreas((list) => [...list, { ...preset }]))
    highlight(preset.id)
    toast.success(\`\${preset.name} added\`, { description: \`\${preset.sqft.toLocaleString("en-US")} sq ft, \${freqOf(preset.freq).label.toLowerCase()}. Adjust it below.\` })
  }
  const removeLine = (line: OneTime) => {
    const before = oneTime
    transition(() => setOneTime((list) => list.filter((l) => l.id !== line.id)))
    toast(\`\${line.name} removed\`, { action: { label: "Undo", onAction: () => transition(() => setOneTime(before)) } })
  }

  const acceptGym = () => {
    const before = oneTime
    transition(() => setOneTime((list) => [...list, GYM_DEEP_CLEAN]))
    highlight(GYM_DEEP_CLEAN.id)
    return () => transition(() => setOneTime(before))
  }

  const gymChanges: FieldChange[] = [
    { field: "One-time", to: \`Gym deep clean · \${whole(GYM_DEEP_CLEAN.price)}\` },
    { field: "First invoice", from: money(t.first), to: money(withGym.first), tone: "positive" },
  ]

  const saveDraft = () => {
    autosave.saveNow()
    toast.success("Draft saved", { description: "EST-1082 · only Northwind can see drafts until you send." })
  }
  const onSent = (to: string) => {
    setSendOpen(false)
    setSent(to)
    toast.success(\`Estimate sent to \${CLIENT.contact}\`, { description: \`\${to} · she can accept it from the client portal.\` })
  }

  const crumbs = (
    <BreadcrumbList aria-label="Breadcrumb">
      {["Estimates", CLIENT.company, "EST-1082"].map((c, i) => (
        <BreadcrumbItem key={c} id={c} linkProps={i < 2 ? { onPress: () => toast(\`Opening \${c}\`, { description: i === 0 ? "14 open estimates, 3 waiting on clients." : "14 buildings · Sofia Marin, operations director." }) } : undefined}>{c}</BreadcrumbItem>
      ))}
    </BreadcrumbList>
  )

  return (
    <UNSAFE_PortalProvider getContainer={() => portal.current}>
      <div data-theme="daylight" className="relative min-h-svh bg-background text-foreground">
        <div className="mx-auto max-w-[1180px] px-4 pb-20 pt-5 sm:px-6 lg:pt-7">
          <RecordHeader
            variant="photo"
            className="min-h-[248px] sm:min-h-[268px]"
            breadcrumb={
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {crumbs}
                <span className="ml-auto flex items-center gap-2 text-[13px]">
                  {sent ? <Badge variant="success" dot>Sent</Badge> : <Badge variant="outline">Draft</Badge>}
                  <AutosaveIndicator status={autosave.status} lastSavedAt={autosave.lastSavedAt ?? initialSavedAt} onRetry={autosave.retry} isDirty={autosave.isDirty} />
                </span>
              </div>
            }
            photo={{ src: daylightPhoto("brightline"), alt: "Riverside Commons at dusk", position: "50% 45%" }}
            kicker={\`\${CLIENT.company} · \${CLIENT.address}\`}
            title={\`\${CLIENT.building} cleaning estimate\`}
            facts={[
              { label: "Areas", value: \`\${areas.length}\` },
              { label: "Starts", value: CLIENT.start },
              { label: "Valid until", value: "Dec 29" },
              { label: "Prepared by", value: "Maya Chen", hideOnMobile: true },
            ]}
            actions={
              <>
                <Button variant="ghost" className={onPhotoButton.secondary} onPress={saveDraft}><Save className="size-4" /> Save draft</Button>
                <Button className={onPhotoButton.primary} onPress={() => setSendOpen(true)}><Send className="size-4" /> {sent ? "Send again" : "Send estimate"}</Button>
              </>
            }
          />

          <p className="mt-7 max-w-[720px] text-[15.5px] leading-relaxed text-foreground/70">
            <b className="font-semibold tabular-nums text-foreground">{money(t.monthlyAfter)}</b> a month for {areas.length} areas at Riverside Commons, starting {CLIENT.start}.
            {" "}{t.once ? <>The first invoice is <b className="font-semibold tabular-nums text-foreground">{money(t.first)}</b>, including {whole(t.once)} of one-time work.</> : <>{TERMS.find((x) => x.id === term)!.label}, tax included.</>}
          </p>

          {/* The assistant's proposal */}
          {!hasGym ? (
            <SuggestionCard className="mt-6" aria-label="Suggested line: gym deep clean" onAccept={acceptGym}
              acceptedMessage="Gym deep clean added" acceptedDescription={\`One-time \${whole(GYM_DEEP_CLEAN.price)} on the first invoice.\`}>
              <SuggestionContent media={<Photo name="halcyon" className="size-[72px] rounded-[10px]" />}>
                <SuggestionHeader noticedAt="09:20" />
                <SuggestionTitle>Last year's walkthrough says the gym needs a deep clean first</SuggestionTitle>
                <SuggestionBody>Regular 3× a week visits won't lift the build-up on the mats and mirrors. Add a one-time deep clean before the first visit?</SuggestionBody>
                <SuggestionEvidence>
                  <SuggestionEvidenceItem kind="quote" cite="Maya Chen · walkthrough notes, Riverside Commons, Dec 4, 2025">
                    Gym floor has a sticky film on the rubber mats and the mirrors are hazed. Needs a full deep clean before any regular schedule starts, or the crew spends the first month catching up.
                  </SuggestionEvidenceItem>
                  <SuggestionEvidenceItem kind="attachment" name="Riverside_walkthrough_2025.pdf" meta="6 photos" onPress={() => toast("Riverside_walkthrough_2025.pdf", { description: "9 pages · 6 photos of the gym, lobby and stairwells · Dec 4, 2025" })} />
                  <SuggestionEvidenceItem kind="note">{whole(GYM_DEEP_CLEAN.price)} is your standard price for a 1,500–2,000 sq ft gym, the same as Halcyon Coworking in October.</SuggestionEvidenceItem>
                </SuggestionEvidence>
              </SuggestionContent>
              <SuggestionFooter>
                <SuggestionChanges changes={gymChanges} summary={\`Monthly price stays \${money(t.monthlyAfter)}.\`} />
                <SuggestionActions acceptLabel="Add line" />
              </SuggestionFooter>
            </SuggestionCard>
          ) : null}

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-8">
              {/* Areas */}
              <section aria-labelledby="areas-h">
                <div className="flex items-center gap-3">
                  <h2 id="areas-h" className="text-[15px] font-semibold">Areas</h2>
                  <span className="text-xs tabular-nums text-muted-foreground">{areas.reduce((s, a) => s + (a.id === "windows" ? 0 : a.sqft), 0).toLocaleString("en-US")} sq ft of floor</span>
                  <MenuTrigger>
                    <Button variant="outline" size="sm" className="ml-auto"><Plus className="size-4" /> Add area</Button>
                    <MenuPopover placement="bottom end">
                      <Menu aria-label="Add an area" onAction={(k) => addArea(String(k))} disabledKeys={areas.map((a) => a.id)}>
                        {EXTRA_AREAS.map((a) => <MenuItem key={a.id} id={a.id} description={\`\${a.sqft.toLocaleString("en-US")} sq ft · \${a.note}\`}>{a.name}</MenuItem>)}
                      </Menu>
                    </MenuPopover>
                  </MenuTrigger>
                </div>
                <div className="mt-3 overflow-hidden rounded-2xl border bg-card">
                  <div className="hidden grid-cols-[minmax(0,1fr)_150px_128px_104px_32px] gap-3 border-b px-4 py-2 text-xs font-medium text-muted-foreground md:grid">
                    <span>Area</span><span>Frequency</span><span>Sq ft</span><span className="text-right">Per month</span><span />
                  </div>
                  <ul>
                    {areas.map((a) => (
                      <li key={a.id} style={{ viewTransitionName: \`est-\${a.id}\` }}
                        className={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 border-b px-4 py-3 transition-colors duration-700 last:border-0 md:grid-cols-[minmax(0,1fr)_150px_128px_104px_32px] md:items-center", flash === a.id && "bg-success/8")}>
                        <div className="flex min-w-0 items-center gap-3">
                          <AreaThumb area={a} />
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-semibold">{a.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{a.note}</p>
                          </div>
                        </div>
                        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-3 md:contents">
                          <Select aria-label={\`\${a.name} frequency\`} selectedKey={a.freq} onSelectionChange={(k) => k && updateArea(a.id, { freq: k as Freq })} className="min-w-0">
                            {FREQS.map((f) => <SelectItem key={f.id} id={f.id}>{f.label}</SelectItem>)}
                          </Select>
                          <NumberField aria-label={\`\${a.name} square feet\`} size="sm" variant="stacked" value={a.sqft} minValue={50} maxValue={50000} step={50}
                            onChange={(v) => !Number.isNaN(v) && updateArea(a.id, { sqft: v })} formatOptions={{ maximumFractionDigits: 0 }} className="min-w-0 [&_input]:pr-1" />
                          <div className="text-right leading-tight md:order-none">
                            <p className="text-[14px] font-semibold tabular-nums">{whole(monthly(a))}</p>
                            <p className="text-[11.5px] tabular-nums text-muted-foreground">{money(perVisit(a))}/visit</p>
                          </div>
                        </div>
                        <div className="row-start-1 col-start-2 self-start md:col-start-auto md:row-start-auto md:self-center">
                          <ConfirmPopover title={\`Remove \${a.name}?\`} description={\`\${whole(monthly(a))} a month comes off the estimate.\`} confirmLabel="Remove" onConfirm={() => removeArea(a)}>
                            <Button variant="ghost" size="icon-xs" aria-label={\`Remove \${a.name}\`}><Trash2 /></Button>
                          </ConfirmPopover>
                        </div>
                      </li>
                    ))}
                    {!areas.length ? <li className="px-4 py-8 text-center text-[13px] text-muted-foreground">No areas yet. Add one to start pricing.</li> : null}
                  </ul>
                </div>

                {oneTime.length ? (
                  <>
                    <h3 className="mt-6 text-[13px] font-semibold">One-time work</h3>
                    <ul className="mt-2 overflow-hidden rounded-2xl border bg-card">
                      {oneTime.map((l) => (
                        <li key={l.id} style={{ viewTransitionName: \`est-\${l.id}\` }} className={cn("flex items-center gap-3 border-b px-4 py-3 transition-colors duration-700 last:border-0", flash === l.id && "bg-success/8")}>
                          <Photo name="halcyon" className="size-12 shrink-0 rounded-[10px]" />
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-x-2 text-[13.5px] font-semibold">{l.name} {l.byAssistant ? <ProvenanceTag kind="assistant" name="Assistant" at="09:20" detail="From Maya's walkthrough notes, Dec 4, 2025" className="font-normal" /> : null}</p>
                            <p className="text-xs text-muted-foreground">{l.note}</p>
                          </div>
                          <p className="shrink-0 text-[14px] font-semibold tabular-nums">{whole(l.price)}</p>
                          <ConfirmPopover title={\`Remove \${l.name}?\`} confirmLabel="Remove" onConfirm={() => removeLine(l)}>
                            <Button variant="ghost" size="icon-xs" aria-label={\`Remove \${l.name}\`}><Trash2 /></Button>
                          </ConfirmPopover>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </section>

              {/* Add-ons */}
              <section aria-labelledby="addons-h">
                <h2 id="addons-h" className="text-[15px] font-semibold">Add-ons</h2>
                <p className="mt-0.5 text-[13px] text-muted-foreground">Sofia asked about a day porter on the Nov 18 call.</p>
                <CheckboxCards aria-label="Add-ons" columns={2} value={addOns} onChange={setAddOns} className="mt-2">
                  {ADD_ONS.map((a) => (
                    <CheckboxCard key={a.id} value={a.id} title={a.title} description={a.description} icon={a.icon}
                      footer={<span className="font-semibold tabular-nums">{whole(a.price)}<span className="font-normal text-muted-foreground"> {a.per === "month" ? "/ month" : "one-time"}</span></span>} />
                  ))}
                </CheckboxCards>
              </section>
            </div>

            {/* Totals */}
            <aside aria-label="Estimate total" className="rounded-2xl border bg-card lg:sticky lg:top-6">
              <div className="border-b px-5 py-4">
                <p className="text-[12.5px] text-muted-foreground">First invoice</p>
                <p className="mt-0.5 text-[30px] font-semibold leading-tight tracking-[-0.02em] tabular-nums">{money(t.first)}</p>
                <p className="text-[13px] tabular-nums text-foreground/70">then {money(t.monthlyAfter)} a month</p>
              </div>
              <div className="px-5 py-4">
                <Select label="Agreement" selectedKey={term} onSelectionChange={(k) => k && setTerm(k as TermId)}>
                  {TERMS.map((x) => <SelectItem key={x.id} id={x.id}>{x.discount ? \`\${x.label} · \${x.discount * 100}% off\` : x.label}</SelectItem>)}
                </Select>
                <dl className="mt-4 space-y-2 text-[13px]">
                  <Line label={\`Areas (\${areas.length})\`} value={money(t.areasSum)} />
                  {t.addOnMonthly ? <Line label="Monthly add-ons" value={money(t.addOnMonthly)} /> : null}
                  <Line label="Recurring subtotal" value={money(t.recurring)} strong />
                  {t.discount ? <Line label={\`Agreement discount (\${Math.round(t.pct * 100)}%)\`} value={\`−\${money(t.discount)}\`} tone="success" /> : null}
                  {t.once ? <Line label="One-time work" value={money(t.once)} /> : null}
                  <Line label="Sales tax (8.25%)" value={money(t.tax)} />
                </dl>
                <div className="mt-4 flex items-baseline justify-between border-t pt-3">
                  <span className="text-[13px] font-semibold">Total due Dec 8</span>
                  <span className="text-[17px] font-semibold tabular-nums">{money(t.first)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground">
                <Avatar name="Maya Chen" size="xs" />
                <span className="min-w-0 flex-1">Prepared by Maya Chen · priced at Northwind's 2026 rates</span>
              </div>
            </aside>
          </div>
        </div>

        {/* Phone: the total stays in reach */}
        <div className="sticky bottom-0 z-10 flex items-center gap-3 border-t bg-background/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[11.5px] text-muted-foreground">First invoice</p>
            <p className="text-[16px] font-semibold tabular-nums">{money(t.first)}</p>
          </div>
          <Button size="sm" onPress={() => setSendOpen(true)}><Send className="size-3.5" /> Send</Button>
        </div>

        <SendDialog isOpen={sendOpen} onClose={() => setSendOpen(false)} onSend={onSent} first={t.first} monthlyAfter={t.monthlyAfter} areas={areas.length} />
        <Toaster />
        <div ref={portal} />
      </div>
    </UNSAFE_PortalProvider>
  )
}

function Line({ label, value, strong, tone }: { label: string; value: string; strong?: boolean; tone?: "success" }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className={cn(strong ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</dt>
      <dd className={cn("tabular-nums", strong && "font-semibold", tone === "success" && "text-success")}>{value}</dd>
    </div>
  )
}

function SendDialog({ isOpen, onClose, onSend, first, monthlyAfter, areas }: { isOpen: boolean; onClose: () => void; onSend: (to: string) => void; first: number; monthlyAfter: number; areas: number }) {
  const [to, setTo] = React.useState(CLIENT.email)
  const [subject, setSubject] = React.useState(\`Your Riverside Commons cleaning estimate\`)
  const [message, setMessage] = React.useState(\`Hi Sofia,\\n\\nHere's the estimate we talked through on the walkthrough. It covers the lobby, gym, floors 2–4 and the exterior windows, starting Dec 8. You can accept it or ask for changes from your portal.\\n\\nMaya\`)
  const valid = /.+@.+\\..+/.test(to.trim()) && subject.trim().length > 0
  return (
    <DialogContent isOpen={isOpen} onOpenChange={(o) => { if (!o) onClose() }} aria-label="Send estimate" size="xl" hideClose className="max-h-[calc(100svh-2rem)] overflow-hidden">
      <div className="-m-6 flex max-h-[calc(100svh-2rem)] flex-col bg-popover text-foreground">
        <div className="flex items-center gap-2 border-b px-5 py-3.5">
          <h2 className="font-display text-xl">Send estimate</h2>
          <Button variant="ghost" size="icon-xs" aria-label="Close" className="ml-auto" onPress={onClose}><X /></Button>
        </div>
        <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-3 p-5">
            <TextField label="To" value={to} onChange={setTo} type="email" />
            <TextField label="Subject" value={subject} onChange={setSubject} />
            <TextField label="Message" multiline rows={7} value={message} onChange={setMessage} />
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><FileText className="size-3.5" /> EST-1082_Riverside_Commons.pdf is attached</p>
          </div>
          <div className="border-t bg-muted/50 p-5 md:border-l md:border-t-0">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Eye className="size-3.5" /> What Sofia sees</p>
            <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
              <div className="flex items-center gap-2 border-b px-4 py-2.5 text-xs text-muted-foreground">
                <Mail className="size-3.5" /><span className="truncate">Maya Chen &lt;maya@northwind.co&gt;</span>
              </div>
              <div className="px-4 py-3">
                <p className="text-[13.5px] font-semibold">{subject || "No subject"}</p>
                <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/75">{message}</p>
                <div className="mt-3 overflow-hidden rounded-lg border">
                  <Photo name="brightline" className="block h-20 w-full" />
                  <div className="px-3 py-2.5">
                    <p className="font-display text-[15px]">Riverside Commons</p>
                    <p className="text-xs text-muted-foreground">{areas} areas · starts {CLIENT.start}</p>
                    <div className="mt-2 flex items-baseline justify-between text-[12.5px]"><span className="text-muted-foreground">First invoice</span><span className="font-semibold tabular-nums">{money(first)}</span></div>
                    <div className="flex items-baseline justify-between text-[12.5px]"><span className="text-muted-foreground">Then monthly</span><span className="font-semibold tabular-nums">{money(monthlyAfter)}</span></div>
                    <span className="mt-2.5 flex h-8 items-center justify-center rounded-md bg-primary text-[12.5px] font-medium text-primary-foreground">Review and accept</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3">
          <span className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="size-3.5" /> Valid for 30 days <Building2 className="ml-1 size-3.5" /> Brightline</span>
          <Button variant="ghost" size="sm" onPress={onClose}>Cancel</Button>
          <Button size="sm" isDisabled={!valid} onPress={() => onSend(to.trim())}><Send className="size-3.5" /> Send estimate</Button>
        </div>
      </div>
    </DialogContent>
  )
}
`;export{e as default};