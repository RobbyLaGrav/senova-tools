var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { BadgeCheck, MessageSquareText, Pencil as PenLine, ThumbsUp } from "@/components/ui/icons"
import { Button as AriaButton, ToggleButton } from "react-aria-components"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Rating, RatingDisplay } from "@/components/ui/rating"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Reviews: rating breakdown with filters",
  description: "A product reviews section: average and star distribution bars that filter on click, fit and attribute meters, topic chips, sort, helpful votes and a write-a-review dialog.",
  category: "E-commerce",
  tags: ["ecommerce", "reviews", "ratings", "ugc", "social proof", "filters", "stars"],
  agent: "Use under a product page. Replace REVIEWS and TOPICS. Star bars and topic chips filter locally; the dialog prepends a pending review. Load pages from your reviews API for large volumes.",
  height: 1000,
} satisfies Meta

interface Review { id: string; name: string; rating: number; title: string; body: string; date: string; size: string; fit: string; helpful: number; verified: boolean; topics: string[] }

const REVIEWS: Review[] = [
  { id: "r1", name: "Megan L.", rating: 5, title: "Warmest thing I own that packs this small", body: "Wore it on a 2°C ridge in wind and was totally fine with a base layer. Packs into its pocket and lives in my daypack now.", date: "Nov 21", size: "M", fit: "True to size", helpful: 42, verified: true, topics: ["Warmth", "Packability"] },
  { id: "r2", name: "Andre K.", rating: 4, title: "Great jacket, sleeves run a touch long", body: "Quality is excellent and the Moss colour is even nicer in person. Sleeves are about an inch long on me (5′10″), not a big deal with gloves.", date: "Nov 18", size: "L", fit: "Runs large", helpful: 19, verified: true, topics: ["Fit", "Colour"] },
  { id: "r3", name: "Sasha P.", rating: 5, title: "Survived a Pacific Northwest drizzle", body: "Light rain beaded right off. Not a rain shell, but the insulation stayed lofty after a full day of mist on the Wildwood trail.", date: "Nov 12", size: "S", fit: "True to size", helpful: 27, verified: true, topics: ["Water resistance", "Warmth"] },
  { id: "r4", name: "Tom R.", rating: 3, title: "Good but the zipper snags", body: "Love the warmth-to-weight. The main zip catches on the storm flap sometimes. Customer service offered a free repair, which was nice.", date: "Nov 3", size: "XL", fit: "True to size", helpful: 11, verified: false, topics: ["Quality"] },
  { id: "r5", name: "Lena W.", rating: 5, title: "Bought a second one in Ember", body: "My everyday jacket from October to March. Still looks new after a season of commuting by bike.", date: "Oct 28", size: "M", fit: "True to size", helpful: 8, verified: true, topics: ["Colour", "Quality"] },
  { id: "r6", name: "Chris D.", rating: 2, title: "Too boxy for me", body: "Probably a fit thing — it's quite roomy through the waist. Returned for a S which fits better.", date: "Oct 20", size: "M", fit: "Runs large", helpful: 5, verified: true, topics: ["Fit"] },
]

const DIST = [{ s: 5, n: 1002 }, { s: 4, n: 180 }, { s: 3, n: 64 }, { s: 2, n: 25 }, { s: 1, n: 13 }]
const TOPICS = ["Warmth", "Packability", "Fit", "Colour", "Water resistance", "Quality"]

