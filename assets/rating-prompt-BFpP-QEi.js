var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, Receipt, RotateCcw, Sparkles } from "@/components/ui/icons"
import { RatingPrompt, askStatus, type RatingFeedback, type RatingMode } from "@/components/ui/rating-prompt"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Rating Prompt",
  description: "An in-app \\"How did we do?\\" prompt with stars or three faces: low scores get a short private feedback form, middling ones \\"what would make it a 5?\\", and only happy customers are offered a public review. Rate-limited by an exported shouldAsk helper; dismissing means Ask me later.",
  category: "Mobile",
  tags: ["mobile", "rating", "review", "app rating", "feedback", "stars", "sentiment", "csat", "survey", "rate limit", "phone"],
  agent: "Show after a success moment (a completed booking, a delivered order), never mid-task, and only when \`shouldAsk({ lastAskedAt, sessions, lastRatedAt })\` is true (options: minSessions 3, cooldownDays 30, ratedCooldownDays 120). Props: \`mode\` ('stars' | 'faces'), \`title\`, \`onSubmit(feedback)\` (score, tier, reasons, comment), \`onLater\` (store lastAskedAt), \`onReview\` (shows 'Leave a review' for high scores only), \`lowReasons\`/\`midReasons\`, \`variant\` ('sheet' | 'card'), \`contained\`, \`haptics\`. For a 0-10 likelihood survey use NpsSurvey; for open feedback use FeedbackWidget.",
} satisfies Meta

const DAY = 24 * 60 * 60 * 1000
type History = { sessions: number; lastAskedAt: number | null; lastRatedAt: number | null }
const START: History = { sessions: 4, lastAskedAt: null, lastRatedAt: null }

const TIER_TONE = { low: "text-destructive", mid: "text-warning-foreground dark:text-warning", high: "text-success" }

