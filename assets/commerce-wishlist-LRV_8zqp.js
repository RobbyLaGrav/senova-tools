var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Bell, BellRing, Check, Heart, Lock, Share2, ShoppingBag, TrendingDown, X } from "@/components/ui/icons"
import { ToggleButton } from "react-aria-components"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectItem } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Toaster, toast } from "@/components/ui/toast"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Wishlist: saved items with price alerts",
  description: "A saved-items page: board tabs, items with price-drop and low-stock flags, size picker, move to bag, remove, back-in-stock alerts, and a share-list toggle.",
  category: "E-commerce",
  tags: ["ecommerce", "wishlist", "saved items", "favorites", "price drop", "back in stock"],
  agent: "Use as /account/wishlist. Replace ITEMS and BOARDS. Move to bag, remove, notify and share are local; persist them per customer.",
  height: 860,
} satisfies Meta

type Shape = "jacket" | "boot" | "pack" | "bottle" | "beanie"
interface Item { shape: Shape; id: string; name: string; brand: string; price: number; was?: number; hue: number; board: string; sizes: string[]; stock: "in" | "low" | "out"; added: string }

const BOARDS = ["All saved", "Winter trip", "Gift ideas"]

const ITEMS: Item[] = [
  { shape: "jacket", id: "w1", name: "Ridgeline Insulated Jacket", brand: "Halcyon", price: 198, was: 248, hue: 145, board: "Winter trip", sizes: ["S", "M", "L"], stock: "in", added: "2 weeks ago" },
  { shape: "jacket", id: "w2", name: "Alpine Merino Base Layer", brand: "Halcyon", price: 89, hue: 20, board: "Winter trip", sizes: ["S", "M", "L", "XL"], stock: "low", added: "5 days ago" },
  { shape: "pack", id: "w3", name: "Summit 32 L Daypack", brand: "Halcyon", price: 139, hue: 250, board: "All saved", sizes: ["One size"], stock: "in", added: "1 month ago" },
  { shape: "bottle", id: "w4", name: "Trailhead Insulated Bottle", brand: "Halcyon", price: 34, was: 42, hue: 200, board: "Gift ideas", sizes: ["750 ml", "1 L"], stock: "in", added: "3 days ago" },
  { shape: "boot", id: "w5", name: "Granite Hiking Boot", brand: "Halcyon", price: 210, hue: 50, board: "Winter trip", sizes: ["8", "9", "10", "11"], stock: "out", added: "3 weeks ago" },
  { shape: "beanie", id: "w6", name: "Campfire Wool Beanie", brand: "Halcyon", price: 32, hue: 300, board: "Gift ideas", sizes: ["One size"], stock: "in", added: "Yesterday" },
]

