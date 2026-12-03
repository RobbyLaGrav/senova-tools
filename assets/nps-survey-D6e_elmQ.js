var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, RadioButton, RadioField, RadioGroup, TextArea, TextField, ToggleButton } from "react-aria-components"
import { CheckCircle2, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { inputStyles } from "@/components/ui/field"

export type NpsBand = "detractor" | "passive" | "promoter"

export interface NpsResponse {
  score: number
  band: NpsBand
  comment: string
  /** Quick reasons picked from the chips. */
  reasons: string[]
}

export interface NpsFollowUp {
  question: string
  placeholder?: string
  reasons?: string[]
}

export interface NpsSurveyProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  /** "How likely are you to recommend {product} to a friend or colleague?" */
  product?: string
  question?: string
  lowLabel?: string
  highLabel?: string
  /** Follow-up question and reason chips per band. */
  followUps?: Partial<Record<NpsBand, NpsFollowUp>>
  /** Called on submit. Return a promise to show a pending state. */
  onSubmit?: (response: NpsResponse) => void | Promise<unknown>
  /** Show a close button (calls onDismiss). */
  onDismiss?: () => void
  /** Text on the thank-you screen. */
  thankYou?: React.ReactNode
  /** Preselected score (e.g. from a 0-10 link in an email). */
  defaultScore?: number
}

/** 0-6 detractor, 7-8 passive, 9-10 promoter. */
export const npsBand = (score: number): NpsBand => (score <= 6 ? "detractor" : score <= 8 ? "passive" : "promoter")

const DEFAULT_FOLLOWUPS: Record<NpsBand, NpsFollowUp> = {
  detractor: { question: "Sorry to hear that. What's the one thing we should fix first?", placeholder: "Tell us what went wrong…", reasons: ["Quality", "Reliability", "Price", "Communication"] },
  passive: { question: "Thanks! What would make it a 10?", placeholder: "One thing that would make it better…", reasons: ["Faster", "Better value", "More options", "Easier booking"] },
  promoter: { question: "Wonderful! What do you love most?", placeholder: "We'd love to hear what's working…", reasons: ["Quality", "Friendly team", "On time", "Great value"] },
}

const bandTone: Record<NpsBand, string> = {
  detractor: "data-[selected]:bg-destructive data-[selected]:text-destructive-foreground data-[selected]:border-destructive",
  passive: "data-[selected]:bg-warning data-[selected]:text-warning-foreground data-[selected]:border-warning",
  promoter: "data-[selected]:bg-success data-[selected]:text-success-foreground data-[selected]:border-success",
}

/**
 * A Net Promoter Score survey: a 0-10 scale (a radio group, so arrow keys work) with end labels, a follow-up question
 * and reason chips that change with the score band, and a thank-you state. \`onSubmit\` receives score, band, comment
 * and reasons; return a promise for a pending button.
 */
export function NpsSurvey({
  product = "us",
  question,
  lowLabel = "Not at all likely",
  highLabel = "Extremely likely",
  followUps,
  onSubmit,
  onDismiss,
  thankYou,
  defaultScore,
  className,
  ...props
}: NpsSurveyProps) {
  const [score, setScore] = React.useState<number | null>(defaultScore ?? null)
  const [comment, setComment] = React.useState("")
  const [reasons, setReasons] = React.useState<string[]>([])
  const [pending, setPending] = React.useState(false)
  const [done, setDone] = React.useState<NpsResponse | null>(null)
  const band = score === null ? null : npsBand(score)
  const follow = band ? { ...DEFAULT_FOLLOWUPS[band], ...followUps?.[band] } : null
  const q = question ?? \`How likely are you to recommend \${product} to a friend or colleague?\`

  const submit = async () => {
    if (score === null || !band) return
    const response = { score, band, comment: comment.trim(), reasons }
    const r = onSubmit?.(response)
    if (r instanceof Promise) {
      setPending(true)
      try { await r } finally { setPending(false) }
    }
    setDone(response)
  }
  const reset = () => { setDone(null); setScore(null); setComment(""); setReasons([]) }

  return (
    <div className={cn("relative w-full overflow-hidden rounded-2xl border bg-card p-6 text-card-foreground shadow-sm", className)} {...props}>
      {onDismiss ? (
        <AriaButton aria-label="Close survey" onPress={onDismiss} className="absolute right-3 top-3 rounded-md p-1 text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
          <X className="size-4" />
        </AriaButton>
      ) : null}
      {done ? (
        <div role="status" className="flex flex-col items-center gap-3 py-6 text-center animate-fade-in">
          <span className="flex size-12 items-center justify-center rounded-full bg-success/12 text-success animate-zoom-in"><CheckCircle2 className="size-6" /></span>
          <p className="text-lg font-semibold tracking-tight">Thank you for the feedback</p>
          <p className="max-w-sm text-sm text-muted-foreground">{thankYou ?? (done.band === "promoter" ? "It means a lot. If you have a minute, a public review helps small teams like ours." : "Every answer is read by a real person, and we'll use yours to get better.")}</p>
          <Button size="sm" variant="ghost" onPress={reset}>Change my answer</Button>
        </div>
      ) : (
        <>
          <p className="pr-8 text-base font-semibold leading-snug tracking-tight">{q}</p>
          <RadioGroup aria-label={q} orientation="horizontal" value={score === null ? null : String(score)} onChange={(v) => setScore(Number(v))} className="mt-5">
            <div className="grid grid-cols-11 gap-1.5">
              {Array.from({ length: 11 }, (_, n) => (
                <RadioField key={n} value={String(n)}>
                  <RadioButton
                    className={cn(
                      "flex h-10 cursor-default select-none items-center justify-center rounded-lg border bg-background text-sm font-semibold tabular-nums outline-none",
                      "transition-[background-color,border-color,color,transform] duration-150 data-[hovered]:border-foreground/30 data-[hovered]:bg-accent data-[pressed]:scale-95",
                      "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50 data-[selected]:scale-105 data-[selected]:shadow-sm",
                      bandTone[npsBand(n)],
                      score !== null && score !== n && "text-muted-foreground",
                    )}
                  >
                    {n}
                    {n === 0 || n === 10 ? <span className="sr-only">, {n === 0 ? lowLabel : highLabel}</span> : null}
                  </RadioButton>
                </RadioField>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>{lowLabel}</span>
              <span>{highLabel}</span>
            </div>
          </RadioGroup>
          {follow ? (
            <div key={band} className="mt-5 flex flex-col gap-3 border-t pt-5 animate-slide-in-bottom">
              <p className="text-sm font-medium">{follow.question}</p>
              {follow.reasons?.length ? (
                <div role="group" aria-label="Reasons" className="flex flex-wrap gap-1.5">
                  {follow.reasons.map((r) => (
                    <ToggleButton
                      key={r}
                      isSelected={reasons.includes(r)}
                      onChange={(on) => setReasons((x) => (on ? [...x, r] : x.filter((y) => y !== r)))}
                      className="h-7 cursor-default rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[selected]:border-primary/40 data-[selected]:bg-primary/10 data-[selected]:text-primary data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                    >
                      {r}
                    </ToggleButton>
                  ))}
                </div>
              ) : null}
              <TextField aria-label={follow.question} value={comment} onChange={setComment}>
                <TextArea rows={3} placeholder={follow.placeholder} className={cn(inputStyles, "min-h-20 resize-none py-2")} />
              </TextField>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">Optional · takes 20 seconds</span>
                <Button size="sm" onPress={() => void submit()} isPending={pending}>Send feedback</Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
`;export{e as default};