export default function CommerceReviews() {
  const [reviews, setReviews] = React.useState(REVIEWS)
  const [star, setStar] = React.useState<number | null>(null)
  const [topic, setTopic] = React.useState<string | null>(null)
  const [sort, setSort] = React.useState("helpful")
  const [voted, setVoted] = React.useState<Set<string>>(new Set())
  const [newRating, setNewRating] = React.useState(5)
  const [newTitle, setNewTitle] = React.useState("")
  const total = DIST.reduce((s, d) => s + d.n, 0)

  const shown = reviews
    .filter((r) => (star == null || r.rating === star) && (!topic || r.topics.includes(topic)))
    .sort((a, b) => (sort === "helpful" ? b.helpful - a.helpful : sort === "low" ? a.rating - b.rating : sort === "high" ? b.rating - a.rating : 0))

  return (
    <section className="min-h-[1000px] bg-background px-4 py-14 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Customer reviews</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-5xl font-semibold tabular-nums tracking-tight">4.7</span>
              <div>
                <RatingDisplay value={4.7} />
                <div className="text-sm text-muted-foreground">{total.toLocaleString()} reviews</div>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {DIST.map((d) => (
              <AriaButton
                key={d.s}
                onPress={() => setStar(star === d.s ? null : d.s)}
                aria-pressed={star === d.s}
                className={cn("flex items-center gap-3 rounded-md px-2 py-1.5 text-sm outline-none transition-colors data-[hovered]:bg-muted data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring", star === d.s && "bg-primary/10", star != null && star !== d.s && "opacity-50")}
              >
                <span className="w-10 tabular-nums">{d.s} star</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-warning" style={{ width: \`\${(d.n / total) * 100}%\` }} /></span>
                <span className="w-10 text-right tabular-nums text-muted-foreground">{Math.round((d.n / total) * 100)}%</span>
              </AriaButton>
            ))}
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4">
            {[{ l: "Fit", lo: "Runs small", hi: "Runs large", v: 58 }, { l: "Warmth", lo: "Light", hi: "Very warm", v: 82 }, { l: "Weight", lo: "Featherlight", hi: "Heavy", v: 24 }].map((m) => (
              <div key={m.l}>
                <div className="text-sm font-medium">{m.l}</div>
                <div className="relative mt-2 grid h-1.5 grid-cols-5 gap-1">{Array.from({ length: 5 }, (_, i) => <span key={i} className="rounded-full bg-muted" />)}<span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground shadow" style={{ left: \`\${m.v}%\` }} /></div>
                <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground"><span>{m.lo}</span><span>{m.hi}</span></div>
              </div>
            ))}
          </div>
          <Dialog>
            <Button variant="outline" className="w-full"><PenLine /> Write a review</Button>
            <DialogContent>
              {({ close }) => (
                <>
                  <DialogHeader>
                    <DialogTitle>Review the Ridgeline Jacket</DialogTitle>
                    <DialogDescription>Your review helps other hikers pick the right gear.</DialogDescription>
                  </DialogHeader>
                  <Rating label="Overall rating" value={newRating} onChange={setNewRating} size="lg" labels={["Poor", "Fair", "Good", "Great", "Love it"]} />
                  <TextField label="Title" value={newTitle} onChange={setNewTitle} placeholder="Sum it up in a line" />
                  <TextField label="Review" multiline rows={4} placeholder="How did it perform, and how did it fit?" />
                  <DialogFooter>
                    <Button variant="outline" onPress={close}>Cancel</Button>
                    <Button isDisabled={!newTitle.trim()} onPress={() => { setReviews((r) => [{ id: \`r\${Date.now()}\`, name: "You", rating: newRating, title: newTitle.trim(), body: "Pending moderation — usually live within an hour.", date: "Just now", size: "M", fit: "True to size", helpful: 0, verified: true, topics: [] }, ...r]); setNewTitle(""); setStar(null); setTopic(null); setSort("newest"); close() }}>Submit review</Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {TOPICS.map((t) => (
              <ToggleButton key={t} isSelected={topic === t} onChange={(v) => setTopic(v ? t : null)} className="h-8 rounded-full border px-3 text-sm outline-none transition-colors data-[hovered]:bg-muted data-[selected]:border-foreground data-[selected]:bg-foreground data-[selected]:text-background data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                {t}
              </ToggleButton>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <p className="text-sm text-muted-foreground">
              Showing {shown.length} review{shown.length === 1 ? "" : "s"}{star ? \` · \${star} star\` : ""}{topic ? \` · mentions “\${topic}”\` : ""}
            </p>
            <Select aria-label="Sort reviews" selectedKey={sort} onSelectionChange={(k) => setSort(String(k))} className="w-44 [&_button]:h-8">
              <SelectItem id="helpful">Most helpful</SelectItem>
              <SelectItem id="newest">Newest</SelectItem>
              <SelectItem id="high">Highest rated</SelectItem>
              <SelectItem id="low">Lowest rated</SelectItem>
            </Select>
          </div>

          <ul className="divide-y">
            {shown.map((r) => (
              <li key={r.id} className="grid gap-4 py-6 sm:grid-cols-[160px_minmax(0,1fr)]">
                <div className="flex items-center gap-3 sm:flex-col sm:items-start">
                  <Avatar name={r.name} size="sm" />
                  <div className="text-sm">
                    <div className="font-medium">{r.name}</div>
                    {r.verified ? <div className="flex items-center gap-1 text-xs text-success"><BadgeCheck className="size-3.5" /> Verified buyer</div> : null}
                    <div className="mt-1 text-xs text-muted-foreground">Size {r.size} · {r.fit}</div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <RatingDisplay value={r.rating} size="sm" />
                    <span className="text-xs text-muted-foreground">{r.date}</span>
                  </div>
                  <h3 className="mt-2 font-semibold tracking-tight">{r.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {r.topics.map((t) => <Badge key={t} variant="outline" size="sm">{t}</Badge>)}
                    <ToggleButton
                      isSelected={voted.has(r.id)}
                      onChange={(v) => setVoted((s) => { const n = new Set(s); if (v) n.add(r.id); else n.delete(r.id); return n })}
                      className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground outline-none transition-colors data-[hovered]:bg-muted data-[selected]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      <ThumbsUp className="size-3.5" /> Helpful ({r.helpful + (voted.has(r.id) ? 1 : 0)})
                    </ToggleButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {!shown.length ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-sm text-muted-foreground">
              <MessageSquareText className="size-6" /> No reviews match these filters.
              <Button variant="outline" size="sm" onPress={() => { setStar(null); setTopic(null) }}>Clear filters</Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
`;export{e as default};