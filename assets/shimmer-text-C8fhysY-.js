var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bot, LoaderCircle as Loader2 } from "@/components/ui/icons"
import { ShimmerText } from "@/components/ui/shimmer-text"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shimmer Text",
  description: "A band of light sweeping across text for “Thinking…” and “Generating…” states, in any size.",
  category: "Motion",
  tags: ["loading", "thinking", "shine", "ai", "status", "skeleton text"],
  agent: "Use <ShimmerText>Thinking…</ShimmerText> for AI or background-task status labels. duration (s per sweep), spread (band width %), paused when done. Inherits font size and weight.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="size-4" /></span>
        <div className="flex flex-col gap-2 pt-1">
          <ShimmerText className="text-sm font-medium">Thinking about your question…</ShimmerText>
          <div className="rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground shadow-xs">
            <ShimmerText duration={2.8}>Searching 1,284 documents in “Q3 Finance”</ShimmerText>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm">
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
        <ShimmerText duration={1.8}>Deploying to production</ShimmerText>
        <span className="ml-auto font-mono text-xs text-muted-foreground">step 3 / 5</span>
      </div>
      <ShimmerText className="text-center text-4xl font-semibold tracking-tight" spread={24}>Generating your site</ShimmerText>
    </div>
  )
}
`;export{e as default};