var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { NpsSurvey } from "@/components/ui/nps-survey"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "NPS Survey",
  description: "A 0–10 Net Promoter Score survey with labelled ends, a follow-up question and reason chips per score band, and a thank-you state.",
  category: "Feedback",
  tags: ["nps", "survey", "net promoter score", "feedback", "rating", "csat", "customer satisfaction"],
  agent: "Use after a completed job, purchase or onboarding milestone. Set \`product\`, handle \`onSubmit({ score, band, comment, reasons })\` (return a promise for pending), and \`onDismiss\` for a close button. Override copy per band with \`followUps\`. For star ratings use Rating; for open feedback use FeedbackWidget.",
} satisfies Meta

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function Example() {
  const [open, setOpen] = React.useState(true)
  return (
    <div className="grid w-full max-w-[860px] items-start gap-4 @2xl:grid-cols-2">
      {open ? (
        <NpsSurvey
          product="Brightside Cleaning"
          onDismiss={() => setOpen(false)}
          onSubmit={async (r) => { await wait(700); toast.success(\`Score \${r.score} recorded\`, { description: r.reasons.length ? r.reasons.join(", ") : "Thanks for taking the time." }) }}
        />
      ) : (
        <div className="flex h-full min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed text-sm text-muted-foreground">
          Survey dismissed
          <Button size="sm" variant="outline" onPress={() => setOpen(true)}>Show it again</Button>
        </div>
      )}
      <NpsSurvey
        question="How likely are you to recommend Ledgerly to another bookkeeper?"
        defaultScore={8}
        lowLabel="Never"
        highLabel="Already have"
        onSubmit={async () => { await wait(700) }}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};