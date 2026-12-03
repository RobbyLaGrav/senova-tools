var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Bath, Bed, ChevronLeft, Sparkles, Trash2 } from "@/components/ui/icons"
import { AppStepper } from "@/components/ui/app-stepper"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"
import { cn, formatCurrency } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "App Stepper",
  description: "A − / + quantity stepper for phone UIs: press and hold to repeat with acceleration, tap the number to type, a rolling number and a soft pulse on every change, and a nudge at min or max. Built on React Aria's number field.",
  category: "Mobile",
  tags: ["mobile", "stepper", "quantity", "counter", "number", "plus minus", "cart", "spin button", "hold to repeat", "haptics"],
  agent: "Use for small counts people adjust by tapping: rooms, guests, cart quantities. Props match React Aria's number field: \`value\`/\`defaultValue\`/\`onChange\`, \`minValue\`, \`maxValue\`, \`step\`, \`formatOptions\`; plus \`label\`, \`description\`, \`labelPosition\` ('side' row or 'top'), \`size\` ('sm' for cart rows, 'md', 'lg') and \`haptics\`. Pass \`aria-label\` when there's no visible label. For free numeric entry with units use NumberField; for picking from a long range use Slider or WheelPicker.",
} satisfies Meta

type Line = { id: string; name: string; price: number; qty: number }
const ADDONS: Line[] = [
  { id: "oven", name: "Oven deep clean", price: 35, qty: 1 },
  { id: "fridge", name: "Inside the fridge", price: 25, qty: 0 },
  { id: "windows", name: "Interior windows", price: 8, qty: 6 },
]

export default function Example() {
  const [bedrooms, setBedrooms] = React.useState(2)
  const [bathrooms, setBathrooms] = React.useState(1.5)
  const [lines, setLines] = React.useState(ADDONS)
  const [haptics, setHaptics] = React.useState(true)
  const [pill, setPill] = React.useState<{ text: string; key: number } | null>(null)

  React.useEffect(() => {
    if (!pill) return
    const t = setTimeout(() => setPill(null), 2400)
    return () => clearTimeout(t)
  }, [pill])

  const base = 60 + bedrooms * 22 + bathrooms * 18
  const extras = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const total = base + extras
  const hours = Math.round((1.5 + bedrooms * 0.5 + bathrooms * 0.4 + extras / 60) * 2) / 2

  const setQty = (id: string, qty: number) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, qty } : l)))

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit items-center gap-10">
        <DeviceFrame width={300}>
          <div className="relative flex size-full flex-col">
            <header className="flex shrink-0 items-center gap-1 px-2 pb-1 pt-10">
              <AriaButton
                aria-label="Back to services"
                onPress={() => setPill({ text: "Back to services", key: Date.now() })}
                className="flex size-9 cursor-default items-center justify-center rounded-full text-primary outline-none data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </AriaButton>
              <span className="text-[14px] font-semibold">Deep clean</span>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <h3 className="text-[20px] font-semibold tracking-tight">Your home</h3>
              <p className="text-[12px] text-muted-foreground">We price by room, so there are no surprises.</p>

              <div className="mt-3 flex flex-col divide-y rounded-2xl border bg-card px-3">
                <div className="py-3">
                  <AppStepper label={<span className="flex items-center gap-1.5"><Bed aria-hidden className="size-4 text-info" />Bedrooms</span>} description="Up to 6" value={bedrooms} onChange={setBedrooms} minValue={1} maxValue={6} haptics={haptics} />
                </div>
                <div className="py-3">
                  <AppStepper label={<span className="flex items-center gap-1.5"><Bath aria-hidden className="size-4 text-success" />Bathrooms</span>} description="Halves for no shower" value={bathrooms} onChange={setBathrooms} minValue={1} maxValue={4} step={0.5} haptics={haptics} />
                </div>
              </div>

              <h4 className="mt-4 text-[13px] font-semibold">Add-ons</h4>
              <ul className="mt-2 flex flex-col gap-2">
                {lines.map((l) => (
                  <li key={l.id} className={cn("flex items-center gap-2 rounded-2xl border bg-card p-2.5 transition-opacity", l.qty === 0 && "opacity-70")}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{l.name}</p>
                      <p className="text-[12px] text-muted-foreground tabular-nums">{formatCurrency(l.price)} {l.id === "windows" ? "each" : ""}</p>
                    </div>
                    {l.qty > 0 && l.id !== "windows" ? (
                      <AriaButton
                        aria-label={\`Remove \${l.name}\`}
                        onPress={() => setQty(l.id, 0)}
                        className="flex size-7 cursor-default items-center justify-center rounded-full text-muted-foreground outline-none data-[hovered]:bg-destructive/10 data-[hovered]:text-destructive data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                      >
                        <Trash2 aria-hidden className="size-3.5" />
                      </AriaButton>
                    ) : null}
                    <AppStepper aria-label={\`\${l.name} quantity\`} size="sm" value={l.qty} onChange={(v) => setQty(l.id, Number.isNaN(v) ? 0 : v)} minValue={0} maxValue={l.id === "windows" ? 40 : 3} haptics={haptics} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="shrink-0 border-t bg-background/95 px-4 pb-6 pt-3 backdrop-blur">
              <div className="mb-2 flex items-baseline justify-between text-[12px] text-muted-foreground">
                <span>About {hours} hrs</span>
                <span aria-live="polite">Total <span className="text-[15px] font-semibold text-foreground tabular-nums">{formatCurrency(total)}</span></span>
              </div>
              <Button className="w-full rounded-full" onPress={() => setPill({ text: \`Booked: \${bedrooms} bed, \${bathrooms} bath · \${formatCurrency(total)}\`, key: Date.now() })}>
                <Sparkles /> Book for {formatCurrency(total)}
              </Button>
            </div>
            {pill ? (
              <div key={pill.key} role="status" className="absolute inset-x-0 top-11 z-30 flex justify-center px-5">
                <span className="animate-slide-in-top truncate rounded-full bg-foreground px-4 py-2 text-[12px] font-medium text-background shadow-lg">{pill.text}</span>
              </div>
            ) : null}
          </div>
        </DeviceFrame>

        <aside aria-label="About the stepper" className="hidden w-64 flex-col gap-5 @[720px]:flex">
          <div>
            <h4 className="text-sm font-semibold tracking-tight">Faster than a keyboard</h4>
            <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-muted-foreground">
              <li><span className="font-medium text-foreground">Press and hold</span> + on windows: it repeats, then speeds up.</li>
              <li><span className="font-medium text-foreground">Tap the number</span> to type one; it's checked against min and max.</li>
              <li><Kbd size="sm">↑</Kbd> <Kbd size="sm">↓</Kbd> step, <Kbd size="sm">PgUp</Kbd> <Kbd size="sm">PgDn</Kbd> jump, <Kbd size="sm">Home</Kbd> <Kbd size="sm">End</Kbd> go to the limits.</li>
              <li>At a limit the number nudges and the button dims.</li>
            </ul>
          </div>
          <Switch size="sm" isSelected={haptics} onChange={setHaptics} description="A buzz per step on phones that support it, always paired with the visual pulse.">Haptic feedback</Switch>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};