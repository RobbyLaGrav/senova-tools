var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Rating, RatingDisplay } from "@/components/ui/rating"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Rating",
  description: "Star rating input with hover preview and spoken labels, plus a precise fractional read-only display.",
  category: "Inputs",
  tags: ["rating", "stars", "review", "score", "feedback"],
  agent: "Use Rating for collecting a 1-5 score (keyboard: arrow keys, it's a radio group) and RatingDisplay / isReadOnly for showing averages like 4.6. Props: value/onChange, max, size, labels (per-star words), showValue.",
} satisfies Meta

const BREAKDOWN = [
  { stars: 5, pct: 72 },
  { stars: 4, pct: 18 },
  { stars: 3, pct: 6 },
  { stars: 2, pct: 2 },
  { stars: 1, pct: 2 },
]

export default function Example() {
  const [score, setScore] = useState(0)
  return (
    <div className="grid w-full max-w-2xl items-start gap-10 @xl:grid-cols-2">
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <p className="text-sm text-muted-foreground">Fieldnote for iPad</p>
        <div className="mt-1 flex items-end gap-3">
          <span className="text-4xl font-semibold tracking-tight tabular-nums">4.7</span>
          <RatingDisplay value={4.7} count={2318} className="mb-1.5" />
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          {BREAKDOWN.map((b) => (
            <div key={b.stars} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-3 tabular-nums">{b.stars}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-warning" style={{ width: \`\${b.pct}%\` }} />
              </span>
              <span className="w-8 text-right tabular-nums">{b.pct}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-7">
        <Rating
          label="How was your stay at The Harbor House?"
          value={score}
          onChange={setScore}
          size="lg"
          labels={["Terrible", "Poor", "Okay", "Great", "Excellent"]}
          showValue
        />
        <Rating label="Food" defaultValue={4} showValue />
        <div className="flex flex-col gap-2 text-sm">
          <span className="font-medium">Read-only</span>
          <RatingDisplay value={3.5} showValue size="sm" />
          <RatingDisplay value={4.25} showValue size="sm" />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};