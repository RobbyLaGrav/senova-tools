var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva } from "class-variance-authority"
import { RadioButton, RadioField, RadioGroup } from "react-aria-components"
import { FocusScope, useId } from "react-aria"
import { ArrowLeft, ArrowUpRight, Frown, Heart, Meh, MessageSquare, Smile, Star, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Tag, TagGroup } from "@/components/ui/tag-group"
import { TextField } from "@/components/ui/text-field"
import { cn } from "@/lib/utils"

const DAY = 24 * 60 * 60 * 1000
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"

type When = Date | number | string | null | undefined
const ms = (w: When) => (w == null ? null : typeof w === "number" ? w : new Date(w).getTime())

export interface AskHistory {
  /** When the prompt was last shown (answered or put off with "Ask me later"). */
  lastAskedAt?: When
  /** Completed sessions (or bookings, orders...) so far. */
  sessions: number
  /** When the person last gave a rating. Answered people wait longer than people who chose "Ask me later". */
  lastRatedAt?: When
}

export interface ShouldAskOptions {
  /** Sessions before the first ask. Default 3. */
  minSessions?: number
  /** Days to wait after "Ask me later". Default 30. */
  cooldownDays?: number
  /** Days to wait after a rating was given. Default 120. */
  ratedCooldownDays?: number
  /** "Now", for tests. Default Date.now(). */
  now?: When
}

export interface AskStatus {
  ask: boolean
  /** Plain-language reason, handy for debug panels and analytics. */
  reason: string
  /** Earliest time it may ask again, when time is what's blocking it. */
  nextAt?: Date
}

