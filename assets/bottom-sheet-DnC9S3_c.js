var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Check, Leaf, SlidersHorizontal, Star } from "@/components/ui/icons"
import { BottomSheet, type BottomSheetDetent } from "@/components/ui/bottom-sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Bottom Sheet",
  description: "A draggable phone sheet with peek, half and full detents that snaps with velocity and drags down to dismiss; modal with a backdrop that dims as it rises, or non-modal over a map that stays usable. The handle cycles detents from the keyboard.",
  category: "Mobile",
  tags: ["mobile", "bottom sheet", "sheet", "drawer", "detents", "drag", "snap points", "map", "phone", "gesture", "non-modal"],
  agent: "Use for phone UIs: results over a map (modal={false}, isDismissable={false}) or a short task like Filters (modal). Props: \`detents\` ({ peek, half, full } as 0-1 fractions or px; pass only the ones you want), \`detent\`/\`onDetentChange\` (controlled), \`isOpen\`/\`onOpenChange\`, \`isDismissable\`, \`modal\`, \`contained\` (position inside the nearest positioned parent, e.g. a DeviceFrame screen, instead of the viewport), \`title\`, \`description\`, \`actions\`, \`footer\`. For desktop side panels use Sheet or PeekPanel; for a list of choices use ActionSheet.",
} satisfies Meta

type Cleaner = { id: string; name: string; rating: number; reviews: number; km: number; price: number; eta: string; eco: boolean; open: boolean; x: number; y: number; tone: string }

const CLEANERS: Cleaner[] = [
  { id: "bright", name: "Bright & Co.", rating: 4.9, reviews: 412, km: 0.4, price: 38, eta: "Today 2:00", eco: true, open: true, x: 58, y: 30, tone: "bg-chart-1/15 text-chart-1" },
  { id: "fresh", name: "Fresh Fold Laundry", rating: 4.7, reviews: 188, km: 0.7, price: 24, eta: "Today 4:30", eco: false, open: true, x: 26, y: 22, tone: "bg-chart-2/15 text-chart-2" },
  { id: "tidy", name: "Tidy Nest", rating: 4.8, reviews: 96, km: 1.1, price: 42, eta: "Tomorrow 9:00", eco: true, open: false, x: 74, y: 52, tone: "bg-chart-3/15 text-chart-3" },
  { id: "spark", name: "Sparkhouse Cleaning", rating: 4.5, reviews: 233, km: 1.4, price: 32, eta: "Today 5:00", eco: false, open: true, x: 36, y: 46, tone: "bg-chart-4/15 text-chart-4" },
  { id: "green", name: "Greenleaf Home Care", rating: 4.9, reviews: 57, km: 1.8, price: 45, eta: "Tomorrow 11:00", eco: true, open: true, x: 18, y: 62, tone: "bg-success/15 text-success" },
  { id: "maple", name: "Maple Street Maids", rating: 4.3, reviews: 141, km: 2.0, price: 29, eta: "Thu 10:00", eco: false, open: false, x: 82, y: 18, tone: "bg-chart-5/15 text-chart-5" },
]

type Filters = { openNow: boolean; eco: boolean; minRating: string; sort: string }
const NO_FILTERS: Filters = { openNow: false, eco: false, minRating: "any", sort: "distance" }

function apply(list: Cleaner[], f: Filters) {
  const min = f.minRating === "any" ? 0 : Number(f.minRating)
  return list
    .filter((c) => (!f.openNow || c.open) && (!f.eco || c.eco) && c.rating >= min)
    .sort((a, b) => (f.sort === "rating" ? b.rating - a.rating : f.sort === "price" ? a.price - b.price : a.km - b.km))
}
const activeCount = (f: Filters) => Number(f.openNow) + Number(f.eco) + Number(f.minRating !== "any")