function Art({ shape, hue }: { shape: Shape; hue: number }) {
  const main = \`oklch(0.55 0.11 \${hue})\`
  const dark = \`oklch(0.4 0.1 \${hue})\`
  const light = \`oklch(0.85 0.06 \${hue})\`
  return (
    <svg viewBox="0 0 120 120" className="size-full drop-shadow-[0_14px_14px_rgba(0,0,0,0.15)]" aria-hidden>
      {shape === "jacket" && <><path d="M44 22 32 28 18 46l-4 46 12 2 4-34 2 48h52l2-48 4 34 12-2-4-46-14-18-12-6q-16 10-32 0z" fill={main} /><path d="M60 30v76" stroke={dark} strokeWidth="2.5" />{[50, 64, 78].map((y) => <path key={y} d={\`M32 \${y}q28 6 56 0\`} stroke={dark} fill="none" opacity=".6" />)}</>}
      {shape === "boot" && <><path d="M30 24h30v40l34 14c6 3 8 8 8 14v6H22V30z" fill={main} /><rect x="22" y="94" width="80" height="8" rx="3" fill={dark} />{[34, 44, 54].map((y) => <path key={y} d={\`M36 \${y}h20\`} stroke={light} strokeWidth="3" strokeLinecap="round" />)}</>}
      {shape === "pack" && <><rect x="32" y="24" width="56" height="78" rx="16" fill={main} /><rect x="40" y="56" width="40" height="28" rx="8" fill={dark} /><path d="M46 24c0-12 28-12 28 0" stroke={dark} strokeWidth="5" fill="none" /><rect x="40" y="36" width="40" height="6" rx="3" fill={light} /></>}
      {shape === "bottle" && <><rect x="44" y="30" width="32" height="74" rx="12" fill={main} /><rect x="48" y="16" width="24" height="16" rx="5" fill={dark} /><rect x="44" y="56" width="32" height="18" fill={light} opacity=".7" /></>}
      {shape === "beanie" && <><path d="M24 80c0-34 16-52 36-52s36 18 36 52z" fill={main} /><rect x="20" y="76" width="80" height="20" rx="8" fill={dark} /><circle cx="60" cy="24" r="10" fill={light} /></>}
    </svg>
  )
}

export default function CommerceWishlist() {
  const [items, setItems] = React.useState(ITEMS)
  const [board, setBoard] = React.useState(BOARDS[0]!)
  const [sizes, setSizes] = React.useState<Record<string, string>>({})
  const [inBag, setInBag] = React.useState<Set<string>>(new Set())
  const [alerts, setAlerts] = React.useState<Set<string>>(new Set())
  const [shared, setShared] = React.useState(false)
  const [status, setStatus] = React.useState("")
  const shown = items.filter((i) => board === "All saved" || i.board === board)
  const drops = items.filter((i) => i.was).length

  return (
    <div className="min-h-[860px] bg-background px-4 py-10 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight"><Heart className="size-6 fill-rose-500 text-rose-500" /> Saved for later</h1>
            <p className="mt-1 text-muted-foreground">{items.length} items · <span className="text-success">{drops} dropped in price</span> since you saved them</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
            {shared ? <Share2 className="size-4 text-primary" /> : <Lock className="size-4 text-muted-foreground" />}
            <Switch isSelected={shared} onChange={setShared} size="sm" labelPosition="start">{shared ? "Shared via link" : "Private list"}</Switch>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {BOARDS.map((b) => (
            <ToggleButton key={b} isSelected={board === b} onChange={() => { setBoard(b); setStatus(\`Showing \${b === "All saved" ? items.length : items.filter((i) => i.board === b).length} items in \${b}\`) }} className="h-9 rounded-full border px-4 text-sm font-medium outline-none transition-colors data-[hovered]:bg-muted data-[selected]:border-foreground data-[selected]:bg-foreground data-[selected]:text-background data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
              {b} <span className="ml-1 opacity-60">{b === "All saved" ? items.length : items.filter((i) => i.board === b).length}</span>
            </ToggleButton>
          ))}
        </div>

        <p className="sr-only" role="status" aria-live="polite">{status}</p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => {
            const size = sizes[i.id] ?? (i.sizes.length === 1 ? i.sizes[0] : undefined)
            const bagged = inBag.has(i.id)
            return (
              <li key={i.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card animate-fade-in">
                <div className="relative aspect-[4/3]" style={{ background: \`radial-gradient(circle at 50% 45%, oklch(0.95 0.03 \${i.hue}), oklch(0.8 0.08 \${i.hue}))\` }}>
                  <div className="absolute inset-x-[25%] inset-y-[10%]"><Art shape={i.shape} hue={i.hue} /></div>
                  <ConfirmPopover title={\`Remove \${i.name}?\`} description="It comes off this list. You can save it again from the product page." confirmLabel="Remove" placement="bottom end" onConfirm={() => setItems((all) => all.filter((x) => x.id !== i.id))}>
                    <Button variant="ghost" size="icon-sm" aria-label={\`Remove \${i.name}\`} className="absolute right-3 top-3 rounded-full bg-white/85 text-neutral-700 data-[hovered]:bg-white"><X /></Button>
                  </ConfirmPopover>
                  <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
                    {i.was ? <Badge className="bg-white/90 text-success" variant="outline"><TrendingDown /> \${i.was - i.price} off</Badge> : null}
                    {i.stock === "low" ? <Badge className="bg-white/90 text-warning-foreground" variant="outline">Only 3 left</Badge> : null}
                    {i.stock === "out" ? <Badge className="bg-white/90 text-neutral-700" variant="outline">Sold out</Badge> : null}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{i.brand} · saved {i.added}</p>
                      <h2 className="truncate font-medium">{i.name}</h2>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className={cn("font-semibold", i.was && "text-success")}>\${i.price}</div>
                      {i.was ? <div className="text-xs text-muted-foreground line-through">\${i.was}</div> : null}
                    </div>
                  </div>
                  <div className="mt-auto flex gap-2">
                    {i.sizes.length > 1 ? (
                      <Select aria-label={\`Size for \${i.name}\`} placeholder="Size" selectedKey={size ?? null} onSelectionChange={(k) => setSizes((s) => ({ ...s, [i.id]: String(k) }))} className="w-24 shrink-0 [&_button]:min-w-0" isDisabled={i.stock === "out"}>
                        {i.sizes.map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
                      </Select>
                    ) : null}
                    {i.stock === "out" ? (
                      <Button variant={alerts.has(i.id) ? "soft" : "outline"} className="flex-1" onPress={() => setAlerts((a) => { const n = new Set(a); if (n.has(i.id)) n.delete(i.id); else n.add(i.id); return n })}>
                        {alerts.has(i.id) ? <><BellRing /> We’ll email you</> : <><Bell /> Notify me</>}
                      </Button>
                    ) : (
                      <Button className="flex-1" variant={bagged ? "soft" : "default"} isDisabled={!size && !bagged} onPress={() => setInBag((b) => new Set(b).add(i.id))}>
                        {bagged ? <><Check /> In your bag</> : <><ShoppingBag /> {size ? "Move to bag" : "Pick a size"}</>}
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        {!shown.length ? <div className="mt-6 rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground">Nothing saved here yet. Tap the heart on any product.</div> : null}
        {inBag.size ? (
          <div className="sticky bottom-4 mx-auto mt-8 flex max-w-md animate-slide-in-bottom items-center gap-3 rounded-2xl border bg-popover p-3 pl-4 shadow-lg">
            <ShoppingBag className="size-4" /><span className="text-sm">{inBag.size} item{inBag.size > 1 ? "s" : ""} moved to your bag</span>
            <Button size="sm" className="ml-auto" onPress={() => toast("Opening checkout", { description: \`\${inBag.size} item\${inBag.size > 1 ? "s" : ""} from your saved list\` })}>Checkout</Button>
          </div>
        ) : null}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};