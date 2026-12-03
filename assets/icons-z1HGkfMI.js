var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { icons, type IconName } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Icons",
  description: "Senova Icons: original outline and duotone icons on one 24px grid, with lucide-compatible props.",
  category: "Media",
  tags: ["icon", "svg", "glyph", "duotone", "pictogram"],
  agent: "Import named icons from @/components/ui/icons (e.g. Search, ArrowRight, Sparkles). Size with className='size-4'. variant='duotone' for feature tiles and empty states. Pass label only when the icon carries meaning on its own. Browse all at /icons.",
} satisfies Meta

const PICK: IconName[] = ["search", "settings", "home", "bell", "sparkles", "check", "plus", "x"]

export default function Example() {
  const names = (Object.keys(icons) as IconName[]).filter((n) => PICK.includes(n)).concat((Object.keys(icons) as IconName[]).filter((n) => !PICK.includes(n)).slice(0, 16))
  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-6 gap-3 @xl:grid-cols-8">
        {names.map((n) => { const I = icons[n]; return <div key={n} className="flex size-12 items-center justify-center rounded-xl border bg-card"><I className="size-5" /></div> })}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4 text-primary">
        {names.slice(0, 4).map((n) => { const I = icons[n]; return <span key={n} className="flex size-14 items-center justify-center rounded-2xl bg-primary/8"><I size={28} variant="duotone" /></span> })}
      </div>
    </div>
  )
}
`;export{e as default};