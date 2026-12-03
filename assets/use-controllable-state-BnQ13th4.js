var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Star } from "@/components/ui/icons"
import { ToggleButton } from "react-aria-components"
import { useControllableState } from "@/hooks/use-controllable-state"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useControllableState",
  description: "Make a component work both controlled (value + onChange) and uncontrolled (defaultValue) with one line.",
  category: "Hooks",
  tags: ["controlled", "uncontrolled", "state", "component api", "props", "hook"],
  agent: "Inside your component: const [value, setValue] = useControllableState({ value: props.value, defaultValue: props.defaultValue ?? x, onChange: props.onChange }). setValue accepts an updater; onChange fires in both modes.",
} satisfies Meta

interface RatingProps { value?: number; defaultValue?: number; onChange?: (v: number) => void; label: string }

function Rating({ value, defaultValue = 0, onChange, label }: RatingProps) {
  const [rating, setRating] = useControllableState({ value, defaultValue, onChange })
  return (
    <div role="group" aria-label={label} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <ToggleButton key={n} aria-label={\`\${n} star\${n > 1 ? "s" : ""}\`} isSelected={rating >= n} onChange={() => setRating(rating === n ? 0 : n)} className="rounded-md p-0.5 outline-none transition-transform data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
          <Star className={cn("size-6 transition-colors", rating >= n ? "fill-warning text-warning" : "text-muted-foreground/40")} />
        </ToggleButton>
      ))}
    </div>
  )
}

export default function Example() {
  const [controlled, setControlled] = React.useState(3)
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="grid w-full max-w-2xl gap-4 @lg:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs">
        <p className="text-sm font-semibold">Uncontrolled</p>
        <p className="font-mono text-xs text-muted-foreground">{"<Rating defaultValue={2} />"}</p>
        <Rating label="Uncontrolled rating" defaultValue={2} onChange={(v) => setLog((l) => [\`onChange(\${v})\`, ...l].slice(0, 3))} />
        <ul className="mt-auto space-y-0.5 font-mono text-xs text-muted-foreground">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs">
        <p className="text-sm font-semibold">Controlled by parent</p>
        <p className="font-mono text-xs text-muted-foreground">{\`<Rating value={\${controlled}} onChange={set} />\`}</p>
        <Rating label="Controlled rating" value={controlled} onChange={setControlled} />
        <div className="mt-auto flex gap-2">
          <Button size="sm" variant="outline" onPress={() => setControlled(0)}>Clear</Button>
          <Button size="sm" variant="outline" onPress={() => setControlled(5)}>Set to 5</Button>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};