/** Like \`shouldAsk\`, with the reason and the next allowed time. */
export function askStatus({ lastAskedAt, sessions, lastRatedAt }: AskHistory, { minSessions = 3, cooldownDays = 30, ratedCooldownDays = 120, now }: ShouldAskOptions = {}): AskStatus {
  const t = ms(now) ?? Date.now()
  if (sessions < minSessions) {
    const left = minSessions - sessions
    return { ask: false, reason: \`Too early: \${left} more \${left === 1 ? "session" : "sessions"} first\` }
  }
  const rated = ms(lastRatedAt)
  if (rated != null && t - rated < ratedCooldownDays * DAY) {
    return { ask: false, reason: \`Rated \${ago(t - rated)}; waits \${ratedCooldownDays} days\`, nextAt: new Date(rated + ratedCooldownDays * DAY) }
  }
  const asked = ms(lastAskedAt)
  if (asked != null && t - asked < cooldownDays * DAY) {
    return { ask: false, reason: \`Asked \${ago(t - asked)}; waits \${cooldownDays} days\`, nextAt: new Date(asked + cooldownDays * DAY) }
  }
  return { ask: true, reason: asked == null ? \`Never asked, \${sessions} sessions in\` : \`Last asked \${ago(t - asked)}\` }
}

/**
 * Rate-limit for the prompt: true once the person has had \`minSessions\` sessions and it's been \`cooldownDays\` since the
 * last ask (\`ratedCooldownDays\` since a rating). Show the prompt after a success moment, never mid-task.
 */
export function shouldAsk(history: AskHistory, options?: ShouldAskOptions): boolean {
  return askStatus(history, options).ask
}

function ago(d: number) {
  const days = Math.floor(d / DAY)
  return days <= 0 ? "today" : days === 1 ? "yesterday" : \`\${days} days ago\`
}

export type RatingTier = "low" | "mid" | "high"
export type RatingMode = "stars" | "faces"

/** Which path a score takes: stars 1-2 / sad face are low, 3 / neutral face mid, 4-5 / happy face high. */
export function ratingTier(score: number, mode: RatingMode = "stars"): RatingTier {
  if (mode === "faces") return score <= 1 ? "low" : score === 2 ? "mid" : "high"
  return score <= 2 ? "low" : score === 3 ? "mid" : "high"
}

export interface RatingFeedback {
  score: number
  /** 5 for stars, 3 for faces. */
  max: number
  mode: RatingMode
  tier: RatingTier
  reasons: string[]
  comment: string
}

const STAR_LABELS = ["Poor", "Not great", "Okay", "Good", "Excellent"]
const FACES = [
  { value: 1, label: "Not great", icon: Frown, tone: "text-destructive", ring: "data-[selected]:bg-destructive/10 data-[selected]:ring-destructive/40" },
  { value: 2, label: "Okay", icon: Meh, tone: "text-warning", ring: "data-[selected]:bg-warning/15 data-[selected]:ring-warning/50" },
  { value: 3, label: "Loved it", icon: Smile, tone: "text-success", ring: "data-[selected]:bg-success/12 data-[selected]:ring-success/40" },
]
const LOW_REASONS = ["Arrived late", "Missed spots", "Hard to book", "Price felt high", "Communication", "Something else"]
const MID_REASONS = ["Faster booking", "Clearer pricing", "More time slots", "Better updates", "Same pro next time"]

function haptic(enabled: boolean | undefined, pattern: number | number[]) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
  try {
    navigator.vibrate(pattern)
  } catch {
    // Not allowed yet (no user gesture); the visual change still happens.
  }
}

export const ratingPromptVariants = cva("flex flex-col bg-popover text-popover-foreground outline-none", {
  variants: {
    variant: {
      sheet: "pointer-events-auto absolute inset-x-0 bottom-0 max-h-[94%] rounded-t-[22px] border border-b-0 shadow-[0_-8px_32px_-12px_color-mix(in_oklab,var(--color-foreground)_30%,transparent)] will-change-transform",
      card: "relative w-full rounded-2xl border shadow-sm",
    },
  },
  defaultVariants: { variant: "sheet" },
})

type Step = "rate" | "feedback" | "thanks"

export interface RatingPromptProps extends Omit<React.ComponentProps<"div">, "title" | "children" | "onSubmit"> {
  /** "stars" (1-5, default) or "faces" (three sentiments). */
  mode?: RatingMode
  /** The question. Name the thing that just happened. */
  title?: React.ReactNode
  description?: React.ReactNode
  /** Reason chips for low scores. */
  lowReasons?: string[]
  /** Chips for a middling score ("What would make it a 5?"). */
  midReasons?: string[]
  /** Called once with the full answer (score, path, reasons, comment). */
  onSubmit?: (feedback: RatingFeedback) => void
  /** "Ask me later": the X, Esc or the text button before answering. Record \`lastAskedAt\` here. */
  onLater?: () => void
  /** Shows "Leave a review" on the thank-you for high scores. Never shown for low or mid scores. */
  onReview?: () => void
  reviewLabel?: string
  /** "sheet" (default) slides up over a dimmed screen; "card" renders in place. */
  variant?: "sheet" | "card"
  /** Controlled open state (sheet). */
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** A light tick when picking a score, where supported. Off by default; tie it to a user setting. */
  haptics?: boolean
  /** Position inside the nearest positioned parent (a phone frame) instead of the viewport. */
  contained?: boolean
}

/**
 * An in-app "How are we doing?" prompt: stars or three faces, then low scores get a short private feedback form,
 * mid scores "what would make it a 5?", and only high scores are offered a public review. Gate it with \`shouldAsk\`;
 * dismissing means "Ask me later".
 */
export function RatingPrompt({
  mode = "stars",
  title = "How did we do?",
  description,
  lowReasons = LOW_REASONS,
  midReasons = MID_REASONS,
  onSubmit,
  onLater,
  onReview,
  reviewLabel = "Leave a review",
  variant = "sheet",
  isOpen: openProp,
  defaultOpen = true,
  onOpenChange,
  haptics,
  contained = false,
  className,
  ...props
}: RatingPromptProps) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const isOpen = variant === "card" ? true : (openProp ?? openState)
  const setOpen = (o: boolean) => {
    if (openProp === undefined) setOpenState(o)
    onOpenChange?.(o)
  }
  const [step, setStep] = React.useState<Step>("rate")
  const [score, setScore] = React.useState(0)
  const [reasons, setReasons] = React.useState<Set<string>>(new Set())
  const [comment, setComment] = React.useState("")
  const titleId = useId()
  const max = mode === "faces" ? 3 : 5
  const tier = score ? ratingTier(score, mode) : null

  const reset = () => {
    setStep("rate")
    setScore(0)
    setReasons(new Set())
    setComment("")
  }
  // A new mode starts a fresh question.
  React.useEffect(reset, [mode])

  const [mounted, setMounted] = React.useState(isOpen)
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    if (isOpen) {
      reset()
      setMounted(true)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(id)
    }
    setShown(false)
    const t = setTimeout(() => setMounted(false), 360)
    return () => clearTimeout(t)
  }, [isOpen])

  const pick = (n: number) => {
    setScore(n)
    setReasons(new Set())
    haptic(haptics, 8)
  }
  const submit = (withFeedback: boolean) => {
    onSubmit?.({ score, max, mode, tier: tier!, reasons: withFeedback ? [...reasons] : [], comment: withFeedback ? comment.trim() : "" })
    setStep("thanks")
  }
  const next = () => {
    if (!tier) return
    if (tier === "high") submit(false)
    else setStep("feedback")
  }
  const later = () => {
    onLater?.()
    if (variant === "card") reset()
    else setOpen(false)
  }
  const close = () => (variant === "card" ? reset() : setOpen(false))

  if (!mounted) return null
  const sheet = variant === "sheet"
  const chips = tier === "mid" ? midReasons : lowReasons
  const scoreText = mode === "faces" ? FACES[score - 1]?.label : \`\${score} of 5 stars\`

  const body = (
    <div
      role={sheet ? "dialog" : "region"}
      aria-modal={sheet || undefined}
      aria-labelledby={titleId}
      {...props}
      onKeyDown={(e) => {
        if (e.key === "Escape" && sheet) {
          e.stopPropagation()
          if (step === "thanks") close()
          else later()
        }
      }}
      style={sheet ? { transform: shown ? "none" : "translateY(105%)", transition: \`transform 0.42s \${EASE}\` } : undefined}
      className={ratingPromptVariants({ variant, className })}
    >
      {sheet ? <span aria-hidden className="mx-auto mt-2 h-[5px] w-9 shrink-0 rounded-full bg-muted-foreground/30" /> : null}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-10">
        {step === "rate" ? (
          <div key="rate" className="flex flex-col items-center text-center animate-fade-in">
            <h2 id={titleId} className="text-[19px] font-semibold leading-tight tracking-tight text-balance">{title}</h2>
            {description ? <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{description}</p> : null}
            <div className="mt-5 flex min-h-[76px] flex-col items-center justify-center">
              {mode === "stars" ? (
                <StarPicker value={score} onChange={pick} />
              ) : (
                <RadioGroup aria-label="Your rating" orientation="horizontal" value={score ? String(score) : null} onChange={(v) => pick(Number(v))} className="flex gap-2">
                  {FACES.map((f) => (
                    <RadioField key={f.value} value={String(f.value)}>
                      <RadioButton
                        aria-label={f.label}
                        className={cn(
                          "group/face flex w-[72px] cursor-default flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 outline-none ring-1 ring-transparent transition-[background-color,box-shadow,transform] duration-200",
                          "data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:!ring-ring",
                          f.ring,
                        )}
                      >
                        <f.icon aria-hidden strokeWidth={1.5} className={cn("size-10 text-muted-foreground/60 transition-[color,transform] duration-300 ease-spring group-data-[selected]/face:scale-110", score === f.value && f.tone)} />
                        <span className="text-[12px] font-medium text-muted-foreground group-data-[selected]/face:text-foreground">{f.label}</span>
                      </RadioButton>
                    </RadioField>
                  ))}
                </RadioGroup>
              )}
            </div>
            <div className="mt-5 flex w-full flex-col gap-1.5">
              <Button size="lg" className="w-full rounded-full" isDisabled={!tier} onPress={next}>
                {tier === "high" ? "Send rating" : tier ? "Continue" : "Choose a rating"}
              </Button>
              <Button size="lg" variant="ghost" className="w-full rounded-full text-muted-foreground" onPress={later}>Ask me later</Button>
            </div>
          </div>
        ) : step === "feedback" ? (
          <div key="feedback" className="flex flex-col animate-slide-in-bottom">
            <p className="text-[12px] font-medium text-muted-foreground">You chose {scoreText}</p>
            <h2 id={titleId} className="mt-0.5 text-[19px] font-semibold leading-tight tracking-tight">
              {tier === "mid" ? "What would make it a 5?" : "Sorry about that. What went wrong?"}
            </h2>
            <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
              {tier === "mid" ? "Pick anything that applies. It goes straight to the team." : "This stays private and goes to a real person on our team, not a public review."}
            </p>
            <TagGroup
              aria-label={tier === "mid" ? "What would help" : "What went wrong"}
              selectionMode="multiple"
              selectedKeys={reasons}
              onSelectionChange={(keys) => setReasons(new Set([...(keys as Set<React.Key>)].map(String)))}
              className="mt-3"
            >
              {chips.map((c) => (
                <Tag key={c} id={c} tone="outline" className="h-8 px-3 text-[12.5px]">{c}</Tag>
              ))}
            </TagGroup>
            <TextField
              aria-label="Anything else"
              label={<span className="text-[12.5px]">Anything else? <span className="font-normal text-muted-foreground">(optional)</span></span>}
              multiline
              rows={3}
              maxLength={500}
              value={comment}
              onChange={setComment}
              placeholder={tier === "mid" ? "e.g. I'd like Maya again next time" : "e.g. They arrived 40 minutes late and didn't message"}
              className="mt-4"
            />
            <div className="mt-4 flex flex-col gap-1.5">
              <Button size="lg" className="w-full rounded-full" onPress={() => submit(true)}>
                <MessageSquare aria-hidden /> Send feedback
              </Button>
              <Button size="lg" variant="ghost" className="w-full rounded-full text-muted-foreground" onPress={() => submit(false)}>Skip, just send the rating</Button>
            </div>
          </div>
        ) : (
          <div key="thanks" role="status" className="flex flex-col items-center pt-2 text-center animate-zoom-in">
            <span aria-hidden className={cn("flex size-16 items-center justify-center rounded-full", tier === "high" ? "bg-primary/10 text-primary" : "bg-success/12 text-success")}>
              {tier === "high" ? <Heart animate trigger="mount" className="size-8 fill-current" /> : <MessageSquare animate="draw" trigger="mount" className="size-8" />}
            </span>
            <h2 id={titleId} className="mt-4 text-[19px] font-semibold tracking-tight">
              {tier === "high" ? "Thank you, that made our day" : tier === "mid" ? "Thanks, noted" : "Thanks for telling us"}
            </h2>
            <p className="mt-1.5 max-w-[30ch] text-[13px] leading-snug text-muted-foreground">
              {tier === "high"
                ? onReview
                  ? "If you have a minute, a public review helps other people find a good pro."
                  : "We've passed it on to your pro."
                : tier === "mid"
                  ? "We use these to decide what to fix next."
                  : "Someone from our team will read this today, and we'll reply if you'd like us to."}
            </p>
            <div className="mt-5 flex w-full flex-col gap-1.5">
              {tier === "high" && onReview ? (
                <>
                  <Button
                    size="lg"
                    className="w-full rounded-full"
                    onPress={() => {
                      onReview()
                      close()
                    }}
                  >
                    {reviewLabel} <ArrowUpRight aria-hidden />
                  </Button>
                  <Button size="lg" variant="ghost" className="w-full rounded-full text-muted-foreground" onPress={close}>No thanks</Button>
                </>
              ) : (
                <Button size="lg" variant="outline" className="w-full rounded-full" onPress={close}>Done</Button>
              )}
            </div>
          </div>
        )}
      </div>
      {step === "feedback" ? (
        <Button size="icon-sm" variant="ghost" aria-label="Change rating" onPress={() => setStep("rate")} className="absolute left-3 top-3.5 rounded-full text-muted-foreground">
          <ArrowLeft aria-hidden />
        </Button>
      ) : null}
      {step !== "thanks" ? (
        <Button size="icon-sm" variant="ghost" aria-label="Ask me later" onPress={later} className="absolute right-3 top-3.5 rounded-full text-muted-foreground">
          <X aria-hidden />
        </Button>
      ) : null}
    </div>
  )

  if (!sheet) return body

  return (
    <div className={cn("pointer-events-none inset-0 z-40 overflow-hidden", contained ? "absolute" : "fixed")}>
      <div
        aria-hidden
        onClick={() => (step === "thanks" ? close() : later())}
        style={{ opacity: shown ? 0.38 : 0, transition: \`opacity 0.4s \${EASE}\` }}
        className="pointer-events-auto absolute inset-0 bg-black"
      />
      <FocusScope contain restoreFocus autoFocus>
        {body}
      </FocusScope>
    </div>
  )
}

/** Five stars as a radio group: arrow keys pick, hover previews, and each star is named ("2 stars, Not great"). */
function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const shown = hover ?? value
  return (
    <RadioGroup aria-label="Your rating" orientation="horizontal" value={value ? String(value) : null} onChange={(v) => onChange(Number(v))} className="flex flex-col items-center gap-1.5">
      <div className="flex items-center" onMouseLeave={() => setHover(null)}>
        {STAR_LABELS.map((label, i) => {
          const n = i + 1
          const on = n <= shown
          return (
            <RadioField key={n} value={String(n)}>
              <RadioButton onHoverStart={() => setHover(n)} className="group/star flex cursor-default rounded-lg p-1 outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                <span className="sr-only">{\`\${n} \${n === 1 ? "star" : "stars"}, \${label}\`}</span>
                <Star
                  aria-hidden
                  strokeWidth={1.5}
                  style={{ transitionDelay: on && hover == null ? \`\${i * 35}ms\` : "0ms" }}
                  className={cn(
                    "size-9 transition-[color,fill,transform] duration-300 ease-spring group-data-[pressed]/star:scale-75",
                    on ? "fill-warning text-warning" : "fill-transparent text-muted-foreground/40",
                    on && value === n && hover == null && "scale-110",
                    hover != null && n <= hover && "scale-110",
                  )}
                />
              </RadioButton>
            </RadioField>
          )
        })}
      </div>
      <span aria-hidden className={cn("h-5 text-[13px] font-medium transition-opacity", shown ? "opacity-100" : "opacity-0")}>
        {shown ? STAR_LABELS[shown - 1] : ""}
      </span>
    </RadioGroup>
  )
}
`;export{e as default};