export default function Example() {
  const [mode, setMode] = React.useState<RatingMode>("stars")
  const [open, setOpen] = React.useState(false)
  const [history, setHistory] = React.useState<History>(START)
  const [now, setNow] = React.useState(() => Date.now())
  const [last, setLast] = React.useState<(RatingFeedback & { reviewed?: boolean }) | null>(null)
  const [rebooked, setRebooked] = React.useState(false)
  const status = askStatus(history, { now })

  // The booking just finished: ask once, a moment after the success screen settles, if the rate limit allows it.
  React.useEffect(() => {
    if (!askStatus(START).ask) return
    const t = setTimeout(() => setOpen(true), 900)
    return () => clearTimeout(t)
  }, [])

  const nextSession = () => {
    const h = { ...history, sessions: history.sessions + 1 }
    const t = now + 20 * DAY
    setHistory(h)
    setNow(t)
    if (askStatus(h, { now: t }).ask) setTimeout(() => setOpen(true), 400)
  }

  return (
    <div className="flex w-full flex-col items-center gap-8 @[680px]:flex-row @[680px]:items-center @[680px]:justify-center @[680px]:gap-12">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative flex size-full flex-col bg-background">
            {/* While the prompt is open, the screen behind it is out of reach for focus and screen readers. */}
            <div inert={open || undefined} aria-hidden={open || undefined} className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 pb-6 pt-16 text-center">
              <span aria-hidden className="relative flex size-16 items-center justify-center rounded-full bg-success/12 text-success">
                <Check animate="draw" trigger="mount" className="size-8" strokeWidth={2.25} />
              </span>
              <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Booking complete</p>
              <h3 className="mt-0.5 text-[22px] font-semibold tracking-tight">Your home is sparkling</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">Deep clean, 2 bed · Thu, Dec 4</p>

              <div className="mt-5 w-full rounded-2xl border bg-card p-3.5 text-left">
                <div className="flex items-center gap-3">
                  <Avatar name="Maya Okafor" size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold">Maya Okafor</span>
                    <span className="block text-[12px] text-muted-foreground">3 h 10 min · 214 jobs done</span>
                  </span>
                </div>
                <dl className="mt-3 flex flex-col gap-1.5 border-t pt-3 text-[12.5px]">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Clean</dt><dd className="tabular-nums">$168.00</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Supplies</dt><dd className="tabular-nums">$18.00</dd></div>
                  <div className="flex justify-between font-semibold"><dt>Paid, card 4821</dt><dd className="tabular-nums">$186.00</dd></div>
                </dl>
                <p className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                  <Receipt aria-hidden className="size-3.5" /> Receipt sent to ana@ruiz.co
                </p>
              </div>

              <div className="mt-auto flex w-full flex-col gap-1.5 pt-5">
                <Button size="lg" variant={rebooked ? "soft" : "default"} className="w-full rounded-full" onPress={() => setRebooked((r) => !r)}>
                  {rebooked ? (
                    <>
                      <Check aria-hidden /> Same time in 2 weeks
                    </>
                  ) : (
                    "Book Maya again"
                  )}
                </Button>
                <Button size="lg" variant="ghost" className="w-full rounded-full" onPress={() => setOpen(true)}>Rate this clean</Button>
              </div>
            </div>

            <RatingPrompt
              contained
              mode={mode}
              isOpen={open}
              onOpenChange={setOpen}
              title="How was your clean with Maya?"
              description="Two taps. It helps us match you with the right pro."
              onLater={() => setHistory((h) => ({ ...h, lastAskedAt: now }))}
              onSubmit={(f) => {
                setLast(f)
                setHistory((h) => ({ ...h, lastAskedAt: now, lastRatedAt: now }))
              }}
              onReview={() => setLast((l) => (l ? { ...l, reviewed: true } : l))}
            />
          </div>
        </DeviceFrame>
      </div>

      <aside aria-label="Demo controls" className="flex w-full max-w-[300px] flex-col gap-4 @[680px]:w-64">
        <div>
          <h4 className="text-sm font-semibold tracking-tight">Private first, public only when happy</h4>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            Try 2 stars, 3 stars and 5 stars. Low scores open a feedback form, a 3 asks what would make it a 5, and only a 4 or 5 offers a review.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span id="rp-mode" className="text-xs font-medium text-muted-foreground">Question style</span>
          <SegmentedControl aria-labelledby="rp-mode" size="sm" fullWidth value={mode} onChange={(v) => setMode(v as RatingMode)}>
            <SegmentedControlItem value="stars">Stars</SegmentedControlItem>
            <SegmentedControlItem value="faces">Faces</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <div className="rounded-xl border bg-card p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">shouldAsk()</p>
            <span className={cn("text-xs font-semibold", status.ask ? "text-success" : "text-muted-foreground")}>{status.ask ? "true" : "false"}</span>
          </div>
          <p aria-live="polite" className="mt-1 text-[13px]">{status.reason}</p>
          <p className="mt-1 text-[12px] text-muted-foreground tabular-nums">
            {history.sessions} sessions{status.nextAt ? \` · next \${status.nextAt.toLocaleDateString([], { month: "short", day: "numeric" })}\` : ""}
          </p>
          <div className="mt-2.5 flex gap-1.5">
            <Button size="xs" variant="outline" onPress={nextSession}>
              <Sparkles aria-hidden /> Next session (+20 days)
            </Button>
            <Button
              size="xs"
              variant="ghost"
              aria-label="Reset history"
              isDisabled={history === START && !last}
              onPress={() => {
                setHistory(START)
                setNow(Date.now())
                setLast(null)
              }}
            >
              <RotateCcw aria-hidden /> Reset
            </Button>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-3">
          <p className="text-xs font-medium text-muted-foreground">Last answer</p>
          {last ? (
            <div aria-live="polite" className="mt-1 text-[13px]">
              <p>
                <span className="font-semibold tabular-nums">{last.score}/{last.max}</span>{" "}
                <span className={cn("font-medium", TIER_TONE[last.tier])}>{last.tier} path</span>
                {last.reviewed ? <span className="text-muted-foreground"> · review opened</span> : null}
              </p>
              {last.reasons.length ? <p className="mt-0.5 text-muted-foreground">{last.reasons.join(", ")}</p> : null}
              {last.comment ? <p className="mt-0.5 line-clamp-2 italic text-muted-foreground">"{last.comment}"</p> : null}
            </div>
          ) : (
            <p aria-live="polite" className="mt-1 text-[13px] text-muted-foreground">No answer yet.</p>
          )}
        </div>
      </aside>
    </div>
  )
}
`;export{e as default};