/** A plain illustrated map: token-coloured grid, a river, a park and streets. No map library. */
function MapArea({ cleaners, selected, onSelect }: { cleaners: Cleaner[]; selected: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-muted">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] bg-[size:26px_26px] opacity-70" />
      <div aria-hidden className="absolute -left-10 top-[34%] h-10 w-[150%] -rotate-[18deg] bg-info/20" />
      <div aria-hidden className="absolute left-[8%] top-[52%] h-[16%] w-[34%] rounded-[40%] bg-success/20" />
      <div aria-hidden className="absolute inset-y-0 left-[46%] w-2.5 bg-background/90 shadow-xs" />
      <div aria-hidden className="absolute inset-x-0 top-[40%] h-2.5 bg-background/90 shadow-xs" />
      <div aria-hidden className="absolute -left-10 top-[16%] h-2 w-[150%] rotate-[24deg] bg-background/80" />
      <div aria-hidden className="absolute inset-y-0 left-[72%] w-1.5 bg-background/70" />
      <span aria-hidden className="absolute left-[9%] top-[58%] text-[9px] font-medium uppercase tracking-wider text-success/80">Dolores Park</span>
      {/* You are here */}
      <span aria-hidden className="absolute left-[47%] top-[41%] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-info shadow-md">
        <span className="absolute inset-0 animate-ping-slow rounded-full bg-info/50" />
      </span>
      <ul aria-label="Cleaners on the map">
        {cleaners.map((c) => (
          <li key={c.id} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: \`\${c.x}%\`, top: \`\${c.y + 6}%\` }}>
            <AriaButton
              onPress={() => onSelect(c.id)}
              aria-label={\`\${c.name}, \${c.rating} stars, \${c.km} km\`}
              aria-pressed={selected === c.id}
              className={cn(
                "flex cursor-default items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums shadow-md outline-none transition-[transform,background-color] duration-200 ease-out-expo",
                "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:scale-95",
                selected === c.id ? "z-10 scale-110 border-primary bg-primary text-primary-foreground" : "bg-background text-foreground data-[hovered]:scale-105",
              )}
            >
              <Star aria-hidden className="size-2.5 fill-current" />
              {c.rating}
            </AriaButton>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CleanerRow({ c, selected, requested, onSelect, onBook }: { c: Cleaner; selected: boolean; requested: boolean; onSelect: () => void; onBook: () => void }) {
  return (
    <li className={cn("flex items-center gap-3 rounded-xl p-2 transition-colors", selected && "bg-primary/8 ring-1 ring-primary/25")}>
      <AriaButton onPress={onSelect} aria-label={\`Show \${c.name} on the map\`} className="flex min-w-0 flex-1 cursor-default items-center gap-3 rounded-lg text-left outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
        <span aria-hidden className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-semibold", c.tone)}>
          {c.name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-[14px] font-semibold">{c.name}</span>
            {c.eco ? <Leaf aria-label="Eco products" className="size-3.5 shrink-0 text-success" /> : null}
          </span>
          <span className="flex items-center gap-1 whitespace-nowrap text-[12px] text-muted-foreground">
            <Star aria-hidden className="size-3 fill-warning text-warning" />
            <span className="tabular-nums text-foreground">{c.rating}</span>
            <span className="sr-only">stars from {c.reviews} reviews,</span>
            <span aria-hidden>·</span><span className="whitespace-nowrap tabular-nums">{c.km} km</span><span aria-hidden>·</span><span className="whitespace-nowrap tabular-nums">\${c.price}/h</span>
          </span>
          <span className={cn("block truncate text-[12px]", c.open ? "text-success" : "text-muted-foreground")}>{c.open ? \`Next: \${c.eta}\` : \`Closed · \${c.eta}\`}</span>
        </span>
      </AriaButton>
      <Button size="xs" variant={requested ? "soft" : "default"} onPress={onBook} aria-label={requested ? \`Cancel request to \${c.name}\` : \`Book \${c.name}\`} className="rounded-full px-3">
        {requested ? <><Check /> Sent</> : "Book"}
      </Button>
    </li>
  )
}

export default function Example() {
  const [detent, setDetent] = React.useState<BottomSheetDetent>("half")
  const [filters, setFilters] = React.useState<Filters>(NO_FILTERS)
  const [draft, setDraft] = React.useState<Filters>(NO_FILTERS)
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const [selected, setSelected] = React.useState<string | null>(null)
  const [requested, setRequested] = React.useState<Set<string>>(new Set())

  const results = apply(CLEANERS, filters)
  const ordered = selected ? [...results.filter((c) => c.id === selected), ...results.filter((c) => c.id !== selected)] : results
  const draftCount = apply(CLEANERS, draft).length
  const active = activeCount(filters)

  const select = (id: string) => {
    setSelected((s) => (s === id ? null : id))
    if (detent === "peek") setDetent("half")
  }
  const openFilters = () => {
    setDraft(filters)
    setFiltersOpen(true)
  }

  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-x-12 gap-y-6">
      <div className="w-[300px] max-w-full shrink-0">
      <DeviceFrame width={300}>
        <div className="relative size-full">
          <MapArea cleaners={results} selected={selected} onSelect={select} />
          <div className="absolute inset-x-3 top-12 flex items-center gap-2">
            <div className="flex h-9 min-w-0 flex-1 items-center rounded-full bg-background/95 px-3.5 text-[13px] font-medium shadow-md backdrop-blur">
              <span className="truncate">Mission District</span>
            </div>
            <AriaButton
              onPress={openFilters}
              aria-label={\`Filters\${active ? \`, \${active} on\` : ""}\`}
              className="relative flex h-9 cursor-default items-center gap-1.5 rounded-full bg-background/95 px-3 text-[13px] font-medium shadow-md outline-none backdrop-blur data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
            >
              <SlidersHorizontal aria-hidden /> Filters
              {active ? <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular-nums">{active}</span> : null}
            </AriaButton>
          </div>

          <BottomSheet
            contained
            modal={false}
            isDismissable={false}
            detents={{ peek: 128, half: 0.5, full: 0.88 }}
            detent={detent}
            onDetentChange={setDetent}
            title="Nearby cleaners"
            description={\`\${results.length} \${results.length === 1 ? "result" : "results"} · within 2 km\`}
          >
            {ordered.length ? (
              <ul aria-label="Results" className="-mx-2 flex flex-col gap-0.5">
                {ordered.map((c) => (
                  <CleanerRow
                    key={c.id}
                    c={c}
                    selected={selected === c.id}
                    requested={requested.has(c.id)}
                    onSelect={() => select(c.id)}
                    onBook={() =>
                      setRequested((s) => {
                        const n = new Set(s)
                        if (n.has(c.id)) n.delete(c.id)
                        else n.add(c.id)
                        return n
                      })
                    }
                  />
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <p className="text-[14px] font-medium">No cleaners match</p>
                <Button size="sm" variant="outline" onPress={() => setFilters(NO_FILTERS)}>Clear filters</Button>
              </div>
            )}
          </BottomSheet>

          <BottomSheet
            contained
            isOpen={filtersOpen}
            onOpenChange={setFiltersOpen}
            detents={{ half: 0.66, full: 0.9 }}
            defaultDetent="half"
            title="Filters"
            actions={<Button size="xs" variant="ghost" isDisabled={!activeCount(draft) && draft.sort === "distance"} onPress={() => setDraft(NO_FILTERS)} className="text-primary">Reset</Button>}
            footer={
              <Button
                className="w-full rounded-full"
                isDisabled={!draftCount}
                onPress={() => {
                  setFilters(draft)
                  setSelected(null)
                  setFiltersOpen(false)
                }}
              >
                {draftCount ? \`Show \${draftCount} \${draftCount === 1 ? "cleaner" : "cleaners"}\` : "No matches"}
              </Button>
            }
          >
            <div className="flex flex-col gap-4 pt-1">
              <Switch labelPosition="start" isSelected={draft.openNow} onChange={(v) => setDraft((d) => ({ ...d, openNow: v }))} description="Can start within 6 hours">Open now</Switch>
              <Switch labelPosition="start" isSelected={draft.eco} onChange={(v) => setDraft((d) => ({ ...d, eco: v }))} description="Plant-based, fragrance-free supplies">Eco products</Switch>
              <div className="flex flex-col gap-1.5">
                <span id="bs-rating" className="text-sm font-medium">Rating</span>
                <SegmentedControl aria-labelledby="bs-rating" size="sm" fullWidth value={draft.minRating} onChange={(v) => setDraft((d) => ({ ...d, minRating: v }))}>
                  <SegmentedControlItem value="any">Any</SegmentedControlItem>
                  <SegmentedControlItem value="4.5">4.5+</SegmentedControlItem>
                  <SegmentedControlItem value="4.8">4.8+</SegmentedControlItem>
                </SegmentedControl>
              </div>
              <div className="flex flex-col gap-1.5">
                <span id="bs-sort" className="text-sm font-medium">Sort by</span>
                <SegmentedControl aria-labelledby="bs-sort" size="sm" fullWidth value={draft.sort} onChange={(v) => setDraft((d) => ({ ...d, sort: v }))}>
                  <SegmentedControlItem value="distance">Distance</SegmentedControlItem>
                  <SegmentedControlItem value="rating">Rating</SegmentedControlItem>
                  <SegmentedControlItem value="price">Price</SegmentedControlItem>
                </SegmentedControl>
              </div>
            </div>
          </BottomSheet>
        </div>
      </DeviceFrame>
      </div>

      <aside aria-label="Sheet controls" className="flex w-full max-w-[300px] flex-col gap-4 sm:w-64">
        <div className="flex flex-col gap-2">
          <span id="bs-detent" className="text-xs font-medium text-muted-foreground">Results sheet detent</span>
          <SegmentedControl aria-labelledby="bs-detent" size="sm" fullWidth value={detent} onChange={(v) => setDetent(v as BottomSheetDetent)}>
            <SegmentedControlItem value="peek">Peek</SegmentedControlItem>
            <SegmentedControlItem value="half">Half</SegmentedControlItem>
            <SegmentedControlItem value="full">Full</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <ul className="flex flex-col gap-2 text-[13px] text-muted-foreground">
          <li><span className="font-medium text-foreground">Drag</span> the sheet; a quick flick skips a detent.</li>
          <li><span className="font-medium text-foreground">Tap a pin</span>: the map stays usable under a non-modal sheet.</li>
          <li><span className="font-medium text-foreground">Filters</span> opens a modal sheet; drag it down, tap the backdrop or press <Kbd size="sm">Esc</Kbd> to close.</li>
          <li>Focus the handle: <Kbd size="sm">Enter</Kbd> cycles, <Kbd size="sm">↑</Kbd> <Kbd size="sm">↓</Kbd> step.</li>
        </ul>
        {requested.size ? (
          <Badge variant="success" dot className="self-start">{requested.size} booking {requested.size === 1 ? "request" : "requests"} sent</Badge>
        ) : null}
      </aside>
    </div>
  )
}
`;export{e as default};